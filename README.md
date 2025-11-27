# Domino: tiny front‑end framework + TodoMVC example

Domino is a minimalist, no‑deps framework that demonstrates a virtual DOM, delegated events, hash routing, and a small observable store—all built with native ES modules. This repo includes the framework source and two example apps (TodoMVC and a mini social feed) to show reusability.

## Purpose and requirements
- Build a lightweight framework (Domino) that owns control flow: render → diff → patch, router → handlers, store → subscribers.
- No external UI libraries; modern browsers only; native ES modules, no bundler.
- Features: VDOM with keyed diff/patch, delegated event system, hash router with params, observable store with actions/reducer/selectors/localStorage persistence.
- Deliverables: framework code under `framework/`, TodoMVC clone under `examples/todomvc/`, social sample under `examples/social/`, zero‑dep static server in `scripts/serve.mjs`.

## Quick start
```bash
python3 -m http.server 5173
# or
npm start   # uses scripts/serve.mjs
```
Open `http://localhost:5173/examples/todomvc/` (TodoMVC) or `/examples/social/` (social feed).

## How Domino fits together
```
UI event → (delegated) handler → store.set()/dispatch() → subscribers → renderer.render(view()) → diff → patch DOM
```
- Delegated DOM events: one listener per type at a root, handlers looked up per node via WeakMap.
- Store subscriptions drive re-render; keyed VDOM diff preserves nodes (e.g., input focus).
- Router syncs URL hash to state and emits `route:change` on the event bus.

## Core API and function reference

### VNodes (`framework/core/vnode.js`)
- `textVNode(text)`: explicit text VNode. Example: `textVNode('hi')`.

### Element creation (`framework/core/h.js`)
- `h(tag, props?, ...children)`: build a VNode; normalizes classes/styles/children and captures event props for delegation.
```js
import { h } from './framework/index.js';
const view = h('div', { class: ['card', { active: true }], onClick: fn },
  h('h2', null, 'Title'),
  'Body text'
);
```

### Renderer (`framework/core/renderer.js`)
- `createRoot(rootEl, eventBus?)` → `{ render(vnode), mount(viewFn) }`
```js
import { h, createRoot } from './framework/index.js';
const root = createRoot(document.getElementById('app'));
root.render(h('p', null, 'Hello'));
// or mount
const mounted = root.mount(() => h('button', { onClick: () => mounted.update() }, 'Click'));
```

### Events (`framework/core/events.js`)
- `createEventBus()` → `{ on, emit, delegate }`
- `delegate(root, ['click','input',...])`: one listener per event type; walks composed path to find the nearest node handler.
- `setNodeHandler(el, type, handler)`: internal, used by patcher.
- `withEvents(renderFn, bus)`: pass bus into render function.
```js
const bus = createEventBus();
bus.delegate(document.body, ['click','input']);
const off = bus.on('route:change', (e) => console.log(e.path));
bus.emit('route:change', { path: '#/' });
off();
```

### Store (`framework/core/store.js`)
- `createStore(initial, { persistKey?, reducer? })`
  - `get()` snapshot
  - `set(partial | draftFn)` shallow merge or draft mutation; persists when `persistKey` provided
  - `subscribe(listener)`; returns unsubscribe
  - `dispatch(action)` uses reducer if provided
  - `select(selector)` → `{ get, subscribe, unsubscribe }`
```js
const store = createStore({ count: 0 }, { persistKey: 'counter' });
store.set({ count: 1 });
store.set((draft) => { draft.count += 1; });
const selected = store.select((s) => s.count);
selected.subscribe((n) => console.log('count', n));
```

### Router (`framework/core/router.js`)
- `createRouter(routes, bus?)` → `{ navigate(path) }` (hash-based)
```js
const router = createRouter({
  '#/': () => console.log('home'),
  '#/profile/:id': ({ id }) => console.log('profile', id),
});
router.navigate('#/profile/42');
```

### Diff/Patch (`framework/core/diff.js`, `framework/core/patch.js`)
- `sameVNode(a,b)`: tag/key match → reusable.
- `diffChildren(oldChildren, newChildren)`: keyed reuse map plus removal list.
- `createPatcher()` → `{ createElement, patch }`
  - `createElement(vnode)`: VNode → DOM.
  - `patch(parent, oldVNode, newVNode, index=0)`: reconcile attributes, events, and keyed children in place.
```js
const { createElement, patch } = createPatcher();
let tree = h('div', null, 'a');
root.appendChild(createElement(tree));
const next = h('div', null, 'b');
patch(root, tree, next);
tree = next;
```

### Utilities (`framework/core/utils.js`)
- `shallowEqual(a,b)`: shallow compare for skip logic.
- `isEventProp(name)`: `onX` detector; `toEventType(name)`: `onClick` → `click`.
- `normalizeClass(cls)`: string/array/object → class string.
- `styleToString(style)`: object → CSS text.
- `normalizeChildren(children)`: flatten, drop null/false, numbers → strings.
- `setAttribute(el, name, value, prevValue)`: unified DOM setter (class, style, dataset, value/checked, booleans, removals).
- `isStringOrNumber(v)`, `isVNode(v)`: basic guards.
```js
const div = document.createElement('div');
setAttribute(div, 'class', normalizeClass(['box', { active: true }]));
setAttribute(div, 'style', { color: 'red' });
```

### Public entrypoint (`framework/index.js`)
Re-exports: `h`, `createRoot`, `createStore`, `createRouter`, `createEventBus`.

## TodoMVC mapping (selectors)
| Intent              | Selector                 |
|---------------------|--------------------------|
| New todo input      | `.new-todo`              |
| Toggle all          | `.toggle-all`            |
| Todo list           | `.todo-list`             |
| Todo item           | `.todo-list li`          |
| Toggle item         | `.toggle`                |
| Destroy item        | `.destroy`               |
| Clear completed     | `.clear-completed`       |
| Filter links        | `.filters a`             |
| Remaining count     | `.todo-count strong`     |

## Social feed sample (mini demo)
Route-aware likes/profile navigation with shared store/router/event bus. See `examples/social/`.

## Run + smoke test checklist
- Start server: `npm start` or `python3 -m http.server 5173`.
- Open TodoMVC: add, toggle, edit (double-click), cancel (Esc), filter via `#/`, `#/active`, `#/completed`, clear completed, confirm persistence after reload.
- Open social demo: like/unlike posts, navigate to `#/profile/:id`, back to feed.
