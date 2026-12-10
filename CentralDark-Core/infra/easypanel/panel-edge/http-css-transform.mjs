import {brotliCompressSync, brotliDecompressSync, gunzipSync, gzipSync} from 'node:zlib';
import {rewriteEasyPanelFontReferences} from './css-font-rewrite.mjs';

const decode = (body, encoding) => encoding === 'gzip' ? gunzipSync(body) : encoding === 'br' ? brotliDecompressSync(body) : body;
const encode = (body, encoding) => encoding === 'gzip' ? gzipSync(body) : encoding === 'br' ? brotliCompressSync(body) : body;

export function transformEasyPanelCssResponse({statusCode, contentType, contentEncoding = '', body, etag}) {
  const encoding = contentEncoding.toLowerCase();
  const transformable = contentType.toLowerCase().startsWith('text/css') && ['', 'gzip', 'br'].includes(encoding);
  if (statusCode === 304 || !transformable) return {statusCode, body, contentEncoding, contentLength: body.length, etag};
  const result = rewriteEasyPanelFontReferences(decode(body, encoding).toString('utf8'));
  if (!result.replacements) return {statusCode, body, contentEncoding, contentLength: body.length, etag};
  const encoded = encode(Buffer.from(result.body, 'utf8'), encoding);
  return {statusCode, body: encoded, contentEncoding, contentLength: encoded.length, etag: undefined, replacements: result.replacements};
}
