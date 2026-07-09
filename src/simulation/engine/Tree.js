import { TreeCell } from './TreeCell';
import { Hub } from './Hub';

export class Tree {
  constructor(id, startX, startY) {
    this.id = id;
    this.cells = [new TreeCell(startX, startY)];
    this.hub = new Hub(startX, startY);
  }

  addCell(x, y) {
    this.cells.push(new TreeCell(x, y));
  }

  update(grid, isFreeFn, fungusNetwork = null) {
    this.updateDefense();
    if (this.cells.length === 0) return;
    this.updateResources(grid);
    this.tryGrow(grid, isFreeFn);
    if (fungusNetwork && fungusNetwork.isHubConnected(this.hub)) {
      const shared = this.hub.shareExcess(this.hub.generosity);
      if (shared.water > 0 || shared.sugar > 0) {
        fungusNetwork.addSharedResources(this.hub, shared);
      }
    }
  }

  updateResources(grid) {
    this.cells.forEach(cell => {
      if (cell.alive) {
        const terrain = grid[cell.y][cell.x];
        cell.produce(terrain);
        cell.consume();
      }
    });
    this.cells.forEach(cell => {
      if (cell.alive) cell.sendSurplus(this.hub);
    });
    this.cells.forEach(cell => {
      if (cell.alive) cell.requestDeficit(this.hub);
    });
    this.cells = this.cells.filter(cell => cell.alive);
  }

  tryGrow(grid, isFreeFn) {
    if (!this.hub.canAffordGrowth()) return;
    const candidates = [];
    this.cells.forEach(cell => {
      if (!cell.alive) return;
      const neighbors = this.getNeighbors(cell.x, cell.y, grid, isFreeFn);
      neighbors.forEach(n => candidates.push(n));
    });
    if (candidates.length === 0) return;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    this.hub.payGrowthCost();
    this.cells.push(new TreeCell(chosen.x, chosen.y));
  }

  getNeighbors(x, y, grid, isFreeFn) {
    const deltas = [
      { dx: -1, dy: 0 }, { dx: 1, dy: 0 },
      { dx: 0, dy: -1 }, { dx: 0, dy: 1 }
    ];
    const neighbors = [];
    for (const { dx, dy } of deltas) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < grid[0].length && ny >= 0 && ny < grid.length) {
        if (grid[ny][nx].type !== 'water' && isFreeFn(nx, ny)) {
          neighbors.push({ x: nx, y: ny });
        }
      }
    }
    return neighbors;
  }

  updateDefense() {
    const hub = this.hub;
    if (hub.infectionLevel > 0.7) {
      hub.emergencyDefoliation(this, false);
      hub.deactivateDefense();
      hub.infectionLevel = Math.min(hub.infectionLevel, 0.3);
      return;
    }
    if (hub.infectionLevel > 0.4) {
      const removed = hub.emergencyDefoliation(this, true);
      if (removed > 0) {
        hub.deactivateDefense();
        hub.infectionLevel = Math.min(hub.infectionLevel, 0.3);
        // После листопада сразу запускаем пассивное лечение, если есть сахар
        hub.passiveHeal(this);
        return;
      }
    }
    if (hub.infectionLevel > 0.2 && hub.sugarStorage >= hub.getDefenseCost()) {
      hub.activateDefense();
    } else if (hub.defenseActive && hub.infectionLevel <= 0.2) {
      hub.deactivateDefense();
    }
    // Активное лечение (если защита активна)
    if (hub.defenseActive) {
      hub.healNearbyCells(this);
    } else {
      // Пассивное лечение каждый тик, когда нет активной защиты, но есть ресурсы
      hub.passiveHeal(this);
    }
  }

  toPlainObject() {
    return {
      id: this.id,
      cells: this.cells.map(cell => ({
        x: cell.x,
        y: cell.y,
        alive: cell.alive,
        infected: cell.infected,
        water: cell.water,
        sugar: cell.sugar,
      })),
      hub: {
        x: this.hub.x,
        y: this.hub.y,
        sugarStorage: this.hub.sugarStorage,
        waterStorage: this.hub.waterStorage,
        infectionLevel: this.hub.infectionLevel,
        defenseActive: this.hub.defenseActive,
        resistance: this.hub.resistance,
        generosity: this.hub.generosity,
      },
    };
  }
}