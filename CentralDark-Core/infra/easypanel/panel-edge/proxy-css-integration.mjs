import {transformEasyPanelCssResponse} from './http-css-transform.mjs';

const CSS_BUNDLE_PATH = /^\/assets\/index-[A-Za-z0-9_-]+\.css$/;
const CONDITIONAL_HEADERS = new Set([
  'if-none-match',
  'if-modified-since',
  'if-match',
  'if-unmodified-since',
  'if-range',
  'range',
]);

// Force a full upstream representation for the affected hashed stylesheet.
// Browsers may still send validators from a previously cached broken bundle.
export function preparePanelEdgeUpstreamRequest(request) {
  const method = String(request.method ?? 'GET').toUpperCase();
  let pathname;
  try {
    pathname = new URL(request.url, 'http://panel-edge.invalid').pathname;
  } catch {
    return request;
  }
  if (method !== 'GET' || !CSS_BUNDLE_PATH.test(pathname)) return request;

  const headers = Object.fromEntries(Object.entries(request.headers ?? {}).filter(
    ([name]) => !CONDITIONAL_HEADERS.has(name.toLowerCase()),
  ));
  return {...request, headers};
}

// Adapter for the existing Panel Edge upstream response path. It mutates only
// the response body/headers when a complete CSS 200/203 response is changed.
export function transformPanelEdgeUpstreamResponse(response) {
  const headers = response.headers ?? {};
  const result = transformEasyPanelCssResponse({
    statusCode: response.statusCode,
    contentType: headers['content-type'] ?? headers['Content-Type'],
    contentEncoding: headers['content-encoding'] ?? headers['Content-Encoding'] ?? '',
    body: response.body,
    etag: headers.etag ?? headers.ETag,
  });
  if (result.body === response.body) return response;
  const nextHeaders = {...headers};
  for (const name of Object.keys(nextHeaders)) {
    if (['etag', 'last-modified', 'content-length', 'cache-control'].includes(name.toLowerCase())) delete nextHeaders[name];
  }
  nextHeaders['content-length'] = String(result.contentLength);
  nextHeaders['cache-control'] = 'no-cache';
  return {...response, body: result.body, headers: nextHeaders};
}
