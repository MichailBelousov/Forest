export class TreeCell {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.water = 1.0;
    this.sugar = 1.0;
    this.infected = false;
    this.alive = true;
  }

  produce(terrainCell) {
    if (!this.alive) return;
    this.water += terrainCell.waterCoef * 1.0;
    this.sugar += terrainCell.sugarCoef * 1.0;
  }

  consume() {
    if (!this.alive) return;
    const waterNeed = 0.8;   // было 1.0
    const sugarNeed = 0.8;   // было 1.0
    const extra = this.infected ? 0.3 : 0.0;
    this.water -= waterNeed + extra * 0.1;   // заражение +0.1 воды
    this.sugar -= sugarNeed + extra * 0.3;   // заражение +0.3 сахара
    if (this.water < 0.2 || this.sugar < 0.2) {
      this.alive = false;
    }
  }

  getSurplus() {
    if (!this.alive) return { water: 0, sugar: 0 };
    const min = 0.9;
    return {
      water: Math.max(0, this.water - min),
      sugar: Math.max(0, this.sugar - min),
    };
  }

  sendSurplus(hub) {
    const surplus = this.getSurplus();
    this.water -= surplus.water;
    this.sugar -= surplus.sugar;
    hub.receiveSurplus(surplus.water, surplus.sugar);
  }

  requestDeficit(hub) {
    if (!this.alive) return;
    const min = 0.9;
    const waterDeficit = Math.max(0, min - this.water);
    const sugarDeficit = Math.max(0, min - this.sugar);
    const supplied = hub.supplyDeficit(waterDeficit, sugarDeficit);
    this.water += supplied.water;
    this.sugar += supplied.sugar;
  }
}