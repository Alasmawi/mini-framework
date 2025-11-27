import { createEventBus } from '../../framework/core/events.js';
import { createRoot } from '../../framework/core/renderer.js';
import { createRouter } from '../../framework/core/router.js';
import { store } from './state.js';
import { AppView } from './view.js';

const bus = createEventBus();
const root = createRoot(document.body, bus);

// delegate common events
bus.delegate(document.body, ['click','input','change','keydown','dblclick','blur']);

const actions = {
  add: (title) => store.dispatch({ type:'add', payload:title }),
  toggle: (id) => store.dispatch({ type:'toggle', payload:id }),
  toggleAll: () => store.dispatch({ type:'toggleAll' }),
  startEdit: (id) => store.dispatch({ type:'startEdit', payload:id }),
  setDraft: (payload) => store.dispatch({ type:'setDraft', payload }),
  commitEdit: (id) => store.dispatch({ type:'commitEdit', payload:id }),
  cancelEdit: (id) => store.dispatch({ type:'cancelEdit', payload:id }),
  delete: (id) => store.dispatch({ type:'delete', payload:id }),
  clearCompleted: () => store.dispatch({ type:'clearCompleted' }),
};

const view = () => AppView(store.get(), actions);
root.render(view());
store.subscribe(()=> root.render(view()));

const router = createRouter({
  '#/': () => store.dispatch({ type:'setFilter', payload:'all' }),
  '#/active': () => store.dispatch({ type:'setFilter', payload:'active' }),
  '#/completed': () => store.dispatch({ type:'setFilter', payload:'completed' }),
}, bus);
