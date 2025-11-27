// Whittle framework - vnode and types via JSDoc for editor intellisense

/**
 * @typedef {Object} VNode
 * @property {string|Function} tag - Tag name or function component
 * @property {string=} key
 * @property {Record<string, any>=} props
 * @property {(Array<VNode|string>)=} children
 */

/**
 * FunctionComponent signature: (props, ctx) => VNode|string
 * ctx: { state: Store; router: Router; emit: EventBus['emit'] }
 */

export function textVNode(text) {
  return { tag: '#text', props: { nodeValue: String(text) }, children: [] };
}
