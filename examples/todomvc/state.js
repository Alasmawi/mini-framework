// TodoMVC state and actions
import { createStore } from '../../framework/core/store.js';

export const initial = {
  todos: /** @type {Array<{id:string, title:string, completed:boolean, editing?:boolean, draft?:string}>} */ ([]),
  filter: 'all',
};

function reducer(state, action) {
  switch (action.type) {
    case 'add': {
      const title = String(action.payload || '').trim();
      if (!title) return state;
      const todo = { id: String(Date.now()), title, completed: false };
      return { ...state, todos: [...state.todos, todo] };
    }
    case 'toggle': {
      const id = action.payload;
      return { ...state, todos: state.todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t) };
    }
    case 'toggleAll': {
      const all = state.todos.every(t => t.completed);
      return { ...state, todos: state.todos.map(t => ({ ...t, completed: !all })) };
    }
    case 'startEdit': {
      const id = action.payload;
      return { ...state, todos: state.todos.map(t => t.id === id ? { ...t, editing: true, draft: t.title } : t) };
    }
    case 'setDraft': {
      const { id, draft } = action.payload;
      return { ...state, todos: state.todos.map(t => t.id === id ? { ...t, draft } : t) };
    }
    case 'commitEdit': {
      const id = action.payload;
      return { ...state, todos: state.todos.map(t => t.id === id ? { ...t, title: (t.draft||'').trim() || t.title, editing: false, draft: undefined } : t) };
    }
    case 'cancelEdit': {
      const id = action.payload;
      return { ...state, todos: state.todos.map(t => t.id === id ? { ...t, editing: false, draft: undefined } : t) };
    }
    case 'delete': {
      const id = action.payload;
      return { ...state, todos: state.todos.filter(t => t.id !== id) };
    }
    case 'clearCompleted': {
      return { ...state, todos: state.todos.filter(t => !t.completed) };
    }
    case 'setFilter': {
      return { ...state, filter: action.payload };
    }
  }
  return state;
}

export const store = createStore(initial, { persistKey: 'todomvc', reducer });
