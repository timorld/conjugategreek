const fs=require('fs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/',{waitUntil:'networkidle'});
 await page.waitForFunction(()=>typeof verbList!=='undefined'&&verbList.length===Object.keys(verbs).length);
 const batch=JSON.parse(fs.readFileSync('reports/verb-batch-1.json','utf8')).verbs;
 async function search(query,expected){
   await page.locator('#verbInput').fill(query);
   await page.locator('#verbInput').press('Enter');
   assert.equal(await page.locator('.verb-header h2').textContent(),expected,query);
 }
 for(const row of batch){
   await search(row.word,row.word);
   assert.equal(await page.locator('#result table').count(),14,row.word+' tense/form table count');
   const text=await page.locator('#result').textContent();
   assert(!text.includes('undefined')&&!text.includes('[object Object]'),row.word);
   await page.locator('.toggle-tenses-btn').click();
   assert(await page.locator('.additional-tenses').isVisible(),row.word);
   const past=row.past.find(f=>f!=='—');
   if(past)await search(past,row.word);
   for(const alias of row.aliases||[])await search(alias,row.word);
 }
 for(const [q,w] of [['worry','ανησυχώ'],['trust','εμπιστεύομαι'],['describe','περιγράφω'],['push','σπρώχνω'],['υπεθεσα','υποθέτω'],['συμμετείχαμε','συμμετέχω']])await search(q,w);
 await search('αξίζω','αξίζω');
 assert((await page.locator('.verb-note').textContent()).includes('No separate aorist'));
 const absence=await page.evaluate(()=>({
   aorist:Object.values(verbs['αξίζω']['Αόριστος (Simple Past)']),
   perfect:Object.values(verbs['αξίζω']['Παρακείμενος (Present Perfect)']),
   first:verbs['συμβαίνει']['Παρακείμενος (Present Perfect)']['εγώ'],
   third:verbs['συμβαίνει']['Παρακείμενος (Present Perfect)']['αυτός/ή/ό'],
   dash:conjugatedFormsMap['—'],
   polluted:Object.keys(conjugatedFormsMap).filter(k=>k.startsWith('https:')||k==='cc by-sa 4.0')
 }));
 assert(absence.aorist.every(x=>x==='—')&&absence.perfect.every(x=>x==='—'));
 assert.equal(absence.first,'—');assert.equal(absence.third,'έχει συμβεί');
 assert.equal(absence.dash,undefined);assert.deepEqual(absence.polluted,[]);
 await search('συμβαίνω','συμβαίνει');
 await page.locator('.verb-sources summary').click();
 assert.equal(await page.locator('.verb-sources a').count(),4);
 await page.setViewportSize({width:390,height:844});
 await page.reload({waitUntil:'networkidle'});
 await search('συμβαίνω','συμβαίνει');
 await page.locator('.verb-sources summary').click();
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Mobile horizontal overflow');
 await page.screenshot({path:'reports/verb-batch-1-mobile.png',fullPage:true,animations:'disabled'});
 await page.setViewportSize({width:1280,height:900});
 await search('ανησυχώ','ανησυχώ');
 await page.screenshot({path:'reports/verb-batch-1-desktop.png',fullPage:true,animations:'disabled'});
 await search('αγαπώ','αγαπώ / αγαπάω');
 assert.equal(errors.length,0,errors.join('\n'));
 console.log('PASS: 20 verbs render; past forms and aliases resolve; English/accentless search works; 15 sections display in 14 tables; defective forms and metadata indexing checked; desktop/mobile layouts and existing verb smoke check passed. No browser JS errors.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
