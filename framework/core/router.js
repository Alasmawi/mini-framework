// Simple hash router
export function createRouter(routes, bus) {
  function parseHash() {
    const hash = location.hash.replace(/^#/, '') || '/';
    const [path, queryStr] = hash.split('?');
    const query = Object.fromEntries(new URLSearchParams(queryStr || ''));
    return { path, query };
  }

  function matchRoute(path) {
    for (const pattern in routes) {
      const params = match(pattern, path);
      if (params) return { handler: routes[pattern], params };
    }
    return null;
  }

  function handle() {
    const { path, query } = parseHash();
    const m = matchRoute(path);
    if (m) m.handler({ ...m.params, ...query });
    bus?.emit?.('route:change', { path, query });
  }

  window.addEventListener('hashchange', handle);
  window.addEventListener('load', handle);

  function navigate(path) {
    if (!path.startsWith('#')) path = '#' + path;
    if (location.hash === path) {
      // force trigger
      handle();
    } else {
      location.hash = path;
    }
  }

  return { navigate };
}

function match(pattern, path) {
  const pSeg = pattern.replace(/^#?\/?/, '').split('/');
  const aSeg = path.replace(/^\/?/, '').split('/');
  const params = {};
  for (let i = 0; i < pSeg.length; i++) {
    const p = pSeg[i];
    const a = aSeg[i];
    if (p?.startsWith(':')) {
      const name = p.replace(/^:/, '').replace(/\?$/, '');
      const optional = p.endsWith('?');
      if (a == null && optional) continue;
      if (a == null) return null;
      params[name] = decodeURIComponent(a);
    } else if (p !== a) {
      return null;
    }
  }
  if (aSeg.length > pSeg.length) return null;
  return params;
}
