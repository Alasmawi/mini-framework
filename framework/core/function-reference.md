# Domino Core Function & Utility Reference


## VNodes (`vnode.js`)
- `textVNode(text)`: Create an explicit text VNode (`{ tag: '#text', props: { nodeValue: ... } }`). Handy for programmatic tree construction.
```js
import { textVNode } from './vnode.js';
const node = textVNode('hello');
```

---

## Element creation (`h.js`)
- `h(tag, props?, ...children)`: Build a VNode; normalizes children/classes/styles and captures event props for delegation.
```js
import { h } from './h.js';
const card = h('div', { class: ['card', active && 'on'], onClick: () => alert('hi') },
  h('h2', null, 'Title'),
  'Plain text child'
);
```

---

## Diff helpers (`diff.js`)
- `sameVNode(a, b)`: True when tag/key match, so DOM can be reused.
- `diffChildren(oldChildren, newChildren)`: Minimal keyed diff. Returns `{ children, removes }` where `children[i]` is the reusable old node or `null` for insertion, and `removes` lists nodes to delete.
```js
import { diffChildren } from './diff.js';
const { children, removes } = diffChildren(oldList, newList);
```

---

## DOM patching (`patch.js`)
- `createPatcher()`: Constructs patch helpers.
  - `createElement(vnode)`: VNode/string → DOM node (recurses children).
  - `patch(parent, oldVNode, newVNode, index=0)`: Reconcile in place; updates props/events and keyed children.
```js
import { createPatcher } from './patch.js';
const { createElement, patch } = createPatcher();
const root = document.getElementById('app');
let tree = h('div', null, 'first');
root.appendChild(createElement(tree));
const next = h('div', null, 'second');
patch(root, tree, next);
tree = next;
```

---

## Event system (`events.js`)
- `createEventBus()`: Pub/sub plus delegated DOM wiring.
  - `on(type, handler)`: Subscribe; returns unsubscribe.
  - `emit(type, payload)`: Broadcast to listeners.
  - `delegate(root, eventTypes)`: One listener per type at `root`, dispatching to per-node handlers.
```js
import { createEventBus } from './events.js';
const bus = createEventBus();
const off = bus.on('route:change', ({ path }) => console.log(path));
bus.emit('route:change', { path: '#/' });
bus.delegate(document.body, ['click', 'input']);
off();
```
- `setNodeHandler(el, type, handler)`: Internal helper for registering/removing node handlers.
- `withEvents(renderFn, bus)`: Wrap render to receive the bus.

---

## Renderer (`renderer.js`)
- `createRoot(rootEl, eventBus?)` → `{ render(vnode), mount(viewFn) }`
```js
import { createRoot } from './renderer.js';
import { h } from './h.js';
const root = createRoot(document.getElementById('app'));
root.render(h('p', null, 'Hello'));
// or mount a view function
const mounted = root.mount(() => h('button', { onClick: () => mounted.update() }, 'Click'));
```

---

## Router (`router.js`)
- `createRouter(routes, bus?)` → `{ navigate(path) }` (hash-based). Emits `route:change` when bus provided.
```js
import { createRouter } from './router.js';
const router = createRouter({
  '#/': () => console.log('home'),
  '#/item/:id': ({ id }) => console.log('item', id),
});
router.navigate('#/item/42');
```

---

## Store (`store.js`)
- `createStore(initial, { persistKey?, reducer? } = {})`: Observable state with optional persistence and reducer-style dispatch.
  - `get()`, `set(partial|draftFn)`, `subscribe(listener)`, `dispatch(action)`, `select(selectorFn)`.
```js
import { createStore } from './store.js';
const store = createStore({ count: 0 }, { persistKey: 'demo' });
store.subscribe((next) => console.log('state', next));
store.set({ count: 1 });
store.set((draft) => { draft.count += 1; });
const selected = store.select((s) => s.count);
selected.subscribe((c) => console.log('count changed', c));
```

---

## Utilities (`utils.js`) — cheat sheet
- `shallowEqual(a, b)`: Shallow object equality for skip logic.
- `isEventProp(name)`: Detect `onX` props; `toEventType(name)`: `onClick` → `click`.
- `normalizeClass(cls)`: string/array/object → space-delimited class string.
- `styleToString(style)`: object → CSS text; passes through strings.
- `normalizeChildren(children)`: Flatten, drop `null`/`undefined`/`false`, numbers → strings.
- `setAttribute(el, name, value, prevValue)`: Unified setter for class, style, dataset, value, checked, booleans, and removals.
- `isStringOrNumber(v)`, `isVNode(v)`: Guards for text vs VNode-like values.
```js
import { setAttribute, normalizeClass } from './utils.js';
const div = document.createElement('div');
setAttribute(div, 'class', normalizeClass(['box', { active: true }]));
setAttribute(div, 'style', { color: 'red' });
```

---

## Public entrypoint (`index.js`)
Re-exports the framework surface: `h`, `createRoot`, `createStore`, `createRouter`, `createEventBus`.
```js
import { h, createRoot, createStore } from './framework/index.js';
```
