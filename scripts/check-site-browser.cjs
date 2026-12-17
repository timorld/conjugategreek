const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.SITE_URL || 'http://127.0.0.1:8765';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
 const errors=[];
 const page=await browser.newPage({viewport:{width:1280,height:840}});
 page.setDefaultTimeout(4000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400) errors.push(r.url())});
 const check=async path=>{
   await page.waitForURL(origin+path);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://www.conjugategreek.com'+path);
   assert.equal(await page.title(),await page.locator('meta[property="og:title"]').getAttribute('content'));
 };
 // A returning visitor may have cached the pre-Learn script at the bare URL.
 await page.route('**/app.js', route=>route.abort());
 await page.goto(origin+'/');
 await page.click('.learn-link');
 await check('/learn/');
 assert.equal(await page.locator('.lesson').count(),5);
 await page.click('[data-page=search]');
 await check('/');
 await page.click('.irregular-verb-btn');
 await check('/verbs/meno/');
 await page.reload();
 await page.click('.more-forms');
 assert(await page.isVisible('#advancedForms'));
 await page.click('#backButton');
 await check('/');
 await page.click('[data-page=alphabetical]');
 await check('/verbs/');
 assert.equal(await page.locator('a.verb-card').count(),857);
 await page.fill('.filter input','αγαπώ');
 await page.click('.verb-card[href$="/agapo/"]');
 await check('/verbs/agapo/');
 await page.goBack();
 await check('/verbs/');
 assert.equal(await page.inputValue('.filter input'),'αγαπώ');
 await page.goForward();
 await check('/verbs/agapo/');
 await page.click('[data-page=essential]');
 await check('/essential-verbs/');
 assert.equal(await page.locator('a.essential-card').count(),100);
 await page.click('.essential-card');
 await check('/verbs/eimai/');
 await page.click('#backButton');
 await check('/essential-verbs/');
 await page.click('.practice-set');
 await check('/flashcards/');
 await page.click('#btnFlip');
 await page.click('#btnCorrect');
 await page.waitForFunction(()=>document.querySelector('#correctCount').textContent==='1');
 await page.click('[data-page=search]');
 await page.fill('#verbInput','agapo');
 await check('/verbs/agapo/');
 await page.fill('#verbInput','');
 await check('/');
 await page.fill('#verbInput','to love');
 await page.press('#verbInput','Enter');
 await check('/verbs/agapo/');
 await page.goto(origin+'/verbs/prepei/');
 assert.equal(await page.inputValue('#verbInput'),'πρέπει');
 await page.goto(origin+'/verbs/gerno-age/');
 assert.equal(await page.inputValue('#verbInput'),'γερνώ');
 await page.goto(origin+'/verbs/gerno-lean/');
 assert.equal(await page.inputValue('#verbInput'),'γέρνω');
 await page.setViewportSize({width:390,height:844});
 for(const [section,path] of [['essential','/essential-verbs/'],['alphabetical','/verbs/'],['flashcards','/flashcards/'],['search','/']]){
   await page.goto(origin+path);
   await check(path);
   assert(await page.isVisible('#page-'+section));
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
 }
 await page.click('.irregular-verb-btn');
 await check('/verbs/meno/');
 await page.click('.common-link');
 await check('/');
 await page.click('#shuffle');
 assert.match(page.url(),/\/verbs\/[a-z-]+\/$/);
 await page.click('#railToggle');
 await page.click('[data-page=alphabetical]');
 await check('/verbs/');
 await page.click('#railToggle');
 await page.click('.learn-link');
 await check('/learn/');
 const lessons=await page.locator('.lesson').evaluateAll(as=>as.map(a=>a.href));
 assert.equal(lessons.length,5);
 for(const url of lessons){
   await page.goto(url);
   await check(new URL(url).pathname);
   await page.click('.exercise summary');
   assert(await page.isVisible('.exercise [lang]'));
   await page.click('.references summary');
   assert(await page.locator('.references a').count()>=2);
   for(const width of [320,390,768,1280]){
     await page.setViewportSize({width,height:844});
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   }
 }
 await page.click('.reading a[lang=el]');
 await check('/verbs/grafo/');
 const plain=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
 await plain.goto(origin+'/verbs/');
 assert.equal(await plain.locator('#alphabetical-list a').count(),857);
 await plain.click('a[href="../verbs/agapo/"]',{timeout:3000});
 assert(await plain.isVisible('#result h1'));
 assert.equal(await plain.locator('#result table').count(),15);
 assert(!(await plain.isVisible('#loadingIndicator')));
 assert.deepEqual(errors,[]);
 console.log('Browser checks passed');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
