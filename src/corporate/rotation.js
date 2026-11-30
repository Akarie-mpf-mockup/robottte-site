import { chooseSector } from './sectors.js'

(() => {
 const root=document.querySelector('#opening');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let pinned=false, timer, onscreen=false;
 const active=()=>!document.hidden && !motion.matches && !pinned && onscreen && window.compareVisible!==false && !document.querySelector('dialog[open]') && (!root.contains(document.activeElement));
 function schedule(){clearTimeout(timer);if(active())timer=setTimeout(()=>{if(active())chooseSector((window.activeSector+1)%10);schedule()},6500)}
 function pin(value){pinned=value;schedule()}
 function prefs(){schedule()}

 root.querySelectorAll('.slat').forEach(b=>b.addEventListener('click',()=>pin(true)));
 root.addEventListener('keydown',e=>{if(e.target.closest('.slat')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key))pin(true)});
 root.addEventListener('focusin',schedule);root.addEventListener('focusout',()=>setTimeout(schedule,0));document.addEventListener('visibilitychange',schedule);
 document.querySelectorAll('dialog').forEach(d=>new MutationObserver(schedule).observe(d,{attributes:true,attributeFilter:['open']}));
 new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;schedule()}).observe(root);
 motion.addEventListener('change',prefs);
 window.compareUpdate=(index,hold)=>{chooseSector(index);pin(hold)};
 window.compareVisibility=flag=>{window.compareVisible=flag;schedule()};
 prefs();
})();
