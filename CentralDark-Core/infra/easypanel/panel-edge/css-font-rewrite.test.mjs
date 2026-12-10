import assert from 'node:assert/strict';
import {rewriteEasyPanelFontReferences} from './css-font-rewrite.mjs';
const source = '@font-face{src:url(/assets/inter-latin-wght-normal-Dx4kXJAl.woff2)}@font-face{src:url(/assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2)}@font-face{src:url(./files/inter-latin-wght-normal.woff2)}@font-face{src:url(./files/inter-latin-ext-wght-normal.woff2)}';
const result = rewriteEasyPanelFontReferences(source);
assert.equal(result.replacements, 2);
assert.deepEqual(result.unresolved, []);
assert.equal(result.body.includes('./files/inter-'), false);
console.log('css-font-rewrite: PASS');
