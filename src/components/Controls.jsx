function Controls({ running, setRunning, allowRecurring, onToggleRecurring }) {
  return (
    <div style={{ marginTop: 8 }}>
      <button onClick={() => setRunning(!running)}>
        {running ? '⏸ Пауза' : '▶ Старт'}
      </button>
      <button onClick={onToggleRecurring} style={{ marginLeft: 8 }}>
        {allowRecurring ? '🔄 Выключить беск. вспышки' : '🔄 Включить беск. вспышки'}
      </button>
    </div>
  );
}

export default Controls;