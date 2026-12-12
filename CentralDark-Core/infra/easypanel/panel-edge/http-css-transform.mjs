import {brotliCompressSync, brotliDecompressSync, gunzipSync, gzipSync} from 'node:zlib';
import {rewriteEasyPanelFontReferences} from './css-font-rewrite.mjs';

const decode = (body, encoding) => encoding === 'gzip' ? gunzipSync(body) : encoding === 'br' ? brotliDecompressSync(body) : body;
const encode = (body, encoding) => encoding === 'gzip' ? gzipSync(body) : encoding === 'br' ? brotliCompressSync(body) : body;

export function transformEasyPanelCssResponse({statusCode, contentType, contentEncoding = '', body, etag}) {
  if (statusCode === 304) return {statusCode, body, contentEncoding, contentLength: body.length, etag};
  if (!Buffer.isBuffer(body)) return {statusCode, body, contentEncoding, contentLength: body?.length ?? 0, etag};
  const encoding = contentEncoding.toLowerCase();
  const transformable = typeof contentType === 'string' && contentType.toLowerCase().startsWith('text/css') && [200, 203].includes(statusCode) && ['', 'gzip', 'br'].includes(encoding);
  if (!transformable || statusCode === 206) return {statusCode, body, contentEncoding, contentLength: body.length, etag};
  let decoded;
  try { decoded = decode(body, encoding); } catch { return {statusCode, body, contentEncoding, contentLength: body.length, etag}; }
  const result = rewriteEasyPanelFontReferences(decoded.toString('utf8'));
  if (!result.replacements) return {statusCode, body, contentEncoding, contentLength: body.length, etag};
  const encoded = encode(Buffer.from(result.body, 'utf8'), encoding);
  return {statusCode, body: encoded, contentEncoding, contentLength: encoded.length, etag: undefined, replacements: result.replacements};
}
