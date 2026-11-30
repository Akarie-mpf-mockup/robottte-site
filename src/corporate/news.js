(()=>{
 const letter=document.getElementById('letter'),link=document.getElementById('openLetter');
 const hash='#news/pre-series-a',news=link.closest('details'),title=letter.querySelector('h2');
 let follow=null;
 function restore(){
  if(location.hash===hash){
   if(letter.open)return;
   const direct=!news.open;
   news.open=true;
   if(direct)link.scrollIntoView({block:'center'});
   letter.showModal();letter.scrollTop=0;title.focus({preventScroll:true});
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    letter.animate([{transform:'translateY(6px)',opacity:.75},{transform:'none',opacity:1}],{duration:200,easing:'ease-out'});
  }else if(letter.open){
   letter.close();link.focus({preventScroll:true});
   if(follow){
    const next=follow;follow=null;
    history.replaceState(history.state,'','#'+next);
    requestAnimationFrame(()=>{const dest=document.getElementById(next);if(dest){dest.setAttribute('tabindex','-1');dest.focus({preventScroll:true});dest.scrollIntoView({block:'start'})}});
   }else if(!link.getClientRects().length||link.getBoundingClientRect().bottom<0||link.getBoundingClientRect().top>innerHeight)link.scrollIntoView({block:'center'});
  }
 }
 link.addEventListener('click',e=>{
  if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey){e.stopPropagation();return}
  e.preventDefault();e.stopPropagation();
  if(location.hash!==hash)history.pushState({rbtLetter:true},'',hash);
  restore();
 });
 function leave(next){
  if(!letter.open)return;
  follow=next||null;
  if(history.state?.rbtLetter)history.back();
  else{history.replaceState(null,'','#news');restore()}
 }
 letter.querySelector('button').onclick=()=>leave();
 letter.addEventListener('cancel',e=>{e.preventDefault();leave()});
 letter.addEventListener('click',e=>{
  const a=e.target.closest('[data-jump]');
  if(a){if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey){e.stopPropagation();return}e.preventDefault();e.stopPropagation();leave(a.dataset.jump)}
 });
 window.addEventListener('popstate',restore);window.addEventListener('hashchange',restore);
 restore();
})();
