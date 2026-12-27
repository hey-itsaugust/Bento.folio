const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { createReadStream } = require('node:fs');
const { text } = require('node:stream/consumers');
const base = 'http://127.0.0.1:8000';

async function main() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({acceptDownloads:true});
    // The smoke test exercises local app logic independent of third-party CDNs.
    // It does not claim pixel-perfect visual coverage of Classic's remote assets.
    await page.route('https://cdn.tailwindcss.com/**', route => route.fulfill({contentType:'text/javascript', body:''}));
    await page.route('https://unpkg.com/lucide@latest', route => route.fulfill({contentType:'text/javascript', body:'window.lucide={createIcons(){}}'}));
    await page.route('https://fonts.googleapis.com/**', route => route.fulfill({contentType:'text/css', body:''}));
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const fixture = {
      theme:'theme-riso', layout:'bento', font:'font-syne', showAvailable:true,
      profile:{name:'Smoke Test Designer',role:'Builder',bio:'Local test',location:'Earth',email:'smoke@example.com',github:'sample',skills:['JS']},
      projects:[{id:"bad'id",title:'Project Smoke',description:'Test project',tags:['JS'],stars:2,url:'javascript:alert(1)'}]
    };

    // Classic startup, valid/malicious URL import, reload, mobile layout, and static Web export.
    await page.goto(base + '/');
    await page.locator('#portfolio-render h1').waitFor();
    await page.locator('[data-etab="tools"]').dispatchEvent('click');
    await page.locator('input[type=file][accept=".json"]').setInputFiles({
      name:'portfolio.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))
    });
    await page.waitForFunction(()=>document.querySelector('#portfolio-render h1')?.textContent==='Smoke Test Designer');
    assert.equal(await page.locator('#portfolio-render article a').first().getAttribute('href'),'#');
    await page.reload();
    await page.waitForFunction(()=>document.querySelector('#portfolio-render h1')?.textContent==='Smoke Test Designer');
    await page.locator('#btn-mobile').dispatchEvent('click');
    assert.match(await page.locator('#portfolio-render').getAttribute('class'), /preview-mobile/);
    await page.locator('[data-pmode="terminal"]').dispatchEvent('click');
    const classicDownload = page.waitForEvent('download');
    await page.locator('button[onclick="downloadStandaloneHTML()"]').dispatchEvent('click');
    assert.match(await text(createReadStream(await (await classicDownload).path())), /Smoke Test Designer/);

    // Actual editor switch; Studio imports a Classic draft and exports an HTML file.
    await page.locator('a[title="Switch to Studio V2"]').click();
    await page.waitForURL('**/v2/');
    await page.locator('#board article').first().waitFor();
    await page.locator('#export').click();
    await page.locator('#importDraft').click();
    await page.locator('#draft').setInputFiles({
      name:'portfolio.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))
    });
    await page.getByRole('button',{name:'Save changes'}).click();
    await page.waitForFunction(()=>document.querySelector('#board')?.textContent.includes('Smoke Test Designer'));
    await page.locator('#preview').click();
    assert.equal(await page.locator('#board a[href^="javascript:"]').count(),0);
    await page.locator('#mobile').click();
    assert.match(await page.locator('#board').getAttribute('class'), /phone/);
    await page.locator('#export').click();
    const studioDownload = page.waitForEvent('download');
    await page.locator('#save').click();
    const studioHTML=await text(createReadStream(await (await studioDownload).path()));
    assert.match(studioHTML,/Smoke Test Designer/);
    assert.doesNotMatch(studioHTML,/href="javascript:/i);
    assert.deepEqual(errors, [], 'No uncaught page errors');
    console.log('Classic and Studio import, preview, navigation and HTML export passed.');
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode=1; });
