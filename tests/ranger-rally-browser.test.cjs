'use strict';
// Exercise the shared command in the real shell with controlled campaign state.
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path'),
  http = require('node:http');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  const relative = new URL(req.url, 'http://localhost').pathname;
  const file = path.resolve(root, '.' + (relative === '/' ? '/index.html' : relative));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader(
    'Content-Type',
    {
      '.html': 'text/html',
      '.js': 'application/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.png': 'image/png',
      '.webp': 'image/webp',
    }[path.extname(file)] || 'application/octet-stream',
  );
  fs.createReadStream(file).pipe(res);
});
(async () => {
  let browser;
  try {
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_EXECUTABLE,
      args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
    });
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    page.setDefaultTimeout(6500);
    page.on('pageerror', (e) => {console.error(e.message); errors.push(e.message);});
    await page.addInitScript(() => localStorage.setItem('azeroth-input-v1',
      JSON.stringify({hudRevision:1,hudStyle:'classic'})));
    await page.goto('http://127.0.0.1:' + server.address().port + '/phone-game.html');
    await page.waitForFunction(() => window.Prototype?.game);
    await page.locator('#language-welcome [data-language=en]').click();
    await page.locator('#title-new').click();
    await page
      .getByRole('button', { name: /ranger/i })
      .first()
      .click();
    await page.locator('#modal-actions button.menu-primary').click();
    await page.waitForFunction(
      () => Prototype.started && !Prototype.sceneLoading && document.getElementById('modal').hidden,
    );
    await page.evaluate(() => {
      const g = Prototype.game;
      g.enter('vale');
      Object.assign(g.hero,{x:925,y:1400,order:null,gold:5000});
      Object.assign(g.s.rescued,{thorn:true,crypt:true});
      g.gear('crypt','armor');
      g.claimGearLesson('thorn','rain');
      g.s.party = [g.unit('soldier',940,1400)];
      window.testFoe=g.zone().enemies[6];
      g.zone().enemies=[];
      g.s.mercyTime=0;
      Prototype.updateHUD();
    });
    const button=page.locator('#recall-button');
    const recalling=()=>page.evaluate(()=>!!Prototype.game.s.recallActive);
    await button.tap();
    assert.ok(await recalling());
    await button.tap();
    assert.ok(!await recalling());
    await page.evaluate(()=>{
      Prototype.input.select('hudStyle','adaptive');
      document.body.dataset.hudStyle='adaptive';
      Prototype.game.s.discovered['npe:v1:combatIntro']=true;
      const g=Prototype.game;
      g.hero.gold=5000;
      g.s.rescued.mire=true;
      g.learn(3,'mire');
      Prototype.updateHUD();
    });
    assert.doesNotMatch(await button.innerText(),/Rally/i);
    await page.evaluate(()=>{
      Prototype.game.learn(4,'mire');
      Prototype.updateHUD();
    });
    assert.match(await button.innerText(),/Rally/i);
    assert.ok(await page.locator('#skill-4').isHidden());
    await page.evaluate(()=>{
      const g=Prototype.game;
      g.s.rescued.ridge=true;
      g.learn(6,'ridge');
      Prototype.updateHUD();
    });
    assert.ok(await page.locator('#skill-4').isVisible());
    assert.ok(await page.locator('#charged-skill-6').isHidden());
    await page.evaluate(()=>{
      Prototype.game.learn(14,'ridge');
      Prototype.updateHUD();
    });
    assert.ok(await page.locator('#charged-skill-6').isVisible());
    assert.ok(await page.locator('#skill-6').isHidden());
    assert.ok(await page.locator('#charged-skill-7').isHidden());
    await page.evaluate(()=>{
      const g=Prototype.game;
      g.s.rescued.warlord=true;
      g.learn(7,'warlord');
      g.hero.gold=5000;
      Object.assign(g.s.rescued,{thorn:true,citadel:true});
      for(const {id,teacher} of Prototype.game.constructor.rules.rangerTraining.lessons)
        if(!g.skillLevel(id)) g.learn(id,teacher);
      Prototype.updateHUD();
    });
    for(const form of ['normal','charged'])
      assert.equal(await page.locator('#skills [data-skill-form='+form+']:visible').count(),6);
    for (const [normal,charged] of [[4,6],[6,7]]) {
      const a=await page.locator('#skill-'+normal).boundingBox();
      const b=await page.locator('#charged-skill-'+charged).boundingBox();
      assert.equal(a.x,b.x);
    }
    assert.ok(await page.locator('#charged-skill-4').isHidden());
    assert.match(await button.innerText(),/Rally/i);
    await button.tap();
    await page.waitForFunction(()=>Prototype.game.hero.chargedCd[3]>0);
    assert.ok(!await recalling());
    assert.match(await button.innerText(),/\d+s/);
    await button.tap();
    assert.ok(!await recalling());
    // Only one engaged enemy. The hold, not the proximity check, must launch Rain.
    await page.evaluate(()=>{
      const g=Prototype.game, e=window.testFoe;
      Object.assign(e,{x:g.hero.x+110,y:g.hero.y,aggro:true,introHeroProvoked:true,
        hp:5000,maxHp:10000,hpTarget:5000});
      g.zone().enemies=[e];
    });
    const box=await button.boundingBox();
    const touch=await page.context().newCDPSession(page);
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[
      {x:box.x+box.width/2,y:box.y+box.height/2}]});
    await page.waitForFunction(()=>Prototype.game.s.recallActive);
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert.ok(await recalling());
    assert.ok(await page.evaluate(()=>Prototype.game.hero.chargedCd[4]>0));
    await page.evaluate(()=> { Prototype.game.zone().enemies=[]; });
    await button.tap();
    assert.ok(!await recalling());
    await page.keyboard.down('q');
    await page.waitForFunction(()=>Prototype.game.s.recallActive);
    await page.keyboard.up('q');
    assert.ok(await recalling());
    await page.keyboard.press('q');
    assert.ok(!await recalling());
    await page.evaluate(()=> {
      Prototype.platform.select('desktop');
      Prototype.game.hero.chargedCd[3]=0;
      Prototype.updateHUD();
    });
    await button.click();
    await page.waitForFunction(()=>Prototype.game.hero.chargedCd[3]>0);
    await button.hover();
    await page.mouse.down();
    await page.waitForFunction(()=>Prototype.game.s.recallActive);
    await page.mouse.up();
    assert.ok(await recalling());
    await button.click();
    assert.ok(!await recalling());
    await page.keyboard.press('u');
    await page.waitForFunction(()=>Prototype.game.hero.cd[3]>0);
    await page.evaluate(()=> {
      Prototype.game.hero.class='mage';
      Prototype.game.hero.skills.fill(1);
      Prototype.updateHUD();
    });
    assert.equal(await page.locator('#skills [data-skill-form]:visible').count(),16);
    await button.click();
    assert.ok(await recalling());
    assert.deepEqual(errors, []);
    console.log('PASS Ranger Rally and Recall');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
