import { useRef, useEffect, useState } from 'react';
import { GRID_SIZE, CELL_SIZE } from '../simulation/config';
import { drawTerrain } from '../rendering/drawTerrain';
import { drawTrees } from '../rendering/drawTrees';
import { drawFungus } from '../rendering/drawFungus';
import { drawSpores } from '../rendering/drawSpores';

function Canvas({ snapshot }) {
  const canvasRef = useRef(null);
  const width = GRID_SIZE * CELL_SIZE;
  const height = GRID_SIZE * CELL_SIZE;
  const [showFungus, setShowFungus] = useState(true);

  useEffect(() => {
    if (!snapshot || !snapshot.map) return;
    const ctx = canvasRef.current.getContext('2d');
    ctx.clearRect(0, 0, width, height);
    drawTerrain(ctx, snapshot.map, CELL_SIZE);
    drawTrees(ctx, snapshot.trees, CELL_SIZE);
    if (showFungus) {
      drawFungus(ctx, snapshot.channels, snapshot.growingTips, snapshot.canalSpores, CELL_SIZE);
    }
    if (snapshot.activeSpores) {
      drawSpores(ctx, snapshot.activeSpores, CELL_SIZE);
    }
  }, [snapshot, width, height, showFungus]);

  return (
    <div>
      <canvas ref={canvasRef} width={width} height={height} />
      <div style={{ marginTop: 4 }}>
        <label>
          <input
            type="checkbox"
            checked={showFungus}
            onChange={(e) => setShowFungus(e.target.checked)}
          />
          Показать грибницу
        </label>
      </div>
    </div>
  );
}

export default Canvas;