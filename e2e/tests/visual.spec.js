const { test, expect } = require('./overlay-fixture');
const { openState } = require('./stable-page');
const { STATES } = require('./overlay-states');

// A stream shows the overlay over a game, so the shots use a dark ground.
const GROUND = 'html { background: #16181d; }';

for (const state of STATES) {
  test(`${state.name} looks as before`, async ({ page, backend }) => {
    await page.setViewportSize({ width: 960, height: 540 });
    await openState(page, backend, state);
    await page.addStyleTag({ content: GROUND });

    await expect(page.locator('.overlay-card')).toHaveScreenshot(`${state.name}.png`);
  });
}

test('the card without a connection looks as before', async ({ page, backend }) => {
  await page.setViewportSize({ width: 960, height: 540 });
  await openState(page, backend, STATES[0]);
  await page.addStyleTag({ content: GROUND });

  const connection = await backend.waitForConnections(1);
  await connection.close();
  await expect(page.locator('body')).toHaveClass(/\bstale\b/);

  await expect(page.locator('.overlay-card')).toHaveScreenshot('rank-stale.png');
});
