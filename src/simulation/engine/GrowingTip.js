export class GrowingTip {
  constructor(startX, startY, targetHub = null, noiseRange = Math.PI / 2) {
    this.x = startX;
    this.y = startY;
    this.targetHub = targetHub;
    this.path = [{ x: startX, y: startY }];
    this.active = true;
    this.speed = 2;
    this.stuckCounter = 0;
    this.noiseRange = noiseRange;
  }

  findChannelAttraction(grid, channels, targetHub) {
    if (!targetHub) return null;
    const directions = [
      { dx: -1, dy: 0 }, { dx: 1, dy: 0 },
      { dx: 0, dy: -1 }, { dx: 0, dy: 1 },
      { dx: -1, dy: -1 }, { dx: 1, dy: -1 },
      { dx: -1, dy: 1 }, { dx: 1, dy: 1 }
    ];
    for (const { dx, dy } of directions) {
      const nx = this.x + dx;
      const ny = this.y + dy;
      if (nx < 0 || nx >= grid[0].length || ny < 0 || ny >= grid.length) continue;
      const isOnChannel = channels.some(ch => 
        ch.path.some(p => p.x === nx && p.y === ny)
      );
      if (!isOnChannel) continue;
      const toTarget = { dx: targetHub.x - nx, dy: targetHub.y - ny };
      const distToTarget = Math.sqrt(toTarget.dx ** 2 + toTarget.dy ** 2);
      if (distToTarget < 1.5) continue;
      const currentDist = Math.sqrt((targetHub.x - this.x) ** 2 + (targetHub.y - this.y) ** 2);
      if (distToTarget < currentDist) {
        return { x: nx, y: ny };
      }
    }
    return null;
  }

  step(grid, allHubs, connectedHubs, channels) {
    if (!this.active) return false;
    let moved = false;
    for (let s = 0; s < this.speed; s++) {
      let desiredDir = { dx: 0, dy: 0 };
      if (this.targetHub) {
        const dx = this.targetHub.x - this.x;
        const dy = this.targetHub.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 1.5) {
          this.active = false;
          return true;
        }
        desiredDir = { dx: dx / dist, dy: dy / dist };
        const attraction = this.findChannelAttraction(grid, channels, this.targetHub);
        if (attraction) {
          const attractDir = {
            dx: attraction.x - this.x,
            dy: attraction.y - this.y
          };
          const attractLen = Math.sqrt(attractDir.dx ** 2 + attractDir.dy ** 2);
          if (attractLen > 0) {
            attractDir.dx /= attractLen;
            attractDir.dy /= attractLen;
          }
          desiredDir.dx = desiredDir.dx * 0.3 + attractDir.dx * 0.7;
          desiredDir.dy = desiredDir.dy * 0.3 + attractDir.dy * 0.7;
          const len = Math.sqrt(desiredDir.dx ** 2 + desiredDir.dy ** 2);
          if (len > 0) {
            desiredDir.dx /= len;
            desiredDir.dy /= len;
          }
        }
      } else {
        desiredDir = {
          dx: (Math.random() - 0.5) * 2,
          dy: (Math.random() - 0.5) * 2,
        };
        const len = Math.sqrt(desiredDir.dx ** 2 + desiredDir.dy ** 2);
        if (len > 0) {
          desiredDir.dx /= len;
          desiredDir.dy /= len;
        }
      }
      const angle = Math.atan2(desiredDir.dy, desiredDir.dx);
      const noise = (Math.random() - 0.5) * this.noiseRange;
      const newAngle = angle + noise;
      const nextX = Math.round(this.x + Math.cos(newAngle));
      const nextY = Math.round(this.y + Math.sin(newAngle));
      if (nextX < 0 || nextX >= grid[0].length || nextY < 0 || nextY >= grid.length) {
        continue;
      }
      const alreadyVisited = this.path.some(p => p.x === nextX && p.y === nextY);
      if (alreadyVisited) continue;
      this.x = nextX;
      this.y = nextY;
      this.path.push({ x: nextX, y: nextY });
      moved = true;
      for (const hub of allHubs) {
        if (hub.x === this.x && hub.y === this.y) {
          this.targetHub = hub;
          this.active = false;
          return true;
        }
      }
      if (this.targetHub) {
        const dist = Math.sqrt((this.targetHub.x - this.x) ** 2 + (this.targetHub.y - this.y) ** 2);
        if (dist < 1.5) {
          this.active = false;
          return true;
        }
      }
    }
    if (!moved) {
      this.stuckCounter++;
    } else {
      this.stuckCounter = 0;
    }
    if (this.stuckCounter > 5) {
      this.active = false;
      return false;
    }
    return false;
  }
}