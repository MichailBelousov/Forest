export class ParasiteManager {
  constructor(world) {
    this.world = world;
    this.spores = [];
    this.freeSpores = [];
    this.initialOutbreakHappened = false;
  }

  update() {
    const allHubsConnected = this.world.fungusNetwork.connectedHubs.size === this.world.trees.length;
    if (!allHubsConnected) return;

    const infectedTrees = this.world.trees.filter(t => t.hub.infectionLevel > 0);

    if (infectedTrees.length === 0) {
      if (!this.initialOutbreakHappened) {
        if (Math.random() < 0.02) {
          this.triggerInitialOutbreak();
        }
      }
      else if (this.world.allowRecurringOutbreaks) {
        this.initialOutbreakHappened = false;
      }
      return;
    }
    this.internalSpread();
    this.canalTransmission();
    this.moveCanalSpores();
    this.emitFreeSpores();
    this.updateFreeSpores();
    this.updateInfectionLevels();
  }

  triggerInitialOutbreak() {
    const tree = this.world.trees[Math.floor(Math.random() * this.world.trees.length)];
    if (!tree) return;
    const aliveCells = tree.cells.filter(c => c.alive);
    if (aliveCells.length === 0) return;
    const fraction = 0.3 + Math.random() * 0.3;
    const countToInfect = Math.max(1, Math.floor(aliveCells.length * fraction));
    for (let i = aliveCells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [aliveCells[i], aliveCells[j]] = [aliveCells[j], aliveCells[i]];
    }
    for (let i = 0; i < countToInfect; i++) {
      aliveCells[i].infected = true;
    }
    this.initialOutbreakHappened = true;
    this.updateInfectionLevels();
  }

  internalSpread() {
    this.world.trees.forEach(tree => {
      const hub = tree.hub;
      tree.cells.forEach(cell => {
        if (!cell.alive || !cell.infected) return;
        let chance = 0.4 * (1 - tree.hub.resistance);
        if (tree.hub.defenseActive) {
          chance *= 0.5;
          const distToHub = Math.hypot(cell.x - hub.x, cell.y - hub.y);
          if (distToHub <= 1.5) {
            chance *= 0.25;
          }
        }
        if (Math.random() > chance) return;

        const neighbors = tree.getNeighbors(cell.x, cell.y, this.world.grid, (x, y) => true);
        const ownNeighbors = tree.cells.filter(
          c => c.alive && !c.infected &&
            neighbors.some(n => n.x === c.x && n.y === c.y)
        );
        if (ownNeighbors.length > 0) {
          const target = ownNeighbors[Math.floor(Math.random() * ownNeighbors.length)];
          target.infected = true;
        }
      });
    });
  }

  canalTransmission() {
    this.world.trees.forEach(tree => {
      const hub = tree.hub;
      if (hub.infectionLevel < 0.3) return;
      if (Math.random() > 0.2) return;
      const channels = this.world.fungusNetwork.channels.filter(
        ch => ch.fromHub === hub || ch.toHub === hub
      );
      channels.forEach(channel => {
        const targetHub = channel.fromHub === hub ? channel.toHub : channel.fromHub;
        this.spores.push({
          type: 'canal',
          channel: channel,
          fromHub: hub,
          toHub: targetHub,
          progress: 0,
          speed: 0.2
        });
      });
    });
  }

  moveCanalSpores() {
    this.spores = this.spores.filter(spore => {
      spore.progress += spore.speed;
      if (spore.progress >= 1.0) {
        const targetTree = this.world.trees.find(t => t.hub === spore.toHub);
        if (targetTree) {
          const healthyCells = targetTree.cells.filter(c => c.alive && !c.infected);
          if (healthyCells.length > 0) {
            const cell = healthyCells[Math.floor(Math.random() * healthyCells.length)];
            cell.infected = true;
          }
          targetTree.hub.infectionLevel = Math.min(1.0, targetTree.hub.infectionLevel + 0.1);
        }
        return false;
      }
      return true;
    });
  }

  emitFreeSpores() {
    const MAX_FREE_SPORES = 50;
    if (this.freeSpores.length >= MAX_FREE_SPORES) return;
    this.world.trees.forEach(tree => {
      if (tree.hub.infectionLevel > 0.5) {
        tree.cells.forEach(cell => {
          if (cell.alive && cell.infected && Math.random() < 0.1) {
            if (this.freeSpores.length >= MAX_FREE_SPORES) return;
            this.freeSpores.push({
              x: cell.x + (Math.random() - 0.5) * 1.5,
              y: cell.y + (Math.random() - 0.5) * 1.5,
              life: 8,
              speedX: (Math.random() - 0.5) * 0.15,
              speedY: (Math.random() - 0.5) * 0.15
            });
          }
        });
      }
    });
  }

  updateFreeSpores() {
    for (let i = this.freeSpores.length - 1; i >= 0; i--) {
      const spore = this.freeSpores[i];
      spore.x += spore.speedX;
      spore.y += spore.speedY;
      spore.life--;
      const targetCell = this.findCellAt(spore.x, spore.y);
      if (targetCell && targetCell.alive && !targetCell.infected) {
        const tree = this.world.trees.find(t => t.cells.includes(targetCell));
        if (tree && Math.random() < 0.2 * (1 - tree.hub.resistance)) {
          targetCell.infected = true;
        }
      }
      if (spore.life <= 0) {
        this.freeSpores.splice(i, 1);
      }
    }
  }

  findCellAt(x, y) {
    const gridX = Math.round(x);
    const gridY = Math.round(y);
    for (const tree of this.world.trees) {
      const cell = tree.cells.find(c => c.alive && c.x === gridX && c.y === gridY);
      if (cell) return cell;
    }
    return null;
  }

  updateInfectionLevels() {
    this.world.trees.forEach(tree => {
      const aliveCells = tree.cells.filter(c => c.alive);
      if (aliveCells.length === 0) {
        tree.hub.infectionLevel = 0;
        return;
      }
      const infectedCount = aliveCells.filter(c => c.infected).length;
      tree.hub.infectionLevel = infectedCount / aliveCells.length;
    });
  }

  getFreeSporesSnapshot() {
    return this.freeSpores.map(s => ({ x: s.x, y: s.y }));
  }

  getCanalSporesSnapshot() {
    const spores = [];
    for (const spore of this.spores) {
      if (spore.type !== 'canal') continue;
      const channel = spore.channel;
      const path = channel.path;
      if (path.length < 2) continue;
      const totalLength = path.length - 1;
      const exactIndex = spore.progress * totalLength;
      const index0 = Math.floor(exactIndex);
      const index1 = Math.min(index0 + 1, totalLength);
      const frac = exactIndex - index0;
      const p0 = path[index0];
      const p1 = path[index1];
      const x = p0.x + (p1.x - p0.x) * frac;
      const y = p0.y + (p1.y - p0.y) * frac;
      spores.push({ x, y });
    }
    return spores;
  }
}