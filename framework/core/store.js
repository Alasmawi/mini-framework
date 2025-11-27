// Tiny observable store with optional persistence
import { shallowEqual } from './utils.js';

export function createStore(initial, options = {}) {
  const { persistKey, reducer } = options;
  let state = loadPersisted(persistKey, initial);
  /** @type {Set<Function>} */
  const subs = new Set();

  function get() {
    return state;
  }

  function set(partial) {
    const prev = state;
    let next;
    if (typeof partial === 'function') {
      next = structuredClone ? structuredClone(prev) : JSON.parse(JSON.stringify(prev));
      partial(next);
    } else {
      next = { ...prev, ...partial };
    }
    if (shallowEqual(prev, next)) return;
    state = next;
    persist(persistKey, state);
    subs.forEach((fn) => fn(state, prev));
  }

  function subscribe(fn) {
    subs.add(fn);
    return () => subs.delete(fn);
  }

  function dispatch(action) {
    if (!reducer) return;
    const next = reducer(state, action);
    if (next !== state) {
      const prev = state;
      state = next;
      persist(persistKey, state);
      subs.forEach((fn) => fn(state, prev));
    }
  }

  function select(selector) {
    let current = selector(state);
    const listeners = new Set();
    const unsub = subscribe((s) => {
      const next = selector(s);
      if (next !== current) {
        const prev = current;
        current = next;
        listeners.forEach((l) => l(current, prev));
      }
    });
    return {
      get: () => current,
      subscribe: (l) => {
        listeners.add(l);
        return () => listeners.delete(l);
      },
      unsubscribe: unsub,
    };
  }

  return { get, set, subscribe, dispatch, select };
}

function loadPersisted(key, fallback) {
  if (!key) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function persist(key, value) {
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
