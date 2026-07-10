export class Hub {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.sugarStorage = 5.0;
    this.waterStorage = 5.0;
    this.infectionLevel = 0.0;
    this.resistance = 0.1;
    this.generosity = 0.3;
    this.defenseActive = false;
    this.deepCleanseTimer = -1;
  }

  receiveSurplus(water, sugar) {
    this.waterStorage += water;
    this.sugarStorage += sugar;
  }

  supplyDeficit(waterNeeded, sugarNeeded) {
    const waterGiven = Math.min(waterNeeded, this.waterStorage);
    const sugarGiven = Math.min(sugarNeeded, this.sugarStorage);
    this.waterStorage -= waterGiven;
    this.sugarStorage -= sugarGiven;
    return { water: waterGiven, sugar: sugarGiven };
  }

  canAffordGrowth() {
    return this.sugarStorage > 2.0 && this.waterStorage > 1.5;
  }

  payGrowthCost() {
    this.sugarStorage -= 0.3;
    this.waterStorage -= 0.2;
  }

  getDefenseCost() {
    const baseCost = 0.3 * this.infectionLevel;
    return baseCost * (1 - this.resistance * 0.5);
  }

  activateDefense() {
    const cost = this.getDefenseCost();
    if (this.sugarStorage >= cost && cost > 0) {
      this.sugarStorage -= cost;
      this.defenseActive = true;
      const reduction = 0.07 + this.resistance * 0.03;
      this.infectionLevel = Math.max(0, this.infectionLevel - reduction);
      return true;
    } else {
      this.defenseActive = false;
      return false;
    }
  }

  deactivateDefense() {
    this.defenseActive = false;
  }

  emergencyDefoliation(tree, prioritizeHub = false) {
    const infectedCells = tree.cells.filter(c => c.alive && c.infected);
    if (infectedCells.length === 0) return 0;

    let cellsToKill;
    if (prioritizeHub) {
      cellsToKill = infectedCells.filter(cell => {
        const dist = Math.hypot(cell.x - this.x, cell.y - this.y);
        return dist > 2;
      });
    } else {
      cellsToKill = infectedCells;
    }

    if (cellsToKill.length === 0) return 0;

    cellsToKill.forEach(cell => {
      cell.alive = false;
      cell.infected = false;
    });
    tree.cells = tree.cells.filter(c => c.alive);

    this.deepCleanseTimer = 10;
    return cellsToKill.length;
  }

  healNearbyCells(tree) {
    if (!this.defenseActive) return;
    const nearbyInfected = tree.cells.filter(c =>
      c.alive && c.infected &&
      Math.hypot(c.x - this.x, c.y - this.y) <= 1.5
    );
    for (let i = nearbyInfected.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [nearbyInfected[i], nearbyInfected[j]] = [nearbyInfected[j], nearbyInfected[i]];
    }
    for (let i = 0; i < Math.min(2, nearbyInfected.length); i++) {
      nearbyInfected[i].infected = false;
    }
  }

  passiveHeal(tree) {
    const costPerCell = 0.02;
    const maxCells = 16;
    const nearbyInfected = tree.cells.filter(c =>
      c.alive && c.infected &&
      Math.hypot(c.x - this.x, c.y - this.y) <= 1.5
    );
    for (let i = nearbyInfected.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [nearbyInfected[i], nearbyInfected[j]] = [nearbyInfected[j], nearbyInfected[i]];
    }
    let healed = 0;
    for (let i = 0; i < nearbyInfected.length && healed < maxCells; i++) {
      if (this.sugarStorage >= costPerCell) {
        this.sugarStorage -= costPerCell;
        nearbyInfected[i].infected = false;
        healed++;
      } else {
        break;
      }
    }
    return healed;
  }

  deepCleanse(tree) {
    if (this.deepCleanseTimer !== 0) return;
    const cost = 0.5;
    if (this.sugarStorage < cost) return;
    const infectedCells = tree.cells.filter(c => c.alive && c.infected);
    if (infectedCells.length === 0) {
      this.deepCleanseTimer = -1;
      return;
    }
    this.sugarStorage -= cost;
    infectedCells.forEach(c => c.infected = false);
    this.deepCleanseTimer = -1; 
  }
  updateCleanseTimer() {
    if (this.deepCleanseTimer > 0) {
      this.deepCleanseTimer--;
    }
  }

  shareExcess(generosity) {
    const minWater = 2.0;
    const minSugar = 2.0;
    const excessWater = Math.max(0, this.waterStorage - minWater);
    const excessSugar = Math.max(0, this.sugarStorage - minSugar);
    const sharedWater = excessWater * generosity;
    const sharedSugar = excessSugar * generosity;
    this.waterStorage -= sharedWater;
    this.sugarStorage -= sharedSugar;
    return { water: sharedWater, sugar: sharedSugar };
  }

  receiveNetworkResources(water, sugar) {
    this.waterStorage += water;
    this.sugarStorage += sugar;
  }
}