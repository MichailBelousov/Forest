import { useReducer, useEffect, useState } from 'react';
import { createInitialState } from '../simulation/state';
import Canvas from './Canvas';
import Controls from './Controls';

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
    <div>
      <Canvas snapshot={state.snapshot} />
      <Controls
        running={running}
        setRunning={setRunning}
        allowRecurring={state.allowRecurringOutbreaks}
        onToggleRecurring={() => dispatch({ type: 'TOGGLE_RECURRING' })}
      />
    </div>
  );
}

export default Simulation;