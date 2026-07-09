export class Channel {
  static LEVEL_CAPACITY = {
    1: 0.2,
    2: 0.5,
    3: 1.0,
    4: 2.0,
  };

  constructor(fromHub, toHub, path = []) {
    this.fromHub = fromHub;
    this.toHub = toHub;
    this.level = 1;
    this.path = path;
    this.lastUsedTick = 0;
  }

  getCapacity() {
    return Channel.LEVEL_CAPACITY[this.level] || 0.2;
  }

  upgrade() {
    if (this.level < 4) {
      this.level++;
      return true;
    }
    return false;
  }

  degrade() {
    if (this.level > 1) {
      this.level--;
      return true;
    }
    return false;
  }

  markUsed(tick) {
    this.lastUsedTick = tick;
  }

  isIdle(currentTick, idleThreshold = 10) {
    return currentTick - this.lastUsedTick > idleThreshold;
  }

  toPlainObject() {
    return {
      from: { x: this.fromHub.x, y: this.fromHub.y },
      to: { x: this.toHub.x, y: this.toHub.y },
      level: this.level,
      path: this.path,
    };
  }
}