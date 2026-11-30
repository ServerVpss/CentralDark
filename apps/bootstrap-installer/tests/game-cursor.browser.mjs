import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.CENTRALDARK_PLAYWRIGHT_MODULE || 'playwright')
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 880, height: 620 }, reducedMotion: 'no-preference' })
const errors = []
page.on('pageerror', error => errors.push(error.message))
// Cursor regression is independent of GitHub availability and rate limits.
await page.route('https://api.github.com/repos/**/releases?*', route => route.fulfill({
  json: [], headers: { 'access-control-allow-origin': '*' }
}))
const state = () => page.locator('.centraldark-game-cursor').evaluate(node => ({
  hidden: node.hidden,
  pose: node.dataset.pose,
  pressed: node.dataset.pressed,
  active: node.parentElement.dataset.gameCursor,
  pointerEvents: getComputedStyle(node).pointerEvents,
  transform: node.style.transform
}))
try {
  await page.goto((process.env.CENTRALDARK_INSTALLER_DEV_URL || 'http://127.0.0.1:5175') + '/?fake=install')
  await page.getByRole('heading', { name: 'CENTRALDARK-OS', exact: true }).waitFor()
  await page.mouse.move(380, 90)
  let observed = await state()
  assert.equal(observed.pose, 'arrow')
  assert.equal(observed.hidden, false)
  assert.equal(observed.active, 'active')
  assert.equal(observed.pointerEvents, 'none')
  assert.equal(observed.transform, 'translate3d(377px, 87px, 0px)')
  assert.equal(await page.locator('.centraldark-launcher-hero').evaluate(node => getComputedStyle(node).cursor), 'none')
  console.log('ARROW_HOTSPOT=PASS')
  const catalog = page.getByRole('button', { name: /Central de releases/i })
  await catalog.hover()
  observed = await state()
  assert.equal(observed.pose, 'hand')
  assert.equal(observed.pressed, 'no')
  assert.equal(await page.locator('.centraldark-cursor-hand .centraldark-cursor-light').evaluate(node => getComputedStyle(node).animationName), 'centraldark-cursor-shine')
  console.log('HAND_ANIMATION=PASS')
  const orbit = await page.locator('.centraldark-cursor-orbit').evaluate(node => {
    const style = getComputedStyle(node)
    const rect = node.getBoundingClientRect()
    const rotor = node.querySelector('.centraldark-cursor-orbit-rotor')
    const rotorStyle = getComputedStyle(rotor)
    return {
      width: rect.width,
      height: rect.height,
      display: style.display,
      name: rotorStyle.animationName,
      duration: rotorStyle.animationDuration,
      timing: rotorStyle.animationTimingFunction,
      iterations: rotorStyle.animationIterationCount,
      origin: rotorStyle.transformOrigin
    }
  })
  assert.equal(orbit.width, 32)
  assert.equal(orbit.height, 32)
  assert.equal(orbit.name, 'centraldark-cursor-orbit-spin')
  assert.equal(orbit.duration, '1s')
  assert.equal(orbit.timing, 'linear')
  assert.equal(orbit.iterations, 'infinite')
  assert.equal(orbit.origin, '16px 16px')
  assert.equal(orbit.display, 'block')
  console.log('ORBIT_32PX_1000MS_LINEAR_INFINITE=PASS')
  await page.screenshot({path:'launcher-cursor-hand.png',animations:'allow'})
  await page.mouse.down()
  assert.equal((await state()).pressed, 'yes')
  await page.mouse.up()
  await page.getByRole('heading', { name: 'Central de releases', exact: true }).waitFor()
  // A new element beneath the stationary pointer may emit pointerover immediately.
  // The route must release the pressed pose, not force the pointer to stay hidden.
  await page.waitForFunction(() => document.querySelector('.centraldark-game-cursor').dataset.pressed !== 'yes')
  assert.notEqual((await state()).pressed, 'yes')
  await page.getByRole('button', { name: /Voltar/i }).click()
  await page.getByRole('heading', { name: 'CENTRALDARK-OS', exact: true }).waitFor()
  console.log('PRESSED_NATIVE_CLICK_ROUTE=PASS')
  await page.evaluate(() => {
    const input = document.createElement('input')
    input.id = 'cursor-test-input'
    input.style.cssText = 'position:absolute;top:7px;left:8px;z-index:10;width:120px;background:white;color:black;'
    document.querySelector('.centraldark-native-body').append(input)
  })
  await page.locator('#cursor-test-input').hover()
  assert.equal((await state()).hidden, true)
  assert.equal(await page.locator('#cursor-test-input').evaluate(node => getComputedStyle(node).cursor) === 'none', false)
  await page.locator('#cursor-test-input').fill('teste')
  await page.locator('#cursor-test-input').evaluate(node => node.remove())
  console.log('TEXT_INPUT_NATIVE=PASS')
  await page.mouse.move(380,90)
  assert.equal((await state()).hidden, false)
  await page.mouse.move(150,24)
  assert.equal((await state()).hidden, true)
  await page.mouse.move(380,90)
  await page.keyboard.press('Tab')
  assert.equal((await state()).hidden,true)
  await page.mouse.move(381,91)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.mouse.move(382,92)
  assert.equal((await state()).hidden,true)
  assert.equal((await state()).active,undefined)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.waitForFunction(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  await page.mouse.move(395,102)
  await page.waitForFunction(() => !document.querySelector('.centraldark-game-cursor').hidden)
  assert.equal((await state()).hidden,false)
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  assert.equal((await state()).hidden,true)
  console.log('LEAVE_KEYBOARD_REDUCED_MOTION_BLUR=PASS')
  assert.deepEqual(errors, [])
  console.log('CURSOR_BROWSER=PASS; PAGE_ERRORS=0')
} finally {
  await browser.close()
}
