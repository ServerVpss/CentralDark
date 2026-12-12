const FONT_REFERENCE = /(?:\.\/files\/|\/files\/|files\/)(inter-(?:latin|latin-ext)-wght-normal)\.woff2/g;
const VALID_FONT_ASSET = /(?:\/assets\/|assets\/)(inter-(?:latin|latin-ext)-wght-normal)-[A-Za-z0-9_-]+\.woff2/g;

export function normalizeEasyPanelAssetPath(path) {
  if (typeof path !== 'string') return path;
  if (path.startsWith('/assets/')) return path;
  if (path.startsWith('assets/')) return `/${path}`;
  return `/assets/${path.replace(/^\/+/, '')}`;
}

export function rewriteEasyPanelFontReferences(css) {
  if (typeof css !== 'string' || !css.includes('/files/inter-')) {
    return {body: css, replacements: 0, unresolved: []};
  }
  const assets = new Map();
  for (const match of css.matchAll(VALID_FONT_ASSET)) {
    const path = normalizeEasyPanelAssetPath(match[0]);
    const family = match[1];
    const current = assets.get(family);
    if (current && current !== path) return {body: css, replacements: 0, unresolved: [family], ambiguous: true};
    assets.set(family, path);
  }
  const unresolved = new Set();
  let replacements = 0;
  const rewritten = css.replace(FONT_REFERENCE, (reference, family) => {
    const asset = assets.get(family);
    if (!asset) { unresolved.add(family); return reference; }
    replacements += 1;
    return asset;
  });
  const body = rewritten.replace(VALID_FONT_ASSET, (path) => normalizeEasyPanelAssetPath(path));
  return {body, replacements, unresolved: [...unresolved], ambiguous: false};
}
