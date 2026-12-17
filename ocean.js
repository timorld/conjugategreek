const baseNavigate = navigateTo;
navigateTo = function(page, saveHistory = true) {
  baseNavigate(page, saveHistory);
  if (saveHistory) {
    window.scrollTo(0,0);
    const word = page==='search' ? result.querySelector('.verb-header')?.dataset.word : undefined;
    siteNavigation.visit(page,word);
  }
  for (const link of sidebar.querySelectorAll('[data-page]')) {
    if (link.dataset.page === page) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
};

// Consolidate accented initials under a single Greek letter.
renderAlphabeticalList = function() {
  const list = document.querySelector('#alphabetical-list');
  if (list.childElementCount) return;
  const groups = new Map();
  for (const word of [...verbList].sort((a,b)=>a.localeCompare(b,'el'))) {
    const letter = removeGreekAccents(word[0]).toUpperCase();
    if (!groups.has(letter)) groups.set(letter,[]);
    groups.get(letter).push(word);
  }
  const jump = makePicker(list, 'Jump to a letter');
  for (const [letter,words] of groups) {
    const section = document.createElement('section');
    section.className = 'letter-section';
    section.id = 'letter-'+letter;
    section.innerHTML = '<div class="letter-header"><b>'+letter+'</b><small>'+words.length+' verbs</small></div><div class="verb-grid"></div>';
    for (const word of words) {
      const card = document.createElement('a');
      card.className = 'verb-card';
      card.innerHTML = '<div class="verb-name"></div><div class="verb-meaning"></div>';
      card.firstChild.textContent = getVerbDisplayName(word);
      card.lastChild.textContent = verbs[word].meaning;
      siteNavigation.link(card,word);
      section.lastChild.append(card);
    }
    list.append(section);
    jump.add(new Option(letter+' · '+words.length+' verbs',section.id));
  }
};

function makePicker(list,label) {
  const bar = document.createElement('div');
  bar.className = 'collection-bar';
  const picker = document.createElement('select');
  picker.setAttribute('aria-label',label);
  picker.add(new Option(label,''));
  picker.onchange = () => {
    if (picker.value) document.getElementById(picker.value).scrollIntoView();
    picker.selectedIndex = 0;
  };
  bar.append(picker);
  list.before(bar);
  return picker;
}

const baseEssentials = renderEssentialList;
renderEssentialList = function() {
  const list = document.querySelector('#essential-list');
  if (list.childElementCount) return;
  baseEssentials();
  const picker = makePicker(list,'Jump to a topic');
  list.querySelector('.essential-intro').remove();
  list.querySelectorAll('.essential-category').forEach((section,index)=>{
    const title = section.querySelector('.category-header');
    title.textContent = title.textContent.split(' (')[0];
    section.id = 'topic-'+index;
    picker.add(new Option(title.textContent,section.id));
  });
  for (const card of list.querySelectorAll('.essential-card')) {
    const word = card.querySelector('.verb-name').textContent.split(' / ')[0];
    const anchor = document.createElement('a');
    anchor.className = card.className;
    anchor.append(...card.childNodes);
    siteNavigation.link(anchor,word);
    card.replaceWith(anchor);
  }
};

document.addEventListener('keydown',event=>{
  if (event.target.matches('#sidebarHeader,.essential-card') && ['Enter',' '].includes(event.key)) {
    event.preventDefault();
    event.target.click();
  }
});
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelector('#total').textContent = verbList.length;
  for (const page of document.querySelectorAll('.page:not(#page-search)')) {
    const heading = document.createElement('header');
    heading.className = 'page-heading';
    page.firstElementChild.prepend(heading);
    heading.append(page.querySelector('h1'),page.querySelector('.subtitle'));
  }
  const practice = document.querySelector('.flashcard-container');
  practice.querySelector('.flashcard-options').append(document.querySelector('#btnRestart'));
  practice.querySelector('.flashcard-carousel').before(practice.querySelector('.flashcard-progress'));
  for (const [id,label] of Object.entries({btnWrong:'Review',btnFlip:'Flip',btnCorrect:'Got it'})) {
    document.getElementById(id).append(label);
  }
  document.querySelector('[data-page=search]').setAttribute('aria-current','page');
  input.placeholder = 'Greek or English';

  for (const button of document.querySelectorAll('.quick button')) {
    button.onclick=()=>{input.value=button.textContent;suggestions.innerHTML='';showVerb(input.value)};
  }
  input.onfocus=()=>input.select();
});


function comparison(tables) {
  const panel = document.createElement('div');
  panel.className = 'compare';
  const grid = document.createElement('table');
  grid.className = 'matrix';
  const row = grid.createTHead().insertRow();
  const labels = ['Πρόσωπο', ...tables.map(t=>t.caption.firstElementChild.innerHTML)];
  labels.forEach(label=>{
    const th = document.createElement('th');
    th.scope = 'col';
    th.innerHTML = '<div>'+label+'</div>';
    row.append(th);
  });
  const body = grid.createTBody();
  Array.from(tables[0].rows).forEach((source,index)=>{
    const tr = body.insertRow();
    const person = document.createElement('th');
    person.scope = 'row';
    person.innerHTML = source.cells[0].innerHTML;
    tr.append(person);
    for(const table of tables) tr.insertCell().textContent = table.rows[index].cells[1].textContent;
  });
  panel.append(grid);
  return panel;
}
const renderVerb = showVerb;
showVerb = function(word) {
  renderVerb(word);
  result.classList.remove('extended');
  if (!verbs[word]) { siteNavigation.visit('search'); return; }
  siteNavigation.visit('search',word);
  const header = result.querySelector('.verb-header');
  header.dataset.word=word;
  const title = header.querySelector('h2');
  const alternate = alternativeVerbForms[word];
  title.textContent = word;
  if (alternate) {
    const alt = document.createElement('small');
    alt.textContent = ' / '+alternate;
    title.append(alt);
  }
  const bar = document.createElement('div');
  bar.className = 'toolbar';
  header.tabIndex = -1;
  header.append(bar);
  const fold = document.createElement('button');
  fold.className='fold';
  bar.append(fold);
  const defaultArea = result.querySelector('.default-tenses');
  const basic = [...defaultArea.querySelectorAll('table:not(.tense-imperative)')];
  for (const table of result.querySelectorAll('table')) {
    const caption = table.caption;
    const toggle = document.createElement('button');
    toggle.setAttribute('aria-expanded','true');
    const name=caption.textContent;
    const greek=Object.keys(tenseClasses).find(t=>t.endsWith('('+name+')'))?.split(' (')[0] || '';
    toggle.innerHTML='<div>'+name+'<small lang="el">'+greek+'</small></div>';
    caption.replaceChildren();
    caption.append(toggle);
    toggle.onclick=()=>{
      const closed = table.classList.toggle('closed');
      toggle.setAttribute('aria-expanded',String(!closed));
      syncFold();
    };
  }
  if (basic.length>1) defaultArea.prepend(comparison(basic));
  function visibleTables(){
    return [...result.querySelectorAll('.tenses-container > table')].filter(t=>t.offsetWidth);
  }
  function syncFold(){
    fold.textContent = visibleTables().some(t=>t.classList.contains('closed')) ? 'Expand all' : 'Collapse all';
  }
  fold.onclick=()=>{
    const close = fold.textContent==='Collapse all';
    for (const table of visibleTables()) {
      table.classList.toggle('closed',close);
      table.caption.firstChild.setAttribute('aria-expanded',String(!close));
    }
    syncFold();
  };
  syncFold();
  addAdvancedButton();
};
document.addEventListener('DOMContentLoaded',()=>{
  const small = matchMedia('(max-width:560px)');
  const placeholder = () => { input.placeholder = small.matches ? 'Find a verb' : 'Search in Greek or English'; };
  small.addEventListener('change',placeholder);
  placeholder();
  document.querySelector('#shuffle').onclick = () => {
    const word = verbList[Math.floor(Math.random()*verbList.length)];
    input.value = '';
    suggestions.replaceChildren();
    showVerb(word);
    window.scrollTo(0,0);
  };
  document.querySelector('[data-page=search]').addEventListener('click',()=>input.focus());
});


(()=>{
 const rail=document.querySelector('#sidebar'), toggle=document.querySelector('#railToggle');
 const close=document.querySelector('#closeMenu');
 const main=document.querySelector('main');
 function expand(open,restore=true){
   rail.classList.toggle('expanded',open);
   toggle.setAttribute('aria-expanded',String(open));
   main.inert=toggle.inert=open;
   if(open) close.focus({preventScroll:true});
   else if(restore) toggle.focus({preventScroll:true});
 }
 toggle.onclick=()=>expand(true);
 close.onclick=document.querySelector('#railShade').onclick=()=>expand(false);
 rail.addEventListener('click',e=>{
   if(rail.classList.contains('expanded') && e.target.closest('a,#sidebarHeader'))expand(false);
 },true);
 document.addEventListener('keydown',e=>{
   if(!rail.classList.contains('expanded'))return;
   if(e.key==='Escape')expand(false);
   if(e.key==='Tab'){
     const first=document.querySelector('#sidebarHeader'),last=rail.querySelector('.suggestion-button');
     if(e.shiftKey && document.activeElement===first){e.preventDefault();last.focus()}
     if(!e.shiftKey && document.activeElement===last){e.preventDefault();first.focus()}
   }
 });
 matchMedia('(width < 730px)').addEventListener('change',()=>expand(false,false));
})();


const sets = ['The basics','Thoughts & feelings','Actions & movement','Everyday life','Choices & activities'];
const glyphs = {
  star:'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.6l6.2-.9Z',
  chat:'M20 11a8 8 0 0 1-8 8H4l1.5-3.4A8 8 0 1 1 20 11ZM9 11h.1m3 0h.1m3 0h.1',
  move:'M3 11 21 3l-7 18-3-7-8-3Zm8 3L21 3',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  spark:'M10 4Q10 13 2 13Q10 13 10 22Q10 13 18 13Q10 13 10 4ZM19 2v6m-3-3h6',
  deck:'M8 8h13v13H8zM4 16H3V3h13v1',
  find:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5'
};
function glyph(name){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[name]+'"/></svg>';
}
const byId = id => document.getElementById(id);
const normalizeTerm = text => removeGreekAccents(text.toLowerCase().normalize('NFC'));
const browse = renderAlphabeticalList;
renderAlphabeticalList = function(){
  const list = byId('alphabetical-list');
  if (list.childElementCount) return;
  browse();
  const bar = list.previousElementSibling;
  const picker = bar.querySelector('select');
  const label = document.createElement('label');
  label.className = 'filter';
  label.innerHTML = glyph('find')+'<input type="search" aria-label="Filter verbs" placeholder="Greek or English" autocomplete="off">';
  bar.prepend(label);
  picker.options[0].textContent='Α – Ω';
  const empty = document.createElement('p');
  empty.className='empty';
  empty.textContent='No matches. Try a different spelling.';
  empty.hidden=true;
  list.append(empty);
  const groups = [...list.querySelectorAll('section')].map((section,i)=>({
    section, option:picker.options[i+1],
    rows:[...section.querySelectorAll('.verb-card')].map(button=>{
      const name=button.firstChild.textContent.split(' / ')[0];
      const terms=[button.firstChild.textContent,button.lastChild.textContent,...(verbs[name]._aliases||[])];
      return {button,name,terms:normalizeTerm(terms.join(' '))};
    })
  }));
  label.querySelector('input').oninput = event=>{
    const term=normalizeTerm(event.target.value.trim());
    let total=0;
    for(const {section,option,rows} of groups){
      let count=0;
      for(const row of rows){
        row.button.hidden=!!term && !row.terms.includes(term) && conjugatedFormsMap[term]!==row.name;
        if(!row.button.hidden)count++;
      }
      section.hidden=option.disabled=!count;
      const summary=count+(count===1?' verb':' verbs');
      section.querySelector('small').textContent=summary;
      option.textContent=section.querySelector('b').textContent+' · '+summary;
      total+=count;
    }
    empty.hidden=total>0;
    picker.disabled=!total;
    window.scrollTo(0,0);
  };
};
let studySet = 'all';
const originalDeck = generateFlashcardDeck;
generateFlashcardDeck = function(retry=false, words=[]){
  if (!retry && studySet.startsWith('set')){
    const start=Number(studySet.slice(3))*20;
    return originalDeck(true,essentialVerbs.slice(start,start+20).map(item=>item.verb));
  }
  return originalDeck(retry,words);
};
// Deck menu. Keep the current selection when arriving from an Essentials set.
const decks = [
  ['all', 'All verbs', 'deck'],
  ['essential', 'Essentials', 'star'],
  ...sets.map((name,i)=>['set'+i, name, ['star','chat','move','sun','spark'][i]])
];
function updateDeckLabel(value){
  const [,name,icon] = decks.find(([id])=>id===value);
  const trigger=byId('deckChoice');
  trigger.innerHTML=glyph(icon)+'<span>'+name+'</span>';
  trigger.setAttribute('aria-label','Practice deck, '+name);
  for(const item of byId('deckMenu').children){
    item.setAttribute('aria-checked',String(item.dataset.value===value));
  }
}
function createDeckMenu(){
  const picker=document.createElement('div');
  picker.className='deck-picker';
  picker.innerHTML='<button id="deckChoice" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="deckMenu"></button>'+
    '<div id="deckMenu" role="menu" aria-label="Practice deck" hidden></div>';
  document.querySelector('.toggle-label').replaceWith(picker);
  const trigger=byId('deckChoice'), menu=byId('deckMenu');
  function close(restore=false){
    menu.hidden=true;
    trigger.setAttribute('aria-expanded','false');
    if(restore) trigger.focus({preventScroll:true});
  }
  function open(){
    menu.hidden=false;
    trigger.setAttribute('aria-expanded','true');
    menu.querySelector('[aria-checked=true]').focus();
  }
  decks.forEach(([value,name,icon],i)=>{
    const item=document.createElement('button');
    item.type='button';
    item.tabIndex=-1;
    item.dataset.value=value;
    item.setAttribute('role','menuitemradio');
    item.innerHTML='<span>'+(i<2?glyph(icon):'0'+(i-1))+'</span>'+name;
    item.onclick=()=>{
      close(true);
      if(studySet!==value) changeDeck(value);
    };
    menu.append(item);
  });
  updateDeckLabel(studySet);
  trigger.onclick=()=>menu.hidden?open():close(true);
  picker.onkeydown=e=>{
    if(e.key==='Escape') return close(true);
    const items=Array.from(menu.children);
    const i=items.indexOf(e.target);
    const next={ArrowDown:(i+1)%items.length,ArrowUp:(i+items.length-1)%items.length,Home:0,End:items.length-1}[e.key];
    if(next===undefined)return;
    e.preventDefault();
    if(menu.hidden)open();
    else items[next].focus();
  };
  document.addEventListener('pointerdown',e=>{if(!picker.contains(e.target))close()});
  document.addEventListener('focusin',e=>{if(!picker.contains(e.target))close()});
}
function changeDeck(value){
  studySet=value;
  useEssentialOnly=value==='essential';
  updateDeckLabel(value);
  restartFlashcards();
}
const essentials = renderEssentialList;
renderEssentialList = function(){
  const list=byId('essential-list');
  if(list.childElementCount)return;
  essentials();
  list.previousElementSibling.remove();
  list.querySelectorAll('.essential-category').forEach((section,i)=>{
    const details=document.createElement('details');
    details.className='unit unit-'+i;
    details.open=i===0;
    const heading=document.createElement('summary');
    heading.innerHTML='<span class="unit-icon">'+glyph(['star','chat','move','sun','spark'][i])+'</span><span><small>SET 0'+(i+1)+' · 20 VERBS</small>'+sets[i]+'</span>';
    const practice=document.createElement('button');
    practice.className='practice-set';
    practice.innerHTML=glyph('deck')+'Practice this set';
    practice.onclick=()=>{
      navigateTo('flashcards');
      changeDeck('set'+i);
    };
    section.replaceWith(details);
    details.append(heading,practice,section.querySelector('.essential-grid'));
  });
};
const initPractice = initFlashcards;
initFlashcards = function(){
  if(flashcardDeck.length && currentCardIndex>=flashcardDeck.length) return showCompletionMessage();
  initPractice();
};
document.addEventListener('DOMContentLoaded',()=>{
  const texts = {
    alphabetical:'Browse all '+verbList.length+' verbs',
    essential:'100 everyday verbs in five practice sets',
    flashcards:'Choose a deck and test your recall'
  };
  for (const [id,text] of Object.entries(texts)){
    const header=byId('page-'+id).querySelector('header');
    header.querySelector('.subtitle').textContent=text;
    const icon=document.createElement('span');
    icon.className='section-icon';
    icon.innerHTML=id==='alphabetical'?document.querySelector('[data-page=alphabetical] svg').outerHTML:glyph(id==='essential'?'star':'deck');
    header.prepend(icon);
  }
  createDeckMenu();
  const stats=document.querySelector('.flashcard-stats');
  stats.innerHTML='<span class="stat stat-correct"><b id="correctCount">0</b> correct</span><span class="stat stat-wrong"><b id="wrongCount">0</b> review</span><span class="stat stat-remaining"><b id="remainingCount">20</b> left</span>';
  document.querySelector('.flashcard-progress').after(stats);
  const track=byId('flashcardTrack');
  new MutationObserver(()=>{
    for(const card of track.children)card.inert=!card.classList.contains('active');
    const active=track.querySelector('.active');
    if(!active)return;
    const flipped=active.classList.contains('flipped');
    for(const side of active.querySelectorAll('.flashcard-front,.flashcard-back')){
      side.inert=side.classList.contains('flashcard-back')!==flipped;
    }
    const waiting=active.matches('.swipe-left,.swipe-right');
    for(const id of ['btnRestart','btnCorrect','btnFlip','btnWrong','deckChoice'])byId(id).disabled=waiting;
  }).observe(track,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
});

function addAdvancedButton(){
  result.querySelector('.toggle-tenses-btn')?.remove();
  const extra=result.querySelector('.additional-tenses');
  if (!extra) return;
  extra.id='advancedForms';
  const heading=document.createElement('h3');
  heading.textContent='Advanced conjugations';
  heading.tabIndex=-1;
  extra.prepend(heading);
  const more=document.createElement('button');
  more.className='more-forms';
  more.textContent='Show advanced conjugations';
  more.setAttribute('aria-controls',extra.id);
  more.setAttribute('aria-expanded','false');
  extra.after(more);
  more.onclick=()=>{
    const open=result.classList.toggle('extended');
    more.textContent=open?'Hide advanced conjugations':'Show advanced conjugations';
    more.setAttribute('aria-expanded',String(open));
    if(open){
      extra.querySelectorAll('table.closed').forEach(table=>table.caption.firstChild.click());
      heading.focus({preventScroll:true});
      extra.scrollIntoView({block:'start'});
    }else{
      more.focus({preventScroll:true});
      more.scrollIntoView({block:'center'});
    }
  };
};

// Verb glyphs share the same 24-unit grid.
(()=>{
const paths={
 αγαπώ:'M12 21 4 13C-2 6 7 0 12 7c5-7 14-1 8 6Z',
 μένω:'M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10',
 στέλνω:'M2 10 22 3l-7 18-4-7-9-4Zm9 4L22 3',
 παραγγέλνω:'M5 3h14v18l-3-2-4 2-4-2-3 2ZM9 8h6m-6 4h4',
 πλένω:'M3 14h18q0 7-9 7t-9-7ZM5 9a2 2 0 1 0 4 0 2 2 0 1 0-4 0M12 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 φεύγω:'M11 4H4v16h7M9 12h12m-5-5 5 5-5 5',
 παχαίνω:'M4 4h16l2 16H2ZM8 9q4-4 8 0m-4 3 2-4',
 παίρνω:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 φέρνω:'M3 7l9-4 9 4v10l-9 4-9-4ZM3 7l9 4 9-4m-9 4v10M8 5l9 4',
 δίνω:'M4 10h16v11H4ZM2 6h20v4H2ZM12 6v15m0-15C4 7 5-2 12 6c7-8 8 1 0 0',
 βάζω:'M3 12v8h18v-8M12 3v11m-4-4 4 4 4-4M3 12h3m12 0h3',
 βγάζω:'M4 14v6h16v-6M12 16V3m-5 5 5-5 5 5',
 πέφτω:'M4 4l15 15m-9 0h9v-9',
 πεθαίνω:'M8 12h8v9H8Zm4-3c-6 0 0-7 0-7s6 7 0 7Zm0 0v3M5 21h14',
 παθαίνω:'M14 2 4 14h7l-1 8 10-13h-7Z',
 καταλαβαίνω:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Zm1 4h4M12 17v-6m-2-2 2 2 2-2',
 μαθαίνω:'M2 4q6-1 10 2 4-3 10-2v15q-6-1-10 2-4-3-10-2ZM12 6v15',
 αρρωσταίνω:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
 βγαίνω:'M3 5h10v14H3Zm5 7h14m-4-4 4 4-4 4',
 μπαίνω:'M11 4h10v16H11M2 12h14m-5-5 5 5-5 5',
 ανεβαίνω:'M3 18h6v-5h6V8h6M3 10l7-7m-6 0h6v6',
 κατεβαίνω:'M3 8h6v5h6v5h6M4 14l6 6m-6 0h6v-6',
 λέω:'M4 4h16v13H9l-5 4ZM8 9h8m-8 4h5',
 πίνω:'M5 4h14l-2 17H7ZM6 10h12m-5 4 2-12h5',
 βλέπω:'M2 12Q12-3 22 12 12 27 2 12Zm7 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 βρίσκω:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7 10l2 2 4-4',
 πηγαίνω:'M3 12h17m-7-7 7 7-7 7',
 τρώω:'M4 3v6q3 5 6 0V3m-3 0v18m12 0V3q-5 3-4 11h4',
 φταίω:'M12 3 2 21h20ZM12 10v4m0 3v.1',
 καίω:'M12 2c1 6-7 7-7 13a7 7 0 1 0 14 0q0-4-3-7l-1 4q1-6-3-10Z',
 κλαίω:'M12 2C8 8 5 11 5 15a7 7 0 0 0 14 0c0-4-3-7-7-13ZM9 15q0 3 3 3',
 ακούω:'M5 10a7 7 0 1 1 12 5c-2 2-1 6-6 6q-4 0-4-4m2-7a3 3 0 1 1 5 2l-2 3',
 είμαι:'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0ZM4 21a8 7 0 0 1 16 0',
 έχω:'M4 8h16l1 13H3ZM8 10V6a4 4 0 0 1 8 0v4',
 κάνω:'M4 13l5 5L20 6'
};
function icon(word){
 const mark=document.createElement('span');
 mark.className='word-icon';
 mark.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[word]||glyphs.chat)+'"/></svg>';
 return mark;
}
const show=showVerb;
showVerb=function(word){
 show(word);
 const header=result.querySelector('.verb-header');
 if(!header)return;
 header.prepend(icon(word));
 const common=document.createElement('button');
 common.textContent='Common verbs';
 common.className='common-link';
 common.onclick=()=>{input.value='';suggestions.replaceChildren();result.replaceChildren();siteNavigation.visit('search');hideBackButton();window.scrollTo(0,0)};
 header.querySelector('.toolbar').prepend(common);
};
document.addEventListener('DOMContentLoaded',()=>{
 for(const button of document.querySelectorAll('.irregular-verb-btn')){
   const word=button.textContent.trim();
   button.prepend(icon(word));
 }
});
})();
