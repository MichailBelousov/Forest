function Stats({ snapshot, allowRecurring }) {
  if (!snapshot || !snapshot.trees) return null;

  const trees = snapshot.trees;
  const totalCells = trees.reduce((sum, t) => sum + t.cells.filter(c => c.alive).length, 0);
  const infectedCells = trees.reduce(
    (sum, t) => sum + t.cells.filter(c => c.alive && c.infected).length,
    0
  );
  const infectionPercent = totalCells > 0 ? ((infectedCells / totalCells) * 100).toFixed(1) : 0;
  const aliveTrees = trees.filter(t => t.cells.some(c => c.alive)).length;

  return (
    <div style={styles.panel}>
      <h3 style={styles.title}>📊 Статистика</h3>
      <div style={styles.row}>🌳 Деревьев: <b>{aliveTrees}</b></div>
      <div style={styles.row}>🍃 Клеток: <b>{totalCells}</b></div>
      <div style={styles.row}>🦠 Заражено: <b>{infectedCells}</b> ({infectionPercent}%)</div>
      <div style={styles.row}>⏱ Тик: <b>{snapshot.tick}</b></div>
      <div style={{ ...styles.row, color: allowRecurring ? '#e67e22' : '#27ae60' }}>
        🔁 Бесконечные вспышки: <b>{allowRecurring ? 'Вкл' : 'Выкл'}</b>
      </div>
    </div>
  );
}

const styles = {
  panel: {
    backgroundColor: '#2c3e50',
    borderRadius: '8px',
    padding: '12px 16px',
    color: '#ecf0f1',
    fontSize: '14px',
    fontFamily: 'monospace',
    boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
    minWidth: '200px',
  },
  title: {
    margin: '0 0 8px 0',
    fontSize: '16px',
    borderBottom: '1px solid #7f8c8d',
    paddingBottom: '4px',
  },
  row: {
    margin: '4px 0',
  },
};

export default Stats;