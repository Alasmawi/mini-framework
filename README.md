# mini-framework

Domino is a small, dependency-free front-end framework written in native ES modules: a keyed virtual DOM with diff/patch, a delegated DOM event system, a hash-based router, and an observable store with optional `localStorage` persistence. The repo ships the framework itself plus a TodoMVC example built on top of it.

## About the exercise

This is a 01-edu / Reboot01 piscine project about building your own front-end framework from scratch — implementing the render/diff/patch cycle, event handling, routing, and state management that libraries like React/Vue normally provide — and then proving it works by building a real app (the classic TodoMVC clone) using only your own framework's API.

## How it works

- Data flow is one-directional: a UI event fires a delegated handler, the handler updates the store (`set`/`dispatch`), subscribers re-run the view function, and the renderer diffs/patches the DOM. See `framework/index.js` for the public API surface: `h`, `createRoot`, `createStore`, `createRouter`, `createEventBus`.
- **VNodes & elements** (`framework/core/vnode.js`, `h.js`): `h(tag, props, ...children)` builds a plain-object VNode, normalizes `class`/`style`/children, and pulls out `onX` props into a separate `__events` bucket for delegation instead of attaching listeners per node.
- **Events** (`events.js`): `createEventBus().delegate(root, types)` attaches exactly one listener per event type at a root element; handlers for individual nodes are looked up via a `WeakMap` as events bubble, avoiding per-node `addEventListener` calls.
- **Diff/patch** (`diff.js`, `patch.js`): `sameVNode` decides if a DOM node can be reused; `diffChildren` does a keyed reconciliation so, e.g., a todo item being edited doesn't lose input focus when the list re-renders; `createPatcher()` exposes `createElement`/`patch` to turn VNodes into DOM and apply in-place updates.
- **Store** (`store.js`): `createStore(initialState, { persistKey?, reducer? })` gives `get/set/subscribe/dispatch/select`; `set` does a shallow merge or accepts a draft-mutation function, and state is written to `localStorage` automatically when `persistKey` is supplied.
- **Router** (`router.js`): `createRouter(routesMap)` maps hash paths (including `:param` segments) to handler functions and calls `navigate(path)` to update `location.hash` and dispatch the matching route.
- **TodoMVC example** (`examples/todomvc/`): `state.js` holds a `createStore`-backed reducer for todos (add/toggle/edit/delete/filter/clear-completed), `view.js` renders it with `h`, and `app.js` wires up the event bus, router (`#/`, `#/active`, `#/completed`), and store subscription.
- `scripts/serve.mjs` is a zero-dependency static file server (plain `node:http`, no Express) used for local development.

## Tech stack

- Vanilla JavaScript (native ES modules, `"type": "module"` in `package.json`) — no external runtime dependencies
- Node.js (`node:http`, `node:fs/promises`) only for the dev static-file server
- Browser APIs: DOM, `history`/`location.hash`, `localStorage`

## Project structure

```
.
├── package.json                    # name "domino"; `npm start` -> scripts/serve.mjs
├── index.html                      # Root page, meta-redirects to /examples/todomvc/
├── framework/
│   ├── index.js                    # Public entrypoint: h, createRoot, createStore, createRouter, createEventBus
│   └── core/
│       ├── vnode.js                 # textVNode helper
│       ├── h.js                     # h() VNode factory
│       ├── diff.js                  # sameVNode / diffChildren (keyed diff)
│       ├── patch.js                 # createPatcher(): createElement / patch
│       ├── renderer.js              # createRoot(): render(vnode) / mount(viewFn)
│       ├── events.js                # createEventBus(): delegated event system
│       ├── store.js                 # createStore(): get/set/subscribe/dispatch/select
│       ├── router.js                # createRouter(): hash-based routing with :params
│       ├── utils.js                 # normalizeClass/normalizeChildren/setAttribute/etc.
│       └── function-reference.md    # Detailed per-function API notes
├── examples/todomvc/
│   ├── index.html
│   ├── state.js                     # Store + reducer for the todo list
│   ├── view.js                      # h()-based view functions
│   ├── app.js                       # Wires event bus, router, store, renders on change
│   └── styles.css
└── scripts/
    └── serve.mjs                    # Dependency-free static file server (node:http)
```

Note: the framework's own docs mention an `examples/social` sample app, but only `examples/todomvc/` exists in this repo's history.

## Build & run

```bash
npm start
# or
python3 -m http.server 5173
```

Then open `http://localhost:5173/` — the root `index.html` redirects to `/examples/todomvc/`.
