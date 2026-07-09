function Controls({ running, setRunning }) {
  return (
    <div style={{ marginTop: 8 }}>
      <button onClick={() => setRunning(!running)}>
        {running ? '⏸ Пауза' : '▶ Старт'}
      </button>
    </div>
  );
}

export default Controls;