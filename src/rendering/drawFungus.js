export function drawFungus(ctx, channels, growingTips, canalSpores, cellSize) {
  ctx.save();
  // Готовые каналы
  if (channels && channels.length > 0) {
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2;
    channels.forEach(channel => {
      const path = channel.path;
      if (path.length < 2) return;
      ctx.beginPath();
      const startX = path[0].x * cellSize + cellSize / 2;
      const startY = path[0].y * cellSize + cellSize / 2;
      ctx.moveTo(startX, startY);
      for (let i = 1; i < path.length; i++) {
        const endX = path[i].x * cellSize + cellSize / 2;
        const endY = path[i].y * cellSize + cellSize / 2;
        ctx.lineTo(endX, endY);
      }
      ctx.stroke();
    });
  }

  // Растущие кончики (оранжевый пунктир)
  if (growingTips && growingTips.length > 0) {
    ctx.strokeStyle = '#FFA500';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    growingTips.forEach(tip => {
      const path = tip.path;
      if (path.length < 2) return;
      ctx.beginPath();
      const startX = path[0].x * cellSize + cellSize / 2;
      const startY = path[0].y * cellSize + cellSize / 2;
      ctx.moveTo(startX, startY);
      for (let i = 1; i < path.length; i++) {
        const endX = path[i].x * cellSize + cellSize / 2;
        const endY = path[i].y * cellSize + cellSize / 2;
        ctx.lineTo(endX, endY);
      }
      ctx.stroke();
    });
    ctx.setLineDash([]);
  }

  // Споры в каналах (красные точки)
  if (canalSpores && canalSpores.length > 0) {
    ctx.fillStyle = '#FF0000';
    canalSpores.forEach(spore => {
      const x = spore.x * cellSize + cellSize / 2;
      const y = spore.y * cellSize + cellSize / 2;
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}