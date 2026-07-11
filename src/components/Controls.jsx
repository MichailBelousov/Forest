function Controls({ running, setRunning, allowRecurring, onToggleRecurring }) {
  return (
    <div style={styles.panel}>
      <button
        style={running ? styles.pauseBtn : styles.startBtn}
        onClick={() => setRunning(!running)}
      >
        {running ? '⏸ Пауза' : '▶ Старт'}
      </button>
      <button
        style={allowRecurring ? styles.recurringOn : styles.recurringOff}
        onClick={onToggleRecurring}
      >
        {allowRecurring ? '🔄 Беск. вспышки (Вкл)' : '🔄 Беск. вспышки (Выкл)'}
      </button>
    </div>
  );
}

const styles = {
  panel: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    backgroundColor: '#2c3e50',
    borderRadius: '8px',
    padding: '12px 16px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
    fontFamily: 'monospace',
  },
  startBtn: {
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px',
    transition: 'background 0.2s',
  },
  pauseBtn: {
    backgroundColor: '#e67e22',
    color: 'white',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px',
    transition: 'background 0.2s',
  },
  recurringOn: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '12px',
    transition: 'background 0.2s',
  },
  recurringOff: {
    backgroundColor: '#7f8c8d',
    color: 'white',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '12px',
    transition: 'background 0.2s',
  },
};

export default Controls;