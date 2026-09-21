const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {batch}=require('./verb-batch-2.cjs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/',{waitUntil:'networkidle'});
  assert.equal(await page.evaluate(()=>Object.keys(verbs).length),839);
  async function search(query,expected){
   await page.locator('#verbInput').fill(query);
   await page.locator('#verbInput').press('Enter');
   assert.equal(await page.locator('.verb-header h2').textContent(),expected,query);
  }
  for(const row of batch.verbs){
   await search(row.word,row.word);
   assert.equal(await page.locator('#result table').count(),14,row.word);
   assert.equal(await page.locator('.meaning').textContent(),row.meaning,row.word);
   const text=await page.locator('#result').textContent();
   assert(!text.includes('undefined')&&!text.includes('[object Object]'),row.word);
   await page.locator('.toggle-tenses-btn').click();
   assert(await page.locator('.additional-tenses').isVisible(),row.word);
   for(const alias of row.aliases)await search(alias,row.word);
  }
  for(const [query,expected]of [
   ['ξαφνιάστηκα','ξαφνιάζομαι'],['ξαφνιαστηκα','ξαφνιάζομαι'],
   ['θα ξαφνιαστώ','ξαφνιάζομαι'],['ενδιαφέρθηκα','ενδιαφέρομαι'],
   ['δυσκολεύτηκα','δυσκολεύομαι'],['βελτιώθηκα','βελτιώνομαι'],
   ['smile','χαμογελάω'],['download','κατεβάζω']
  ])await search(query,expected);
  const indexing=await page.evaluate(()=>({
   polluted:Object.keys(conjugatedFormsMap).filter(k=>k.startsWith('https:')||k==='cc by-sa 4.0'||k==='2026-09-21-2'||k==='—'),
   listed:verbList.length
  }));
  assert.deepEqual(indexing.polluted,[]);assert.equal(indexing.listed,839);
  // Check navigation data directly through the actual UI renderers.
  await page.locator('[data-page="alphabetical"]').click();
  assert((await page.locator('#alphabetical-list').textContent()).includes('ξαφνιάζομαι'));
  await page.locator('[data-page="search"]').click();
  await search('ξαφνιάζομαι','ξαφνιάζομαι');
  await page.locator('.verb-sources summary').click();
  assert(await page.locator('.verb-sources a[href^="https://el.wiktionary.org/"]').count());
  await page.screenshot({path:'reports/verb-batch-2-desktop.png',fullPage:true,animations:'disabled'});
  await page.setViewportSize({width:390,height:844});
  await page.reload({waitUntil:'networkidle'});
  await search('ξαφνιάζομαι','ξαφνιάζομαι');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Mobile overflow');
  await page.screenshot({path:'reports/verb-batch-2-mobile.png',fullPage:true,animations:'disabled'});
  await search('αγαπώ','αγαπώ / αγαπάω');
  await search('ανησυχώ','ανησυχώ');
  assert.deepEqual(errors,[]);
  console.log('PASS: all 203 new entries and aliases, tense toggles, representative inflected/accentless/English searches, alphabetical listing, source links, metadata exclusion, mobile layout and existing-entry regressions. No browser JavaScript errors.');
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

