'use strict';
// Boot the real title and creator. Canvas is deliberate for this input test.
exports.start = async (page, url, language = 'en') => {
  await page.addInitScript((language) => {
    localStorage.setItem('azeroth-display-language-v1', language);
    localStorage.setItem('azeroth-pixi-settings-baseline-v1', 'applied');
    localStorage.setItem('azeroth-renderer-webgl-primary-v1', 'applied');
    localStorage.setItem('azeroth-renderer-choice-v1', 'canvas2d');
  }, language);
  await page.goto(url + '/phone-game.html');
  await page.waitForFunction(() => window.Prototype && document.querySelector('#startup-update')?.hidden);
  await page.locator('#title-new').tap();
  await page.getByRole('button', { name: /Palad/i }).first().tap();
  await page.locator('#modal[data-view="class-select"] button.menu-primary').tap();
  await page.locator('#modal[data-view="new-adventure"] button.menu-primary').tap();
  await page.waitForFunction(() => window.Prototype?.started && document.querySelector('#title-screen')?.hidden &&
    document.querySelector('#scene-loading')?.hidden !== false, null, {timeout: 90000});
};
