import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { deflateSync } from 'node:zlib'
import { createHash } from 'node:crypto'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.CENTRALDARK_PLAYWRIGHT_MODULE || 'playwright')
const url = process.env.CENTRALDARK_INSTALLER_DEV_URL || 'http://127.0.0.1:5175'
const assetPath = '/centraldark-local/ragnarok-cursor/cursors-runtime-sheet.png'
const local = process.env.APPDATA && join(process.env.APPDATA, 'CentralDark', 'assets', 'ragnarok-cursor', 'cursors-runtime-sheet.png')

// Synthetic 2200x50 PNG, padded with a valid ancillary chunk. CI needs no game assets.
function crc32(data) {
  let crc = 0xffffffff
  for (const v of data) {
    crc ^= v
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0)
  }
  return (crc ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const payload = Buffer.concat([Buffer.from(type), data])
  const header = Buffer.alloc(4), tail = Buffer.alloc(4)
  header.writeUInt32BE(data.length); tail.writeUInt32BE(crc32(payload))
  return Buffer.concat([header, payload, tail])
}
function fixture() {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(2200, 0); header.writeUInt32BE(50, 4)
  header[8] = 8; header[9] = 6
  const pixels = Buffer.alloc((2200 * 4 + 1) * 50)
  for (let i = 0; i < 44; i++) {
    const p = 1 + i * 50 * 4
    pixels[p] = i * 5; pixels[p + 3] = 255
  }
  const parts = [Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', header), chunk('IDAT', deflateSync(pixels))]
  const end = chunk('IEND', Buffer.alloc(0))
  const n = 15882 - Buffer.concat(parts).length - end.length - 12
  const pad = Buffer.alloc(n, 32); pad.write('fixture'); pad[7] = 0
  return Buffer.concat([...parts, chunk('tEXt', pad), end])
}
const real = Boolean(local && existsSync(local))
const bytes = real ? readFileSync(local) : fixture()
assert.equal(bytes.length, 15882)
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 880, height: 620 } })
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  if (real) {
    const asset = await page.request.get(url + assetPath)
    assert.equal(asset.status(), 200)
    assert.deepEqual(await asset.body(), bytes)
    console.log('LOCAL_ASSET_BYTE_MATCH=' + createHash('sha256').update(bytes).digest('hex'))
  } else {
    await page.route('**' + assetPath, route => route.fulfill({ contentType: 'image/png', body: bytes }))
    console.log('SYNTHETIC_FIXTURE=PASS')
  }
  await page.route('https://api.github.com/repos/**/releases?*', route => route.fulfill({
    json: [], headers: { 'access-control-allow-origin': '*' }
  }))
  await page.goto(url + '/?fake=install')
  const head = page.getByRole('heading', { name: 'CENTRALDARK-OS', exact: true })
  const button = page.getByRole('button', { name: /central de releases/i })
  const cursor = page.locator('.centraldark-game-cursor')
  const sprite = page.locator('.centraldark-ragnarok-cursor-frame')
  await head.waitFor()
  await cursor.waitFor({ state: 'attached' })
  const pose = () => cursor.getAttribute('data-pose')
  const frame = () => sprite.evaluate(n => getComputedStyle(n).backgroundPosition)
  await head.hover()
  assert.equal(await pose(), 'arrow')
  assert.equal(await cursor.evaluate(n => getComputedStyle(n).width), '50px')
  await button.hover()
  assert.equal(await pose(), 'hand')
  const changes = await sprite.evaluate(n => new Promise(resolve => {
    const start = performance.now(), f = () => getComputedStyle(n).backgroundPosition
    const seen = [{ t: 0, pos: f() }]
    const observer = new MutationObserver(() => {
      if (seen.at(-1).pos !== f()) seen.push({ t: Math.round(performance.now() - start), pos: f() })
    })
    observer.observe(n, { attributes: true, attributeFilter: ['style'] })
    setTimeout(() => { observer.disconnect(); resolve(seen) }, 1350)
  }))
  assert.ok(changes.some(c => c.pos === '-650px 0px'))
  assert.ok(changes.some(c => c.pos === '-700px 0px'))
  console.log('HAND_LOOP=' + JSON.stringify(changes))
  await page.mouse.down()
  assert.equal(await pose(), 'pressed')
  assert.equal(await frame(), '-700px 0px')
  await head.hover()
  await page.mouse.up()
  assert.equal(await pose(), 'arrow')
  await button.hover()
  assert.equal(await pose(), 'hand')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(250)
  assert.equal(await frame(), '-650px 0px')
  await head.hover()
  assert.equal(await frame(), '0px 0px')
  await page.keyboard.press('Tab')
  assert.equal(await cursor.evaluate(n => n.hidden), true)
  assert.deepEqual(errors, [])
  console.log('ARROW_HAND_PRESSED_EXIT_REDUCED_KEYBOARD=PASS')

  await page.route('**' + assetPath, route => route.fulfill({ status: 404, body: '' }))
  await page.reload()
  await head.waitFor()
  await page.waitForTimeout(400)
  assert.equal(await cursor.count(), 0)
  console.log('MISSING_ASSET_NATIVE_FALLBACK=PASS')
} finally {
  await browser.close()
}
