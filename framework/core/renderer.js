import { createPatcher } from './patch.js';

export function createRoot(rootEl, eventBus) {
  const { patch, createElement } = createPatcher();
  let current = null;

  function render(nextVNode) {
    if (current == null) {
      rootEl.innerHTML = '';
      rootEl.appendChild(createElement(nextVNode));
      current = nextVNode;
      return;
    }
    patch(rootEl, current, nextVNode, 0);
    current = nextVNode;
  }

  function mount(view) {
    render(view());
    return {
      update() {
        render(view());
      },
    };
  }

  return { render, mount };
}
