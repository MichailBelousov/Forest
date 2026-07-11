function Legend() {
  return (
    <div style={styles.panel}>
      <h3 style={styles.title}>🗺 Легенда</h3>
      <div style={styles.item}>
        <span style={{ ...styles.swatch, backgroundColor: '#8B5A2B' }}></span> Обычная земля
      </div>
      <div style={styles.item}>
        <span style={{ ...styles.swatch, backgroundColor: '#5C4033' }}></span> Влажная земля
      </div>
      <div style={styles.item}>
        <span style={{ ...styles.swatch, backgroundColor: '#D4A373' }}></span> Засушливая
      </div>
      <div style={styles.item}>
        <span style={{ ...styles.swatch, backgroundColor: '#F4A261' }}></span> Сладкая земля
      </div>
      <div style={styles.item}>
        <span style={{ ...styles.swatch, backgroundColor: '#6C757D' }}></span> Горы
      </div>
      <div style={styles.item}>
        <span style={{ ...styles.swatch, backgroundColor: '#0077B6' }}></span> Вода
      </div>
      <div style={styles.item}>
        <span style={{ ...styles.swatch, backgroundColor: '#228B22', borderRadius: '50%' }}></span> Здоровое дерево
      </div>
      <div style={styles.item}>
        <span style={{ ...styles.swatch, backgroundColor: '#FFD700', borderRadius: '50%' }}></span> Заражённое
      </div>
      <div style={styles.item}>
        <span style={{ ...styles.swatch, backgroundColor: '#FF0000', borderRadius: '50%' }}></span> Споры
      </div>
      <div style={styles.item}>
        <span style={{ ...styles.swatch, backgroundColor: '#FFA500', borderRadius: '0' }}></span> Растущий канал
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
    fontSize: '12px',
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
  item: {
    display: 'flex',
    alignItems: 'center',
    margin: '4px 0',
  },
  swatch: {
    width: '14px',
    height: '14px',
    display: 'inline-block',
    marginRight: '8px',
    border: '1px solid #fff',
  },
};

export default Legend;