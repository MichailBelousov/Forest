import { useReducer, useEffect, useState } from 'react';
import { createInitialState } from '../simulation/state';
import Canvas from './Canvas';
import Controls from './Controls';
import Stats from './Stats';
import Legend from './Legend';

function simulationReducer(state, action) {
  if (action.type === 'TICK') {
    if (!state.world || typeof state.world.tick !== 'function') {
      console.warn('Мир не готов');
      return state;
    }
    try {
      state.world.tick();
      const snapshot = state.world.getSnapshot();
      if (snapshot && snapshot.map) {
        return { ...state, snapshot };
      }
    } catch (err) {
      console.error('Ошибка в TICK:', err);
    }
    return state;
  }

  if (action.type === 'TOGGLE_RECURRING') {
    const newValue = !state.allowRecurringOutbreaks;
    state.world.allowRecurringOutbreaks = newValue;
    return { ...state, allowRecurringOutbreaks: newValue };
  }

  return state;
}

function Simulation() {
  const initial = createInitialState();
  const [state, dispatch] = useReducer(simulationReducer, {
    ...initial,
    allowRecurringOutbreaks: initial.world.allowRecurringOutbreaks,
  });
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => dispatch({ type: 'TICK' }), 100);
    return () => clearInterval(id);
  }, [running]);

  return (
    <div style={styles.wrapper}>
      <h1 style={styles.header}>🌲 Подземная паутина 🍄</h1>
      <div style={styles.layout}>
        <Canvas snapshot={state.snapshot} />
        <div style={styles.sidebar}>
          <Controls
            running={running}
            setRunning={setRunning}
            allowRecurring={state.allowRecurringOutbreaks}
            onToggleRecurring={() => dispatch({ type: 'TOGGLE_RECURRING' })}
          />
          <Stats snapshot={state.snapshot} allowRecurring={state.allowRecurringOutbreaks} />
          <Legend />
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: '100vh',
    backgroundColor: '#1a1a2e',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '20px',
    fontFamily: 'monospace',
    color: '#ecf0f1',
  },
  header: {
    fontSize: '28px',
    margin: '0 0 20px 0',
    textShadow: '0 2px 4px rgba(0,0,0,0.5)',
  },
  layout: {
    display: 'flex',
    gap: '20px',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    maxWidth: '250px',
  },
};

export default Simulation;