// Event bus and delegated DOM events for Whittle
const nodeHandlers = new WeakMap(); // Node -> { type: handler }

export function createEventBus() {
  /** @type {Record<string, Set<Function>>} */
  const listeners = {};
  return {
    on(type, handler) {
      (listeners[type] ||= new Set()).add(handler);
      return () => listeners[type]?.delete(handler);
    },
    emit(type, payload) {
      for (const h of listeners[type] || []) h(payload);
    },
    delegate(root, eventTypes) {
      eventTypes.forEach((type) => {
        root.addEventListener(type, (ev) => {
          // Walk composed path to find a node with a handler
          const path = ev.composedPath ? ev.composedPath() : buildPath(ev.target, root);
          for (const el of path) {
            if (!(el instanceof Element)) continue;
            const map = nodeHandlers.get(el);
            const handler = map && map[type];
            if (handler) {
              handler(ev);
              return;
            }
            if (el === root) break;
          }
        });
      });
    },
  };
}

function buildPath(target, root) {
  const path = [];
  let el = target;
  while (el) {
    path.push(el);
    if (el === root) break;
    el = el.parentNode;
  }
  return path;
}

export function setNodeHandler(el, type, handler) {
  let map = nodeHandlers.get(el);
  if (!map) {
    map = {};
    nodeHandlers.set(el, map);
  }
  if (handler) map[type] = handler;
  else delete map[type];
}

export function withEvents(renderFn, bus) {
  return (...args) => renderFn(...args, bus);
}
