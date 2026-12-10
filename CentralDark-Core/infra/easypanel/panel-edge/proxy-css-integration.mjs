import {transformEasyPanelCssResponse} from './http-css-transform.mjs';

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
  const nextHeaders = {...headers, 'content-length': String(result.contentLength)};
  delete nextHeaders.etag;
  delete nextHeaders.ETag;
  return {...response, body: result.body, headers: nextHeaders};
}
