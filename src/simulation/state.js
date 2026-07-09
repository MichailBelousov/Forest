import { createWorld } from './engine/World';

export const createInitialState = () => {
  const world = createWorld();
  return {
    world,
    snapshot: world.getSnapshot(),
  };
};