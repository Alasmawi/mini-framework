import { normalizeChildren, normalizeClass, isEventProp } from './utils.js';

/** Create a VNode
 * @param {string|Function} tag
 * @param {Record<string, any>|null} props
 * @param  {...any} restChildren
 * @returns {import('./vnode.js').VNode}
 */
export function h(tag, props, ...restChildren) {
  const children = normalizeChildren(restChildren);
  props = props || {};

  // normalize some common props
  if (props.class != null && props.className == null) props.className = props.class;
  if (props.style && typeof props.style === 'object') props.style = props.style;

  // separate event props for delegated system; they remain in props but flagged
  const events = {};
  for (const k in props) {
    if (isEventProp(k)) {
      events[k] = props[k];
    }
  }
  if (Object.keys(events).length) props.__events = events;

  return { tag, key: props.key, props, children };
}
