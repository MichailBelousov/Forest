const colors = {
  plain: '#8B5A2B',
  wet: '#5C4033',
  dry: '#D4A373',
  sweet: '#F4A261',
  mountain: '#6C757D',
  water: '#0077B6',
};

export function drawTerrain(ctx, map, cellSize) {
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      const cell = map[y][x];
      ctx.fillStyle = colors[cell.type] || '#000';
      ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
    }
  }
}