// Minimal diff helpers for keyed children
import { isVNode, isStringOrNumber } from './utils.js';

export function sameVNode(a, b) {
  return a && b && a.tag === b.tag && a.key === b.key;
}

export function diffChildren(oldChildren, newChildren) {
  // If keys present, build key map for old
  const oldKeyed = new Map();
  const oldFree = [];
  for (let i = 0; i < oldChildren.length; i++) {
    const c = oldChildren[i];
    const key = c && c.key;
    if (key != null) oldKeyed.set(key, { c, i });
    else oldFree.push({ c, i });
  }

  const moves = [];
  const children = new Array(newChildren.length);

  let freeIndex = 0;
  for (let i = 0; i < newChildren.length; i++) {
    const n = newChildren[i];
    const key = n && n.key;
    if (key != null) {
      const found = oldKeyed.get(key);
      if (found) {
        children[i] = found.c;
        oldKeyed.delete(key);
      } else {
        children[i] = null; // new insertion
      }
    } else {
      // consume next free
      if (freeIndex < oldFree.length) {
        children[i] = oldFree[freeIndex++].c;
      } else {
        children[i] = null;
      }
    }
  }

  // removals are what's left in oldKeyed plus leftover free
  const removes = [];
  for (const { c, i } of oldFree.slice(freeIndex)) removes.push({ c, i });
  for (const [k, { c, i }] of oldKeyed) removes.push({ c, i });

  return { children, moves, removes };
}
