import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Simulation } from '../types';
import {
  getTemporarySimulation,
  getTemporarySimulations,
  saveTemporarySimulation,
} from './local-simulations';

function createStorage() {
  const items = new Map<string, string>();
  return {
    get length() {
      return items.size;
    },
    key(index: number) {
      return Array.from(items.keys())[index] ?? null;
    },
    getItem(key: string) {
      return items.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      items.set(key, value);
    },
    removeItem(key: string) {
      items.delete(key);
    },
  };
}

const simulation: Simulation = {
  id: 'temp-test',
  userId: 'demo-user',
  question: 'What if I took a different path?',
  duration: 5,
  numTimelines: 2,
  scenarioStyle: 'realistic',
  detailLevel: 'detailed',
  status: 'complete',
  isPublic: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  timelines: [],
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('temporary simulation storage', () => {
  it('saves and lists generated simulations for the current tab', () => {
    vi.stubGlobal('window', { sessionStorage: createStorage() });

    saveTemporarySimulation(simulation);

    expect(getTemporarySimulation(simulation.id)).toEqual(simulation);
    expect(getTemporarySimulations()).toEqual([simulation]);
  });

  it('discards malformed cached data instead of exposing it to the UI', () => {
    const storage = createStorage();
    storage.setItem('parallel-you:temporary-simulation:broken', '{"id":"broken"}');
    vi.stubGlobal('window', { sessionStorage: storage });

    expect(getTemporarySimulation('broken')).toBeNull();
    expect(storage.getItem('parallel-you:temporary-simulation:broken')).toBeNull();
  });
});
