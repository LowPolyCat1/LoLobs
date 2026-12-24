const { default: AxeBuilder } = require('@axe-core/playwright');
const { test, expect } = require('./overlay-fixture');
const { openState } = require('./stable-page');
const { STATES } = require('./overlay-states');

const VIEWPORTS = [
  { width: 1920, height: 1080 },
  { width: 1280, height: 800 },
  // The default size of a browser source in OBS.
  { width: 800, height: 600 },
  { width: 390, height: 844 },
  // A source that is much wider than it is tall.
  { width: 1920, height: 400 },
];

// Lists each visible part that leaves the card, and the card when it leaves the viewport.
function findOverflow() {
  const TOLERANCE = 1;
  // The emblem art has a transparent margin that is larger than its box.
  const LARGER_THAN_ITS_BOX = '#rank-icon';
  const isInside = (inner, outer) =>
    inner.left >= outer.left - TOLERANCE &&
    inner.right <= outer.right + TOLERANCE &&
    inner.top >= outer.top - TOLERANCE &&
    inner.bottom <= outer.bottom + TOLERANCE;

  const card = document.querySelector('.overlay-card');
  const cardBox = card.getBoundingClientRect();
  const viewport = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
  const parts = [...card.querySelectorAll('*')]
    .filter((part) => !part.matches(LARGER_THAN_ITS_BOX) && part.getClientRects().length > 0)
    .filter((part) => !isInside(part.getBoundingClientRect(), cardBox))
    .map((part) => part.id || part.className);
  return isInside(cardBox, viewport) ? parts : ['the card', ...parts];
}

// Text can be wider than its box without a change of the box. An ellipsis is a planned cut.
function findCutText() {
  return [...document.querySelectorAll('.overlay-card *')]
    .filter((part) => part.scrollWidth > part.clientWidth + 1 && part.clientWidth > 0)
    .filter((part) => getComputedStyle(part).textOverflow !== 'ellipsis')
    .filter((part) => !part.querySelector('#rank-icon'))
    .map((part) => part.id || part.className);
}

for (const state of STATES) {
  for (const viewport of VIEWPORTS) {
    test(`${state.name} fits a source of ${viewport.width}x${viewport.height}`, async ({
      page,
      backend,
    }) => {
      await page.setViewportSize(viewport);
      await openState(page, backend, state);

      expect(await page.evaluate(findOverflow)).toEqual([]);
      expect(await page.evaluate(findCutText)).toEqual([]);
    });
  }

  test(`${state.name} has enough contrast`, async ({ page, backend }) => {
    await openState(page, backend, state);

    const { violations } = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
    expect(violations.flatMap((one) => one.nodes.map((node) => node.html))).toEqual([]);
  });
}

test('a new value does not move the columns of the session card', async ({ page, backend }) => {
  const columns = () =>
    page
      .locator('.stat-group .text-group')
      .evaluateAll((groups) => groups.map((group) => group.getBoundingClientRect().x));
  const [empty, longest] = ['session-no-games', 'session-longest'].map((name) =>
    STATES.find((state) => state.name === name),
  );
  await openState(page, backend, empty);
  const before = await columns();

  await backend.send(longest.messages[0]);
  await expect(page.locator('#s-lp')).toHaveText('-1234 LP');

  expect(await columns()).toEqual(before);
});
