const fs = require('fs');
const { pageUrl } = require('./overlay-fixture');

const FONT_FILE = require.resolve(
  '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
);

// The size of the real emblem art: a small emblem in the center of a transparent picture.
const EMBLEM = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
  <polygon points="640,221 772,342 640,463 507,342" fill="#c8aa6e"/></svg>`;
const CHAMPION = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128">
  <rect width="128" height="128" fill="#3b5b7a"/><circle cx="64" cy="64" r="36" fill="#d8c9a4"/></svg>`;

function pictureFor(url) {
  return url.includes('ranked-emblem') ? EMBLEM : CHAMPION;
}

// Each machine has other fonts, so a test that measures or compares text loads its own font.
async function useStableFont(page) {
  const font = fs.readFileSync(FONT_FILE).toString('base64');
  await page.addStyleTag({
    content: `
      @font-face { font-family: Stable; font-weight: 100 900; src: url(data:font/woff2;base64,${font}); }
      * { font-family: Stable !important; }`,
  });
  await page.evaluate(() => document.fonts.load('16px Stable'));
}

async function waitForPictures(page) {
  await page.waitForFunction(() =>
    [...document.images].every((image) => image.complete || !image.getAttribute('src')),
  );
}

async function openState(page, backend, state) {
  await page.route('https://raw.communitydragon.org/**', (route) =>
    route.fulfill({ contentType: 'image/svg+xml', body: pictureFor(route.request().url()) }),
  );
  await page.goto(pageUrl(state.html));
  await useStableFont(page);
  await backend.waitForConnections(1);
  for (const message of state.messages) await backend.send(message);
  await page.locator('.overlay-card.visible').waitFor();
  await page.evaluate(() => Promise.all(document.getAnimations().map((one) => one.finished)));
  await waitForPictures(page);
}

module.exports = { openState };
