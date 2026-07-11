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
    <div style={styles.container}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={styles.canvas}
      />
      <div style={styles.checkbox}>
        <label style={{ color: '#ecf0f1', fontSize: '13px', fontFamily: 'monospace' }}>
          <input
            type="checkbox"
            checked={showFungus}
            onChange={(e) => setShowFungus(e.target.checked)}
          />
          {' '}Показать грибницу
        </label>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'inline-block',
    backgroundColor: '#1a1a2e',
    borderRadius: '8px',
    padding: '10px',
    boxShadow: '0 8px 16px rgba(0,0,0,0.5)',
    border: '1px solid #3d3d5c',
  },
  canvas: {
    display: 'block',
    borderRadius: '4px',
    backgroundColor: '#000',
  },
  checkbox: {
    marginTop: '8px',
    textAlign: 'center',
  },
};

export default Canvas;