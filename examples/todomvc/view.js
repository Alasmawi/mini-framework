import { h } from '../../framework/core/h.js';

export function AppView(state, actions) {
  const visible = filter(state.todos, state.filter);
  const remaining = state.todos.filter(t => !t.completed).length;
  const anyCompleted = state.todos.some(t => t.completed);

  return h('section', { class: 'todoapp' },
    h('header', { class: 'header' },
      h('h1', null, 'todos'),
      h('input', {
        class: 'new-todo', id:'new-todo', placeholder:'What needs to be done?', autofocus:true, 'aria-label':'New todo',
        onKeydown: (e) => { if (e.key === 'Enter') actions.add(e.target.value), e.target.value=''; }
      })
    ),
    h('section', { class: 'main', style: { display: state.todos.length? 'block':'none' } },
      h('input', { id:'toggle-all', class:'toggle-all', type:'checkbox', checked: remaining===0, onClick: actions.toggleAll }),
      h('label', { for:'toggle-all' }, 'Mark all as complete'),
      h('ul', { class:'todo-list' },
        ...visible.map(todoItem(actions))
      )
    ),
    h('footer', { class:'footer', style:{ display: state.todos.length? 'block':'none' } },
      h('span', { class:'todo-count' }, h('strong', null, String(remaining)), ' items left'),
      h('ul', { class:'filters' },
        h('li', null, h('a', { href:'#/', class: state.filter==='all'?'selected':null }, 'All')),
        h('li', null, h('a', { href:'#/active', class: state.filter==='active'?'selected':null }, 'Active')),
        h('li', null, h('a', { href:'#/completed', class: state.filter==='completed'?'selected':null }, 'Completed')),
      ),
      h('button', { class:'clear-completed', style:{ display: anyCompleted?'inline':'none' }, onClick: actions.clearCompleted }, 'Clear completed')
    )
  );
}

const todoItem = (actions) => (t) => {
  const cls = t.completed? 'completed' : '';
  const editing = t.editing ? 'editing' : '';
  return h('li', { class: `${cls} ${editing}`.trim(), key: t.id },
    h('div', { class: 'view' },
      h('input', { class:'toggle', type:'checkbox', checked:t.completed, onClick: () => actions.toggle(t.id) }),
      h('label', { onDblclick: () => actions.startEdit(t.id) }, t.title),
      h('button', { class:'destroy', onClick: () => actions.delete(t.id) })
    ),
    h('input', {
      class:'edit', value: t.draft ?? t.title,
      onInput: (e) => actions.setDraft({ id: t.id, draft: e.target.value }),
      onBlur: () => actions.commitEdit(t.id),
      onKeydown: (e) => { if (e.key==='Enter') actions.commitEdit(t.id); if (e.key==='Escape') actions.cancelEdit(t.id); }
    })
  );
};

export function filter(todos, f) {
  if (f === 'active') return todos.filter(t=>!t.completed);
  if (f === 'completed') return todos.filter(t=>t.completed);
  return todos;
}
