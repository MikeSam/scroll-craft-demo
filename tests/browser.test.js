// Runs against the production build in the installed Chrome.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const WITH_GPU = process.platform === 'darwin' ? ['--use-angle=metal'] : [];
const WITHOUT_WEBGL = ['--disable-gpu', '--disable-3d-apis'];
const CAR_AREA = { x: 720, y: 150, width: 540, height: 420 };
const CAR = { x: 1000, y: 300 };

let server;
before(async () => {
  server = await preview({ preview: { port: 4517, strictPort: true } });
});
after(() => server.close());

/** The start lights have gone out, and the page can be scrolled. */
const pageIsOpen = (page, timeout) =>
  page.waitForFunction(() => !document.documentElement.classList.contains('is-loading'), null, { timeout });

/** Opens the page, waits for the start lights, runs the test, and fails on any page error or broken request. */
async function withPage({ args = WITH_GPU, isStalled = false, ...context }, run) {
  const browser = await chromium.launch({ channel: 'chrome', args });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, ...context });
    const problems = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('response', (response) => {
      if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
    });
    if (isStalled) await page.route('**/*.glb', () => {}); // the model never arrives
    await page.goto(server.resolvedUrls.local[0], { waitUntil: isStalled ? 'load' : 'networkidle' });
    if (!isStalled) await pageIsOpen(page, 8000); // sooner than the loader's own limit
    await run(page);
    assert.deepEqual(problems, []);
  } finally {
    await browser.close();
  }
}

const rest = (page, milliseconds = 1200) => page.waitForTimeout(milliseconds);
const scrollPosition = (page) => page.evaluate(() => scrollY);

/** The 3D car loads after the page. Once it has, the halves show a picture of it. */
const carIsReady = (page) =>
  page.waitForFunction(() => document.querySelector('.half').src.startsWith('blob:'), null, { timeout: 10_000 });

async function scrollToEnd(page) {
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await rest(page, 1500);
}

async function pictureOfCar(page) {
  const image = await page.screenshot({ clip: CAR_AREA });
  return image.toString('base64');
}

async function drag(page, dx, dy) {
  await page.mouse.move(CAR.x, CAR.y);
  await page.mouse.down();
  await page.mouse.move(CAR.x + dx, CAR.y + dy, { steps: 8 });
  await page.mouse.up();
  await rest(page);
}

/** Scrolls to a point in the last act, measured in screens from its start. */
async function scrollToFinale(page, screens) {
  await page.evaluate((amount) => {
    scrollTo(0, document.querySelector('#machine').offsetTop + amount * innerHeight);
  }, screens);
  await rest(page, 1500);
}

/** How far two screenshots are apart, in colour steps from 0 to 255. */
async function difference(page, before, after) {
  const images = [before, after].map((image) => `data:image/png;base64,${image.toString('base64')}`);
  return page.evaluate(async (sources) => {
    const [first, second] = await Promise.all(
      sources.map(async (source) => {
        const bitmap = await createImageBitmap(await (await fetch(source)).blob());
        const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
        context.drawImage(bitmap, 0, 0);
        return context.getImageData(0, 0, bitmap.width, bitmap.height).data;
      }),
    );
    const steps = first.map((value, index) => Math.abs(value - second[index]));
    return {
      largest: steps.reduce((a, b) => Math.max(a, b)),
      average: steps.reduce((a, b) => a + b, 0) / steps.length,
    };
  }, images);
}

test('the welded car turns into the 3D car without a jump', () =>
  withPage({}, async (page) => {
    const clip = { x: 440, y: 0, width: 400, height: 800 };
    await carIsReady(page);

    // Browsers scroll before scripts run. Freeze the scripts, scroll on, and the car has to stay where it is.
    await scrollToFinale(page, 1.1);
    const before = await page.screenshot({ clip });
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      scrollBy(0, innerHeight * 0.2);
    });
    await rest(page, 200);
    const { largest } = await difference(page, before, await page.screenshot({ clip }));
    assert.ok(largest <= 2, `the car moved: up to ${largest} colour steps`);
  }));

test('the dissolve cannot be seen: the welded picture and the 3D car are the same', () =>
  withPage({}, async (page) => {
    const bodywork = { x: 600, y: 60, width: 80, height: 660 };
    await carIsReady(page);
    await scrollToFinale(page, 1.3); // the caption has gone, the dissolve has not begun
    const welded = await page.screenshot({ clip: bodywork });
    await scrollToFinale(page, 1.55); // the dissolve is well under way
    const { average } = await difference(page, welded, await page.screenshot({ clip: bodywork }));
    assert.ok(average < 1.5, `the car changed by ${average} colour steps on average`);
  }));

test('the close holds perfectly still, and every way of turning the car works', () =>
  withPage({}, async (page) => {
    await scrollToEnd(page);
    const pictures = [await pictureOfCar(page)];
    await rest(page, 400);
    assert.equal(await pictureOfCar(page), pictures[0], 'the closing shot must not move by itself');

    const turns = {
      'sideways drag': () => drag(page, -140, 0),
      'vertical drag': () => drag(page, 0, 120),
      'arrow key': () => page.locator('canvas').press('ArrowRight'),
      button: () => page.click('[data-action="spin"]'),
    };
    for (const [name, turn] of Object.entries(turns)) {
      await turn();
      await rest(page, 300);
      const picture = await pictureOfCar(page);
      assert.notEqual(picture, pictures.at(-1), `${name} did nothing`);
      pictures.push(picture);
    }
  }));

test('pinching zooms the car and nothing else; scrolling away resets it', () =>
  withPage({}, async (page) => {
    await scrollToEnd(page);
    const authored = await pictureOfCar(page);
    const end = await scrollPosition(page);

    await page.mouse.move(CAR.x, CAR.y);
    await page.keyboard.down('Control');
    for (let notch = 0; notch < 12; notch++) await page.mouse.wheel(0, -30);
    await page.keyboard.up('Control');
    await rest(page);
    assert.ok(await page.isDisabled('[data-action="zoom-in"]'), 'zoom stops at its limit');
    assert.equal(await scrollPosition(page), end);
    assert.equal(await page.evaluate(() => visualViewport.scale), 1);

    await page.mouse.wheel(0, -1600);
    await rest(page, 2500);
    assert.ok((await scrollPosition(page)) < end, 'a plain wheel still scrolls the page');
    assert.ok(await page.isDisabled('[data-action="zoom-out"]'), 'the zoom is back where it began');
    await scrollToEnd(page);
    assert.equal(await pictureOfCar(page), authored);
  }));

test('the keyboard reaches every control from the top of the page, and each one is visible', () =>
  withPage({}, async (page) => {
    const reached = [];
    for (let press = 0; press < 7; press++) {
      await page.keyboard.press('Tab');
      await rest(page, 700);
      const control = await page.evaluate(() => {
        let opacity = 1;
        for (let node = document.activeElement; node; node = node.parentElement) {
          opacity *= Number(getComputedStyle(node).opacity);
        }
        return { name: document.activeElement.dataset.action ?? document.activeElement.tagName, opacity };
      });
      if (control.name !== 'BODY') reached.push(control);
    }
    for (const { name, opacity } of reached) assert.ok(opacity > 0.9, `${name} has focus but cannot be seen`);
    const names = new Set(reached.map(({ name }) => name));
    assert.ok(names.isSupersetOf(new Set(['CANVAS', 'spin', 'zoom-in', 'A'])), [...names].join());
  }));

test('the page waits for the car, but not forever', () =>
  withPage({ isStalled: true }, async (page) => {
    const tryToScroll = async () => {
      await page.mouse.wheel(0, 600);
      await page.keyboard.press('Tab');
      await rest(page, 500);
      return scrollPosition(page);
    };
    await page.mouse.move(CAR.x, CAR.y);
    assert.equal(await tryToScroll(), 0, 'locked while the lights are on');
    for (const count of [5, 0, 5]) {
      await page.waitForFunction((n) => document.querySelectorAll('.is-lit').length === n, count, { timeout: 3000 });
    }
    await pageIsOpen(page, 15_000);
    assert.ok((await tryToScroll()) > 0, 'open once the wait is too long');
  }));

test('scrolling back unwrites the signature', () =>
  withPage({}, async (page) => {
    const inkAt = async (progress) => {
      await page.evaluate((amount) => {
        const act = document.querySelector('#leclerc');
        scrollTo(0, act.offsetTop + amount * (act.offsetHeight - innerHeight));
      }, progress);
      await rest(page, 900);
      return page.evaluate(() => document.querySelector('.sign').shadowRoot.getAnimations()[0].currentTime);
    };
    const start = await inkAt(0.7);
    assert.ok((await inkAt(0.9)) > start);
    assert.ok(Math.abs((await inkAt(0.7)) - start) < 60);
  }));

test('without WebGL a still takes over and the dead controls are gone', () =>
  withPage({ args: WITHOUT_WEBGL }, async (page) => {
    await scrollToEnd(page);
    assert.equal(await page.locator('.machine__poster').evaluate((image) => getComputedStyle(image).opacity), '1');
    assert.ok(await page.locator('canvas').isHidden());
    assert.ok(await page.locator('[data-action="spin"]').isHidden());
  }));

test('reduced motion shows the finished car, and it can still be turned', () =>
  withPage({ reducedMotion: 'reduce' }, async (page) => {
    await scrollToEnd(page);
    const photo = page.locator('#machine .half').first();
    assert.equal(await photo.evaluate((image) => getComputedStyle(image).opacity), '0', 'it must not cover the car');
    const before = await pictureOfCar(page);
    await page.click('[data-action="spin"]');
    await rest(page, 300);
    assert.notEqual(await pictureOfCar(page), before);
  }));

test('touch: pinch zooms, a sideways swipe turns, a vertical swipe scrolls', () =>
  withPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, async (page) => {
    await scrollToEnd(page);
    const end = await scrollPosition(page);
    const session = await page.context().newCDPSession(page);

    /** `path(t)` returns the fingers' positions for t from 0 to 1. */
    const swipe = async (path, frames = 12) => {
      for (let frame = 0; frame < frames; frame++) {
        const touchPoints = path(frame / (frames - 1)).map(([x, y], id) => ({ x, y, id }));
        await session.send('Input.dispatchTouchEvent', { type: frame ? 'touchMove' : 'touchStart', touchPoints });
        await rest(page, 16);
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await rest(page, 900);
    };
    const picture = async () =>
      (await page.screenshot({ clip: { x: 0, y: 60, width: 390, height: 280 } })).toString('base64');

    await swipe((t) => [[180 - 70 * t, 260], [210 + 70 * t, 260]]); // prettier-ignore
    assert.ok(await page.isEnabled('[data-action="zoom-out"]'));
    assert.equal(await page.evaluate(() => visualViewport.scale), 1, 'the page itself must not zoom');

    const before = await picture();
    await swipe((t) => [[300 - 180 * t, 240]]);
    assert.notEqual(await picture(), before);
    assert.equal(await scrollPosition(page), end);

    await swipe((t) => [[200, 200 + 400 * t]]);
    assert.ok((await scrollPosition(page)) < end - 100);
  }));
