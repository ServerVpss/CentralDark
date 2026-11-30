import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.CENTRALDARK_PLAYWRIGHT_MODULE || 'playwright')
const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL/AAAAAElFTkSuQmCC', 'base64')

async function openPage(assetStatus = 200) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage({ viewport: { width: 880, height: 620 } })
  page.setDefaultTimeout(7000)
  await page.route('**/centraldark-local/ragnarok-cursor/cursors-runtime-sheet.png', route =>
    assetStatus === 200
      ? route.fulfill({ status: 200, contentType: 'image/png', body: pixel })
      : route.fulfill({ status: assetStatus, body: '' }))
  await page.route('https://api.github.com/repos/**/releases?*', route =>
    route.fulfill({ json: [], headers: { 'access-control-allow-origin': '*' } }))
  await page.goto((process.env.CENTRALDARK_INSTALLER_DEV_URL || 'http://127.0.0.1:5175') + '/?fake=install')
  return { browser, page }
}

{
  const { browser, page } = await openPage()
  try {
    await page.locator('.centraldark-ragnarok-cursor-frame').waitFor()
    await page.mouse.move(410, 170)
    await page.waitForFunction(() => document.querySelector('.centraldark-native-body')?.dataset.gameCursor === 'ragnarok')
    const state = await page.locator('.centraldark-game-cursor').evaluate(node => {
      const frame = node.querySelector('.centraldark-ragnarok-cursor-frame')
      const ns = getComputedStyle(node)
      const fs = getComputedStyle(frame)
      return {
        hidden: node.hidden,
        width: ns.width,
        height: ns.height,
        transform: node.style.transform,
        frameWidth: fs.width,
        frameHeight: fs.height,
        size: fs.backgroundSize,
        image: fs.backgroundImage
      }
    })
    assert.equal(state.hidden, false)
    assert.equal(state.width, '50px')
    assert.equal(state.height, '50px')
    assert.equal(state.frameWidth, '50px')
    assert.equal(state.frameHeight, '50px')
    assert.equal(state.size, '2200px 50px')
    assert.ok(state.transform.includes('410px') && state.transform.includes('170px'))
    assert.match(state.image, /^url\("blob:/)

    const positions = await page.locator('.centraldark-ragnarok-cursor-frame').evaluate(node => new Promise(resolve => {
      const seen = new Set([getComputedStyle(node).backgroundPosition])
      const observer = new MutationObserver(() => seen.add(getComputedStyle(node).backgroundPosition))
      observer.observe(node, { attributes: true, attributeFilter: ['style'] })
      setTimeout(() => { observer.disconnect(); resolve([...seen]) }, 1250)
    }))
    for (const wanted of ['-50px 0px', '-100px 0px', '-150px 0px', '-200px 0px', '-250px 0px', '0px 0px']) {
      assert.ok(positions.includes(wanted), 'missing ' + wanted)
    }
    console.log('EXACT_RAGNAROK_CURSOR_RENDERER=PASS')
  } finally {
    await browser.close()
  }
}

{
  const { browser, page } = await openPage(404)
  try {
    await page.waitForTimeout(300)
    assert.equal(await page.locator('.centraldark-game-cursor').count(), 0)
    assert.notEqual(await page.locator('.centraldark-native-body').getAttribute('data-game-cursor'), 'ragnarok')
    console.log('MISSING_PROPRIETARY_ASSET_NATIVE_FALLBACK=PASS')
  } finally {
    await browser.close()
  }
}
