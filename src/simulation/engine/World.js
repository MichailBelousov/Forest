import { GRID_SIZE } from '../config';
import { TerrainCell } from './TerrainCell';
import { Tree } from './Tree';
import { FungusNetwork } from './FungusNetwork';
import { GrowingTip } from './GrowingTip';
import { ParasiteManager } from './ParasiteManager';

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const inBounds = (x, y) => x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE;

function paintArea(map, cx, cy, radius, type, waterCoef, sugarCoef) {
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const x = cx + dx;
      const y = cy + dy;
      if (inBounds(x, y) && Math.sqrt(dx * dx + dy * dy) <= radius) {
        map[y][x] = new TerrainCell(type, waterCoef, sugarCoef);
      }
    }
  }
}

function wetAroundWater(map) {
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (map[y][x].type === 'water') {
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (!inBounds(nx, ny)) continue;
            if (Math.sqrt(dx * dx + dy * dy) <= 4) {
              const cell = map[ny][nx];
              if (cell.type === 'plain' || cell.type === 'dry') {
                map[ny][nx] = new TerrainCell('wet', 1.5, 0.8);
              }
            }
          }
        }
      }
    }
  }
}

function generateRandomPatches(map, type, waterCoef, sugarCoef, minCount, maxCount, minRadius, maxRadius) {
  const count = randInt(minCount, maxCount);
  for (let i = 0; i < count; i++) {
    const cx = randInt(0, GRID_SIZE - 1);
    const cy = randInt(0, GRID_SIZE - 1);
    const radius = randInt(minRadius, maxRadius);
    paintArea(map, cx, cy, radius, type, waterCoef, sugarCoef);
  }
}

export class World {
  constructor(grid) {
    this.grid = grid;
    this.trees = [];
    this.currentTick = 0;
    this.season = 'summer';
    this.fungusNetwork = new FungusNetwork();
    this.fungusNetwork.setGrid(this.grid);
    this.parasiteManager = new ParasiteManager(this);
  }

  isCellFree(x, y) {
    return !this.trees.some(tree =>
      tree.cells.some(cell => cell.alive && cell.x === x && cell.y === y)
    );
  }

  findHubAt(x, y) {
    for (const tree of this.trees) {
      if (tree.hub.x === x && tree.hub.y === y) return tree.hub;
    }
    return null;
  }

  populateTrees(count) {
    for (let i = 0; i < count; i++) {
      let attempts = 0;
      while (attempts < 100) {
        const x = randInt(0, GRID_SIZE - 1);
        const y = randInt(0, GRID_SIZE - 1);
        if (this.grid[y][x].type !== 'water' && this.isCellFree(x, y)) {
          this.addTree(x, y);
          break;
        }
        attempts++;
      }
    }
    const hasPlainTree = this.trees.some(tree => {
      const rootCell = tree.cells[0];
      return this.grid[rootCell.y][rootCell.x].type === 'plain';
    });
    if (!hasPlainTree) {
      for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
          if (this.grid[y][x].type === 'plain' && this.isCellFree(x, y)) {
            this.addTree(x, y);
            return;
          }
        }
      }
    }
    if (this.trees.length > 0) {
      const firstHub = this.trees[0].hub;
      this.fungusNetwork.connectedHubs.add(firstHub);
      const otherHubs = this.trees.filter(t => t.hub !== firstHub).map(t => t.hub);
      if (otherHubs.length > 0) {
        const target = otherHubs.reduce((closest, cur) => {
          const d1 = Math.hypot(cur.x - firstHub.x, cur.y - firstHub.y);
          const d2 = Math.hypot(closest.x - firstHub.x, closest.y - firstHub.y);
          return d1 < d2 ? cur : closest;
        });
        this.fungusNetwork.tips.push(new GrowingTip(firstHub.x, firstHub.y, target));
      } else {
        this.fungusNetwork.tips.push(new GrowingTip(firstHub.x, firstHub.y, null));
      }
    }
  }

  addTree(x, y) {
    const id = this.trees.length;
    const tree = new Tree(id, x, y);
    this.trees.push(tree);
    return tree;
  }

  tick() {
    // Обновление деревьев (передаём ссылку на грибницу для обмена ресурсами)
    this.trees.forEach(tree => tree.update(this.grid, (x, y) => this.isCellFree(x, y), this.fungusNetwork));
    this.trees = this.trees.filter(tree => tree.cells.length > 0);

    // Удаление каналов/кончиков погибших хабов
    const aliveHubSet = new Set(this.trees.map(t => t.hub));
    this.fungusNetwork.channels = this.fungusNetwork.channels.filter(
      ch => aliveHubSet.has(ch.fromHub) && aliveHubSet.has(ch.toHub)
    );
    this.fungusNetwork.tips = this.fungusNetwork.tips.filter(tip => {
      if (tip.path.length === 0) return false;
      const start = tip.path[0];
      const hub = this.findHubAt(start.x, start.y);
      return hub && aliveHubSet.has(hub);
    });

    const allHubs = this.trees.map(t => t.hub);
    this.fungusNetwork.update(allHubs, this.currentTick);
    this.parasiteManager.update();
    this.currentTick++;
  }

  getSnapshot() {
    return {
      map: this.grid.map(row => row.map(cell => ({
        type: cell.type,
        waterCoef: cell.waterCoef,
        sugarCoef: cell.sugarCoef,
      }))),
      trees: this.trees.map(t => t.toPlainObject()),
      channels: this.fungusNetwork.getChannelsSnapshot(),
      growingTips: this.fungusNetwork.getGrowingTipsSnapshot(),
      activeSpores: this.parasiteManager.getFreeSporesSnapshot(),
      canalSpores: this.parasiteManager.getCanalSporesSnapshot(),
      tick: this.currentTick,
      season: this.season,
    };
  }
}

export function createWorld() {
  const grid = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    const row = [];
    for (let x = 0; x < GRID_SIZE; x++) {
      row.push(new TerrainCell('plain', 1.0, 1.0));
    }
    grid.push(row);
  }
  generateRandomPatches(grid, 'dry', 0.5, 1.2, 2, 4, 3, 8);
  generateRandomPatches(grid, 'sweet', 1.0, 1.8, 1, 2, 2, 5);
  generateRandomPatches(grid, 'mountain', 0.7, 1.0, 2, 3, 3, 6);
  generateRandomPatches(grid, 'water', 2.0, 0.0, 2, 3, 3, 6);
  wetAroundWater(grid);
  const world = new World(grid);
  world.populateTrees(5);
  return world;
}