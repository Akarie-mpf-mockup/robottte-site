(()=>{
const letter=document.querySelector('#letter'),article=letter.querySelector('article');
const index=document.createElement('details');index.className='letterContents';
const summary=document.createElement('summary');summary.textContent='目次（10章）';index.append(summary);
const ol=document.createElement('ol');index.append(ol);
article.querySelectorAll('h3').forEach((h,i)=>{
 const li=document.createElement('li'),b=document.createElement('button');li.append(b);ol.append(li);
 b.textContent=h.textContent;b.type='button';
 b.onclick=()=>{index.open=false;h.tabIndex=-1;h.focus({preventScroll:true});letter.scrollTop+=h.getBoundingClientRect().top-letter.getBoundingClientRect().top-letter.querySelector('.articleBar').offsetHeight-12;};
});
article.querySelector('header').after(index);letter.addEventListener('close',()=>index.open=false);
for(const t of document.querySelectorAll('#news time')){const m=/^(\d{4})-(\d{2})$/.exec(t.dateTime);if(m)t.textContent=m[1]+'年'+Number(m[2])+'月';}
const release=document.querySelector('#news a[href*="prtimes.jp"]');release.textContent='公式発表を読む（PR TIMES） ↗';
})();
