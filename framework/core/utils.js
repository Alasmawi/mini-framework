// Whittle framework - utils
// JSDoc types are defined in vnode.js and index.d.ts for TS consumers.

/**
 * Shallow compare of two plain objects.
 * @param {Record<string, any>|null|undefined} a
 * @param {Record<string, any>|null|undefined} b
 */
export function shallowEqual(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  for (const k of aKeys) {
    if (a[k] !== b[k]) return false;
  }
  return true;
}

/** Is a prop an event handler like onClick/onInput */
export function isEventProp(name) {
  return /^on[A-Z]/.test(name);
}

/** Convert onClick -> click */
export function toEventType(name) {
  return name.slice(2).toLowerCase();
}

/** Normalize class prop into a string */
export function normalizeClass(cls) {
  if (!cls) return '';
  if (typeof cls === 'string') return cls;
  if (Array.isArray(cls)) return cls.filter(Boolean).join(' ');
  if (typeof cls === 'object') {
    return Object.keys(cls)
      .filter((k) => !!cls[k])
      .join(' ');
  }
  return String(cls || '');
}

/** Normalize style prop into a string */
export function styleToString(style) {
  if (!style) return '';
  if (typeof style === 'string') return style;
  return Object.entries(style)
    .map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}:${v}`)
    .join(';');
}

/** Flatten children arrays one level and normalize primitives */
export function normalizeChildren(children) {
  const out = [];
  const push = (c) => {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) c.forEach(push);
    else if (typeof c === 'number') out.push(String(c));
    else out.push(c);
  };
  children.forEach(push);
  return out;
}

/** Set or remove attribute/prop on a DOM element */
export function setAttribute(el, name, value, prevValue) {
  if (name === 'class' || name === 'className') {
    const cls = normalizeClass(value);
    if (el.className !== cls) el.className = cls;
    return;
  }
  if (name === 'style') {
    const next = styleToString(value);
    if (el.getAttribute('style') !== next) {
      if (next) el.setAttribute('style', next);
      else el.removeAttribute('style');
    }
    return;
  }
  if (name === 'dataset') {
    const ds = value || {};
    const prev = prevValue || {};
    // remove old
    for (const k in prev) {
      if (!(k in ds)) delete el.dataset[k];
    }
    for (const k in ds) {
      const v = ds[k];
      if (v == null) delete el.dataset[k];
      else el.dataset[k] = String(v);
    }
    return;
  }
  if (name === 'value') {
    if (el.value !== String(value ?? '')) el.value = String(value ?? '');
    return;
  }
  if (name === 'checked') {
    el.checked = !!value;
    return;
  }
  if (typeof value === 'boolean') {
    if (value) el.setAttribute(name, '');
    else el.removeAttribute(name);
    return;
  }
  if (value === null || value === undefined) {
    el.removeAttribute(name);
  } else {
    el.setAttribute(name, String(value));
  }
}

export function isStringOrNumber(v) {
  return typeof v === 'string' || typeof v === 'number';
}

export function isVNode(v) {
  return v && typeof v === 'object' && 'tag' in v;
}
