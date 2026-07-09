export function drawTrees(ctx, trees, cellSize) {
  trees.forEach(tree => {
    tree.cells.forEach(cell => {
      if (!cell.alive) return;
      const x = cell.x * cellSize + cellSize / 2;
      const y = cell.y * cellSize + cellSize / 2;
      const radius = cellSize * 0.4;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      if (cell.infected) {
        ctx.fillStyle = '#FFD700';
      } else {
        ctx.fillStyle = '#228B22';
      }
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    });
  });
}