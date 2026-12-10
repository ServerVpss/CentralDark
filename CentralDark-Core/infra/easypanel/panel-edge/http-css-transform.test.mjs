import assert from 'node:assert/strict';
import {brotliCompressSync, gzipSync} from 'node:zlib';
import {transformEasyPanelCssResponse} from './http-css-transform.mjs';
const css = Buffer.from('@font-face{src:url(/assets/inter-latin-wght-normal-Dx4kXJAl.woff2)}@font-face{src:url(/assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2)}@font-face{src:url(./files/inter-latin-wght-normal.woff2)}@font-face{src:url(./files/inter-latin-ext-wght-normal.woff2)}');
for (const [encoding, body] of [['', css], ['gzip', gzipSync(css)], ['br', brotliCompressSync(css)]]) { const result = transformEasyPanelCssResponse({statusCode: 200, contentType: 'text/css', contentEncoding: encoding, body, etag: 'stale'}); assert.equal(result.replacements, 2); assert.equal(result.contentLength, result.body.length); assert.equal(result.etag, undefined); }
const notModified = transformEasyPanelCssResponse({statusCode: 304, contentType: 'text/css', body: Buffer.alloc(0), etag: 'keep'}); assert.equal(notModified.etag, 'keep');
console.log('http-css-transform: plain/gzip/br/304 PASS');
