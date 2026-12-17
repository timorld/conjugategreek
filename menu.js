(()=>{
 const rail=document.querySelector('#sidebar'), toggle=document.querySelector('#railToggle');
 const close=document.querySelector('#closeMenu');
 const main=document.querySelector('main');
 const learn=rail.querySelector('.learn-link');
 // Keep the destination stable as the app changes URLs with pushState.
 if(learn) learn.href=new URL(location.protocol==='file:'?'learn/index.html':'learn/',document.currentScript.src).href;
 if(location.protocol==='file:'){
   for(const a of document.querySelectorAll('a[href$="/"]')){
     if(a.protocol==='file:') a.href+='index.html';
   }
 }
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
