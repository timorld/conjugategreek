// Validate every published address and form without a server or browser.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const db=file=>vm.runInNewContext(read(file)+';verbs');
const source=db('verbs-new-database.js');
assert.equal(JSON.stringify(db('verb-data.js')),JSON.stringify(source));
const domain='https://'+read('CNAME').trim()+'/';
assert(read('robots.txt').includes('Sitemap: '+domain+'sitemap.xml'));
const urls=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const pages=new Set(urls);
const guides=require('./guides.cjs')(source,w=>w);
assert.equal(pages.size,Object.keys(source).length+5+guides.length);
for(const guide of guides) assert(pages.has(domain+'learn/'+guide.slug+'/'));
assert.equal(pages.size,urls.length);
const seen=new Set(),titles=new Set(),linked=new Set(),assets=new Set();
for(const url of urls){
  assert(url.startsWith(domain));
  const html=read(url.slice(domain.length)+'index.html');
  assert(html.includes('rel="canonical" href="'+url+'"'),url);
  assert(html.includes('property="og:url" content="'+url+'"'),url);
  const title=html.match(/<title>(.+?)<\/title>/)[1];
  assert(!titles.has(title),title);
  titles.add(title);
  assert.match(html,/<meta name="description" content="[^"]+"/);
  for(const [,json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(json);
  for(const [,value] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    const dest=new URL(value,url);
    if(dest.origin+'/'!==domain) continue;
    if(dest.pathname.endsWith('/')){
      assert(pages.has(dest.href),url+' links to '+dest.href);
      if(url===domain+'verbs/') linked.add(dest.href);
    }else assets.add(dest.pathname);
  }
  const word=html.match(/data-word="([^"]+)"/)?.[1];
  if(!word) continue;
  assert(title.includes(word) && !seen.has(word),word);
  seen.add(word);
  const data=source[word];
  for(const [name,forms] of Object.entries(data)){
    if(!name.includes('(')) continue;
    assert(html.includes('<caption>'+name+'</caption>'),word+' '+name);
    for(const form of typeof forms==='string'?[forms]:Object.values(forms)){
      assert(html.includes('<td>'+form.replaceAll('&','&amp;').replaceAll('"','&quot;')+'</td>'),word+' '+form);
    }
  }
}
for(const asset of assets) assert(fs.existsSync(path.join(root,asset)),asset);
for(const url of pages) if(url.startsWith(domain+'verbs/') && url!==domain+'verbs/')assert(linked.has(url),url);
assert.equal(seen.size,Object.keys(source).length);
console.log('Verified '+seen.size+' verbs and their forms, '+pages.size+' pages, internal links, metadata and local assets.');
