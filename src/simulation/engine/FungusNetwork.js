import { Channel } from './Channel';
import { GrowingTip } from './GrowingTip';

export class FungusNetwork {
  constructor() {
    this.channels = [];
    this.connectedHubs = new Set();
    this.tips = [];
    this.grid = null;
    this.allHubs = [];
    // Буфер для ресурсов, ожидающих распределения
    this.resourcePool = { water: 0, sugar: 0 };
  }

  setGrid(grid) {
    this.grid = grid;
  }

  isHubConnected(hub) {
    return this.connectedHubs.has(hub);
  }

  // Добавить ресурсы, отправленные хабом в сеть
  addSharedResources(hub, { water, sugar }) {
    if (water > 0 || sugar > 0) {
      this.resourcePool.water += water;
      this.resourcePool.sugar += sugar;
    }
  }

  // Распределить накопленный пул между подключёнными хабами
  distributeResources() {
    if (this.connectedHubs.size === 0) return;
    const hubs = Array.from(this.connectedHubs);
    // Равномерное распределение (можно усложнить весами каналов)
    const waterPerHub = this.resourcePool.water / hubs.length;
    const sugarPerHub = this.resourcePool.sugar / hubs.length;
    hubs.forEach(hub => {
      hub.receiveNetworkResources(waterPerHub, sugarPerHub);
    });
    // Сброс пула
    this.resourcePool.water = 0;
    this.resourcePool.sugar = 0;
  }

  // Потребление сахара грибом: каждый подключённый хаб отдаёт 0.02
  consumeSugarFromHubs() {
    const hubs = Array.from(this.connectedHubs);
    hubs.forEach(hub => {
      const taken = Math.min(0.02, hub.sugarStorage); // не уводим в минус
      hub.sugarStorage -= taken;
    });
  }

  update(allHubs, currentTick) {
    this.allHubs = allHubs;

    // 1. Обновление растущих кончиков (без изменений)
    for (const tip of this.tips) {
      if (!tip.active) continue;
      const reached = tip.step(this.grid, allHubs, this.connectedHubs, this.channels);
      if (reached) {
        const startHub = this.findHubAt(tip.path[0].x, tip.path[0].y, allHubs);
        const endHub = tip.targetHub;
        if (startHub && endHub) {
          this.handleCompletedTip(startHub, endHub, tip, currentTick, allHubs);
        }
      }
    }

    // 2. Удаление неактивных кончиков
    this.tips = this.tips.filter(t => t.active);

    // 3. Фаза расширения / оптимизации (без изменений)
    if (this.connectedHubs.size === allHubs.length && this.connectedHubs.size > 0) {
      for (const hub of Array.from(this.connectedHubs)) {
        const alreadyGrowing = this.tips.some(
          tip => tip.active && tip.path[0].x === hub.x && tip.path[0].y === hub.y
        );
        if (alreadyGrowing) continue;
        if (Math.random() < 0.08) {
          const connectedHubsList = this.getDirectlyConnectedHubs(hub);
          if (connectedHubsList.length > 0) {
            const target = connectedHubsList[Math.floor(Math.random() * connectedHubsList.length)];
            this.tips.push(new GrowingTip(hub.x, hub.y, target, Math.PI / 6));
          }
        }
      }
    }
    if (this.connectedHubs.size < allHubs.length) {
      if (this.tips.length === 0) {
        this.startExpansion();
      }
    }

    // 4. Деградация каналов
    this.channels.forEach(ch => {
      if (ch.isIdle(currentTick, 30)) {
        ch.degrade();
      }
    });

    // 5. Потребление грибом (после всего)
    this.consumeSugarFromHubs();

    // 6. Распределение накопленных ресурсов (после потребления)
    this.distributeResources();
  }

  // ... остальные методы (startExpansion, handleCompletedTip, calculateEffectiveLength, getDirectlyConnectedHubs, findHubAt, distance, getChannelsSnapshot, getGrowingTipsSnapshot) остаются без изменений ...
  // Приводим их для полноты, но они идентичны предыдущей версии.
  startExpansion() {
    const connected = Array.from(this.connectedHubs);
    const unconnected = this.allHubs.filter(h => !this.connectedHubs.has(h));
    if (connected.length === 0 || unconnected.length === 0) return;
    let bestPair = null;
    let bestDist = Infinity;
    for (const source of connected) {
      for (const target of unconnected) {
        const d = this.distance(source, target);
        if (d < bestDist) {
          bestDist = d;
          bestPair = { source, target };
        }
      }
    }
    if (bestPair) {
      this.tips.push(new GrowingTip(bestPair.source.x, bestPair.source.y, bestPair.target));
    }
  }

  handleCompletedTip(startHub, endHub, tip, currentTick, allHubs) {
    const existingChannel = this.channels.find(
      ch => (ch.fromHub === startHub && ch.toHub === endHub) ||
            (ch.fromHub === endHub && ch.toHub === startHub)
    );
    const effectiveNewLength = this.calculateEffectiveLength(tip.path);
    if (existingChannel) {
      const effectiveOldLength = this.calculateEffectiveLength(existingChannel.path);
      if (effectiveNewLength < effectiveOldLength) {
        this.channels = this.channels.filter(ch => ch !== existingChannel);
        const newChannel = new Channel(startHub, endHub, [...tip.path]);
        this.channels.push(newChannel);
        newChannel.markUsed(currentTick);
      }
    } else {
      const newChannel = new Channel(startHub, endHub, [...tip.path]);
      this.channels.push(newChannel);
      this.connectedHubs.add(startHub);
      this.connectedHubs.add(endHub);
      newChannel.markUsed(currentTick);
    }
  }

  calculateEffectiveLength(path) {
    if (!this.grid) return path.length;
    let length = 0;
    for (const point of path) {
      const cell = this.grid[point.y]?.[point.x];
      if (cell && cell.type === 'water') {
        length += 3;
      } else {
        length += 1;
      }
    }
    return length;
  }

  getDirectlyConnectedHubs(hub) {
    return this.channels
      .filter(ch => ch.fromHub === hub || ch.toHub === hub)
      .map(ch => (ch.fromHub === hub ? ch.toHub : ch.fromHub));
  }

  findHubAt(x, y, hubs) {
    return hubs.find(h => h.x === x && h.y === y);
  }

  distance(a, b) {
    const dx = a.x - b.x, dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  getChannelsSnapshot() {
    return this.channels.map(ch => ch.toPlainObject());
  }

  getGrowingTipsSnapshot() {
    return this.tips
      .filter(tip => tip.active)
      .map(tip => ({
        path: tip.path,
        from: tip.path.length > 0 ? tip.path[0] : { x: tip.x, y: tip.y },
        to: { x: tip.x, y: tip.y },
      }));
  }
}