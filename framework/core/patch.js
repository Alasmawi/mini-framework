import { setAttribute, isVNode, isStringOrNumber, isEventProp, toEventType } from './utils.js';
import { setNodeHandler } from './events.js';
import { sameVNode, diffChildren } from './diff.js';

export function createPatcher() {
  /** @type {WeakMap<object, Node>} */
  const vnodeToEl = new WeakMap();

  function createElement(vnode) {
    if (typeof vnode === 'string') return document.createTextNode(vnode);
    if (!vnode || typeof vnode !== 'object') return document.createTextNode('');
    const { tag, props, children } = vnode;
    if (typeof tag === 'function') {
      const rendered = tag(props || {}, {});
      return createElement(rendered);
    }
    if (tag === '#text') return document.createTextNode(String(props?.nodeValue ?? ''));
    const el = document.createElement(tag);
    setProps(el, {}, props || {});
    (children || []).forEach((c) => el.appendChild(createElement(c)));
    vnodeToEl.set(vnode, el);
    return el;
  }

  function setProps(el, prev, next) {
    prev = prev || {};
    next = next || {};
    // remove
    for (const k in prev) {
      if (k === '__events') continue;
      if (!(k in next)) setAttribute(el, k, null, prev[k]);
    }
    // add/update
    for (const k in next) {
      if (k === '__events') continue;
      const value = next[k];
      const prevValue = prev[k];
      if (value !== prevValue) setAttribute(el, k, value, prevValue);
    }

    // events
    const nextEv = next.__events || {};
    const prevEv = prev.__events || {};
    // remove old
    for (const k in prevEv) {
      if (!(k in nextEv)) setNodeHandler(el, toEventType(k), undefined);
    }
    for (const k in nextEv) {
      if (nextEv[k] !== prevEv[k]) setNodeHandler(el, toEventType(k), nextEv[k]);
    }
  }

  function patch(parent, oldVNode, newVNode, index = 0) {
    const oldEl = parent.childNodes[index];
    if (!oldVNode) {
      parent.appendChild(createElement(newVNode));
      return newVNode;
    }
    if (!newVNode) {
      parent.removeChild(oldEl);
      return null;
    }

    if (typeof oldVNode === 'string' || typeof newVNode === 'string') {
      if (oldVNode !== newVNode) {
        parent.replaceChild(createElement(newVNode), oldEl);
        return newVNode;
      }
      return oldVNode;
    }

    if (!sameVNode(oldVNode, newVNode)) {
      parent.replaceChild(createElement(newVNode), oldEl);
      return newVNode;
    }

    // same type/key
    const el = oldEl;
    setProps(el, oldVNode.props || {}, newVNode.props || {});

    // children
    const oldCh = oldVNode.children || [];
    const newCh = newVNode.children || [];

    const { children: mapped, removes } = diffChildren(oldCh, newCh);

    // remove nodes that are no longer present
    for (let i = removes.length - 1; i >= 0; i--) {
      const { i: idx } = removes[i];
      if (el.childNodes[idx]) el.removeChild(el.childNodes[idx]);
    }

    // walk and patch/insert
    let i = 0;
    for (; i < newCh.length; i++) {
      const oldChild = mapped[i];
      const newChild = newCh[i];
      if (oldChild == null) {
        el.insertBefore(createElement(newChild), el.childNodes[i] || null);
      } else {
        patch(el, oldChild, newChild, i);
      }
    }

    // extra old nodes
    while (el.childNodes.length > newCh.length) {
      el.removeChild(el.lastChild);
    }

    return (newVNode.children = newCh, newVNode);
  }

  return { createElement, patch };
}
