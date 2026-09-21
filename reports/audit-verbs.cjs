const fs=require('fs'),vm=require('vm'),path=require('path');
const root=process.cwd(),temp=path.join(process.env.TEMP,'greek-verb-audit');
const verbs=vm.runInNewContext(fs.readFileSync('verbs-new-database.js','utf8')+';verbs');
const app=fs.readFileSync('app.js','utf8');
const aliases=vm.runInNewContext('('+app.match(/const alternativeVerbForms = (\{[\s\S]*?\});/)[1]+')');
const norm=s=>s.normalize('NFC').toLocaleLowerCase('el');
const parent=new Map();
function find(x){x=norm(x);if(!parent.has(x))parent.set(x,x);if(parent.get(x)!==x)parent.set(x,find(parent.get(x)));return parent.get(x);}
function union(a,b){parent.set(find(a),find(b));}
Object.entries(aliases).forEach(([a,b])=>union(a,b));
const entries=fs.readFileSync(path.join(temp,'verbs.jsonl'),'utf8').trim().split('\n').map(JSON.parse).filter(e=>e.lang_code==='el'&&e.pos==='verb');
for(const e of entries)for(const s of e.senses||[])for(const a of s.alt_of||[])if(a.word)union(e.word,a.word);
const existing=new Set(Object.keys(verbs).map(find));
const freq=new Map(fs.readFileSync(path.join(temp,'frequency.txt'),'utf8').trim().split('\n').map(l=>{const i=l.lastIndexOf(' ');return [norm(l.slice(0,i)),Number(l.slice(i+1))];}));
const excluded=new Set(['archaic','obsolete','dated','rare','dialectal','Ancient-Greek']);
const groups=new Map();
for(const e of entries){
 const senses=(e.senses||[]).filter(s=>!s.form_of&&!s.alt_of&&!(s.tags||[]).some(t=>excluded.has(t)||t==='form-of')&&s.glosses?.length&&!/\b(?:form of|singular.*of|plural.*of|participle of|archaic|obsolete)\b/i.test(s.glosses.join(' ')));
 if((e.head_templates||[]).some(t=>/verb(?:f| form)/i.test(JSON.stringify(t.args))) || !/(?:ω|ώ|μαι)$/.test(e.word) || !senses.length||existing.has(find(e.word))||! /^[\p{Script=Greek}\p{M}]+$/u.test(e.word))continue;
 const key=find(e.word), score=freq.get(norm(e.word))||0;
 const item={verb:e.word,meaning:senses[0].glosses.join('; '),headwordCount:score,tags:[...new Set(senses.flatMap(s=>s.tags||[]))],source:'https://en.wiktionary.org/wiki/'+encodeURIComponent(e.word)+'#Greek'};
 if(!groups.has(key)||score>groups.get(key).headwordCount)groups.set(key,item);
}
const rows=[...groups.values()].sort((a,b)=>b.headwordCount-a.headwordCount||a.verb.localeCompare(b.verb,'el'));
fs.mkdirSync('reports',{recursive:true});
fs.writeFileSync('reports/missing-verbs-candidates.json',JSON.stringify({existingEntries:Object.keys(verbs).length,candidateCount:rows.length,method:'Provisional ranking by dictionary-headword token count in OpenSubtitles 2018 top 50k. Not lemma frequency; no count means outside list, not unused. Alternative-form relations grouped. Conjugations not verified.',sources:['https://kaikki.org/dictionary/Greek/pos-verb/index.html','https://github.com/hermitdave/FrequencyWords'],candidates:rows},null,2));

const escape=s=>s.replace(/\|/g,'/').replace(/\n/g,' ');
const md=['# Missing Modern Greek verbs — first-pass audit','',
'The app contains **616 entries**. This automated comparison identified **'+rows.length+' candidate groups** for review, not verified additions or an exhaustive inventory.','',
'## Suggested first batch','',
'These everyday candidates were selected editorially from the dictionary comparison. Order is not a measured frequency ranking. Meanings are brief paraphrases; conjugations still need verification.','',
'| Verb | Meaning |','|---|---|',
...[
['εννοώ','mean'],['υποθέτω','suppose'],['αναρωτιέμαι','wonder'],['ανησυχώ','worry'],['προτείνω','suggest'],['παρακαλώ','request; plead'],['λατρεύω','adore'],['υπάρχω','exist'],['επιτρέπω','allow'],['συμβαίνω','happen'],['αξίζω','be worth'],['απολογούμαι','apologize; defend oneself'],['εμπιστεύομαι','trust'],['αρνούμαι','refuse; deny'],['συμμετέχω','participate'],['περιγράφω','describe'],['αντέχω','endure'],['αγγίζω','touch'],['προσέχω','pay attention; take care'],['σπρώχνω','push']
].filter(([v])=>rows.some(r=>r.verb===v)).map(([v,m])=>'| ['+v+'](https://en.wiktionary.org/wiki/'+encodeURIComponent(v)+'#Greek) | '+m+' |'),
'','## Provisional top 100 by headword frequency','',
'This is the frequency of the dictionary spelling itself in the 2018 Greek OpenSubtitles top-50,000 word list, NOT the combined frequency of all conjugations. Homographs may inflate counts. Subtitle dialogue has topic bias, and the list is not current enough to measure recent technology vocabulary. A zero count only means the spelling is absent from this list.','',
'| Rank | Verb | Headword occurrences | Source |','|---|---|---:|---|',
...rows.slice(0,100).map((r,i)=>'| '+(i+1)+' | '+r.verb+' | '+r.headwordCount+' | [Dictionary]('+r.source+') |'),
'','## Filtering and limitations','',
'Compared NFC-normalized spellings against database keys and the app’s alternativeVerbForms mapping. Grouped Wiktionary alternative-form relations. Removed senses tagged archaic, obsolete, dated, rare or dialectal, explicit inflections, and entries marked as verb forms. Kept standard first-person-style headword endings for this first pass. This conservative ending filter excludes impersonal verbs, which need a separate review (for example πρέπει and πρόκειται). Untagged rare terms and unresolved aliases may remain. Passive entries with distinct meanings are not automatically merged with active verbs.','',
'The existing key “εξαιρούμαι εξαιρείσαι” appears to combine two conjugated forms and needs review. No database entries were changed.','',
'## Sources and reuse','',
'- [Kaikki Greek verb extract](https://kaikki.org/dictionary/Greek/pos-verb/index.html), derived from English Wiktionary; retrieved 2026-09-21. Entry links in this report identify the underlying sources.',
'- [FrequencyWords](https://github.com/hermitdave/FrequencyWords), Greek 2018 OpenSubtitles list. Repository identifies content as CC BY-SA 4.0.',
'- Dictionary-derived candidate meanings in the companion JSON are from Wiktionary via Kaikki, not independently verified translations. Preserve source attribution and applicable share-alike terms when integrating downloaded content. This derived report/data is provided under CC BY-SA 4.0.',
'','## Next step','',
'Validate the suggested batch, its accepted alternative forms, principal parts and irregularities, then populate and check conjugation tables before adding entries to the app.',
''].join('\n');
fs.writeFileSync('reports/missing-verbs-report.md',md);
console.log(JSON.stringify({count:rows.length,top:rows.slice(0,20).map(r=>r.verb)},null,2));

