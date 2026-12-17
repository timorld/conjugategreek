// The generated HTML is a complete fallback. With JavaScript, keep the same app
// instance (filters, flashcards and scroll positions) when following local links.
const siteNavigation = (() => {
  const site = createSite(verbs, greekToLatin);
  const root = new URL('.', document.currentScript.src);
  // Keep the original icon URLs stable as pushState changes the document URL.
  for(const icon of document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]')){
    icon.href = icon.href;
  }
  const localFile = root.protocol === 'file:';
  const address = page => new URL(page.path+(localFile?'index.html':''), root).href;
  const initial = site.page(document.body.dataset.section, document.body.dataset.word);
  const schemas = [...document.querySelectorAll('script[type="application/ld+json"]')];
  const initialSchema = schemas[0].textContent;
  let current = initial;
  let restoring = true;
  let typing = false;

  function visit(section,word,replace=false){
    if (restoring) return;
    const next = site.page(section,word);
    if (current.path === next.path) return;
    const state = {section,word};
    if (!localFile) {
      // Typing can match several partial words. Don't add a history item per key.
      if (replace || (typing && history.state?.typing)) history.replaceState({...state,typing},'',address(next));
      else history.pushState({...state,typing},'',address(next));
    }
    update(next);
  }
  function update(page){
    current=page;
    document.title=page.title;
    document.body.dataset.section=page.section;
    document.body.dataset.word=page.word||'';
    if(page.path===initial.path){
      schemas[0].textContent=initialSchema;
      if(schemas[1] && !schemas[1].isConnected) document.head.append(schemas[1]);
    }else{
      schemas[1]?.remove();
      schemas[0].textContent=JSON.stringify(site.schema(page));
    }
    document.querySelector('link[rel=canonical]').href=page.url;
    for(const key of ['title','description','url']){
      for(const meta of document.querySelectorAll('meta[property="og:'+key+'"],meta[name="twitter:'+key+'"],meta[name="'+key+'"]')){
        meta.content=page[key];
      }
    }
  }

  function link(anchor,word){
    anchor.href=address(site.page('search',word));
    anchor.onclick=event=>{
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      selectVerb(word);
    };
  }
  function restore(page){
    restoring=true;
    navigationHistory.length=0;
    suggestions.replaceChildren();
    input.value='';
    result.replaceChildren();
    hideBackButton();
    document.getElementById('clear-section').style.display='none';
    navigateTo(page.section,false);
    if (page.word) selectVerb(page.word);
    restoring=false;
    update(page);
  }

  document.addEventListener('DOMContentLoaded',()=>{
    for (const a of document.querySelectorAll('a[data-page]')) a.href=address(site.page(a.dataset.page));
    for (const a of document.querySelectorAll('.irregular-verb-btn')) link(a,a.textContent.trim());
    if (initial.section==='alphabetical' || initial.section==='essential'){
      document.getElementById(initial.section+'-list').replaceChildren();
    }
    if (!localFile) history.replaceState({section:initial.section,word:initial.word},'');
    restore(initial);
    input.addEventListener('input',()=>{typing=true},true);
    input.addEventListener('input',()=>{
      if (!result.childElementCount) visit('search');
      typing=false;
    });
    for(const id of ['clearButton','sidebarHeader']){
      document.getElementById(id).addEventListener('click',()=>visit('search'));
    }
    window.addEventListener('popstate',event=>{
      if (event.state?.section) restore(site.page(event.state.section,event.state.word));
    });
  });
  return {visit,link};
})();
