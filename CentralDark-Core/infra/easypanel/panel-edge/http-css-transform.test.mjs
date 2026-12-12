import assert from 'node:assert/strict';
import {brotliCompressSync, gzipSync} from 'node:zlib';
import {transformEasyPanelCssResponse} from './http-css-transform.mjs';
import {transformPanelEdgeUpstreamResponse} from './proxy-css-integration.mjs';
const css = Buffer.from('@font-face{src:url(/assets/inter-latin-wght-normal-Dx4kXJAl.woff2)}@font-face{src:url(/assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2)}@font-face{src:url(./files/inter-latin-wght-normal.woff2)}@font-face{src:url(./files/inter-latin-ext-wght-normal.woff2)}');
for (const [encoding, body] of [['', css], ['gzip', gzipSync(css)], ['br', brotliCompressSync(css)]]) { const result = transformEasyPanelCssResponse({statusCode: 200, contentType: 'text/css', contentEncoding: encoding, body, etag: 'stale'}); assert.equal(result.replacements, 2); assert.equal(result.contentLength, result.body.length); assert.equal(result.etag, undefined); }
const notModified = transformEasyPanelCssResponse({statusCode: 304, contentType: 'text/css', body: Buffer.alloc(0), etag: 'keep'}); assert.equal(notModified.etag, 'keep');
assert.equal(transformEasyPanelCssResponse({statusCode: 304, body: Buffer.alloc(0), etag: 'keep'}).etag, 'keep');
const invalidGzip = Buffer.from('not gzip');
assert.equal(transformEasyPanelCssResponse({statusCode: 200, contentType: 'text/css', contentEncoding: 'gzip', body: invalidGzip, etag: 'keep'}).body, invalidGzip);
const partial = transformEasyPanelCssResponse({statusCode: 206, contentType: 'text/css', body: css, etag: 'keep'}); assert.equal(partial.replacements, undefined); assert.equal(partial.etag, 'keep');
const integrated = transformPanelEdgeUpstreamResponse({statusCode: 200, headers: {'content-type': 'text/css', 'content-length': String(css.length), etag: 'stale'}, body: css});
assert.equal(integrated.headers.etag, undefined); assert.equal(integrated.headers['content-length'], String(integrated.body.length)); assert.equal(integrated.body.includes(Buffer.from('./files/inter-')), false);
console.log('http-css-transform: plain/gzip/br/304 PASS');
