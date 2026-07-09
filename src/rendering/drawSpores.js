export function drawSpores(ctx, activeSpores, cellSize) {
  if (!activeSpores || activeSpores.length === 0) return;
  ctx.save();
  ctx.fillStyle = '#FF0000';
  activeSpores.forEach(spore => {
    const x = spore.x * cellSize + cellSize / 2;
    const y = spore.y * cellSize + cellSize / 2;
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}