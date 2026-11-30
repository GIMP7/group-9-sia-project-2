// Tiny observable store. Every screen that calls useStore(store) re-renders the
// moment the store changes, so an upload on the Upload tab shows up on Home and
// Files immediately (tabs stay mounted, so they would otherwise show stale data).

import { useSyncExternalStore } from 'react';

export function createStore(initialState) {
  let state = initialState;
  const listeners = new Set();

  return {
    get: () => state,
    set(next) {
      state = typeof next === 'function' ? next(state) : next;
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function useStore(store) {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}
