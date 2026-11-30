import { composeMail } from './services.js'

const fields=[["care", "介護", "07:30", "朝の声かけ", "朝の光が入る部屋で、介護職員が利用者の目を見て話を聞きます。", "/images/corporate/care-ed00e0d68b.webp"], ["medical", "医療", "10:00", "病室を訪ねる", "病室を訪ねた看護師が、患者と目線を合わせて体調を聞いています。", "/images/corporate/medical-313357e2cd.webp"], ["logistics", "物流", "05:30", "出荷前の確認", "夜明け前の配送拠点。荷物のラベルを読み取り、行き先を確かめます。", "/images/corporate/logistics-288959c2ec.webp"], ["childcare", "保育", "11:00", "園見学の受付", "見学に訪れた親子を玄関で迎え、職員が園内を案内します。", "/images/corporate/childcare-14a6fe542b.webp"], ["security", "警備", "17:30", "入口で迎える", "夕方のビルの入口で、警備員が立ち止まり、通りかかった人に応じます。", "/images/corporate/security-a27c6bbf02.webp"], ["cleaning", "清掃", "06:15", "開館前のガラス清掃", "朝日が差し込むホールで、清掃スタッフが窓に残る水滴を拭き取ります。", "/images/corporate/cleaning-bbe222b05e.webp"], ["food", "飲食", "19:00", "料理の仕上げ", "夕食の時間。厨房で料理人が、温かい一皿を盛り付けています。", "/images/corporate/food-ccd700c898.webp"], ["retail", "小売", "09:00", "開店前の青果売場", "青果を手に取り、売場に並べるスタッフ。", "/images/corporate/retail-81dd7b3e34.jpg"], ["staff", "人材サービス", "11:00", "登録面談", "希望する仕事について資料を一緒に確認する担当者。", "/images/corporate/staff-06f6893ede.jpg"], ["welfare", "児童福祉", "15:00", "放課後の教室", "子どもと一緒に絵カードを並べる支援員。", "/images/corporate/welfare-babfd6f23c.jpg"]];
let chosen=0;
const motionHero=document.getElementById('opening');
const tiles=[...motionHero.querySelectorAll('.slat')];
const space=motionHero.querySelector('.space'), scene3=space.querySelector('.scene3');
const kind=document.body.dataset.white, reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const sources=fields.map(row=>row[5]);
const labels=tiles.map(t=>t.querySelector('.tileText').textContent);

const effects=new Set();
const transients=new Set();
const orbit=[],rods=[],gates=[];
let pane, prismSet;
const piece=(cls,parent,tag='div')=>{const el=document.createElement(tag);el.className=cls;parent.append(el);return el};
function photo(parent,src){const img=piece('',parent,'img');img.alt='';img.draggable=false;img.src=src;return img}
if(kind==='A'){
  piece('orbitFloor',space.querySelector('.camera'));
  for(let i=0;i<7;i++){
    const card=piece('orbitCard',scene3,'figure');photo(card,sources[i]);piece('',card,'figcaption').textContent=labels[i];
    card.onclick=()=>{chooseSector(i)};
    orbit.push(card);
  }
}else if(kind==='B'){
  piece('prismShadow',space.querySelector('.camera'));
  prismSet=piece('prismSet',scene3);
  const count=11;
  for(let i=0;i<count;i++){
    const rod=piece('prism',prismSet);
    const faces=[];
    for(let j=0;j<3;j++){
      const face=piece('facet',rod);
      const img=photo(face,sources[0]);img.style.width=count*100+'%';img.style.left=-100*i+'%';
      faces.push({face,img});
    }
    rods.push({rod,faces});
  }
}else{
  pane=piece('portalPane',scene3);photo(pane,sources[0]);
  for(let i=0;i<3;i++)gates.push(piece('portalGate',scene3));
}
function settlePhotos(){
  for(const a of effects)a.cancel();
  effects.clear();
  for(const el of transients)el.remove();
  transients.clear();
}
function animate(node,frames,ms,delay=0){
  const factor=1;
  const a=node.animate(frames,{duration:ms*factor,delay:delay*factor,fill:'backwards',easing:'cubic-bezier(.42,.03,.17,1)'});
  effects.add(a);a.oncancel=()=>effects.delete(a);a.onfinish=()=>effects.delete(a);return a;
}
function prepareCut(index){
  const last=window.activeSector;
  settlePhotos();
  let shift=last===undefined?0:(index-last+10)%10;
  if(shift>5)shift-=10;
  return {index,last,shift,move:!!shift&&!reduceMotion.matches&&!document.querySelector('dialog[open]')&&motionHero.getBoundingClientRect().bottom>0};
}
function orbitPose(angle,width,height){
  const s=Math.sin(angle), c=Math.cos(angle);
  const x=s*width*.425, y=(1-c)*-height*.134, z=(c-1)*width*.245;
  return 'translate(-50%,-50%) translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+(-s*47)+'deg) rotateZ('+(-s*5)+'deg)';
}
function orbitCut(cut,w,h){
  orbit.forEach((card,i)=>{
    const target=(i-cut.index)*2*Math.PI/7;
    card.style.transform=orbitPose(target,w,h);card.dataset.front=String(i===cut.index);
    if(cut.move){
      const frames=Array.from({length:11},(_,j)=>({transform:orbitPose(target+(1-j/10)*cut.shift*2*Math.PI/7,w,h)}));
      animate(card,frames,1380);
    }
  });
}
function prismCut(cut,w,h){
  const sign=cut.shift<0?-1:1;
  const apothem=prismSet.clientWidth/rods.length/Math.sqrt(12);
  rods.forEach(({rod,faces},i)=>{
    const from=cut.move?cut.last:cut.index;
    const pictures=[from,cut.index,(cut.index+sign+10)%10];
    faces.forEach(({face,img},j)=>{
      const idx=pictures[j];
      if(img.dataset.picture!==String(idx)){img.src=sources[idx];img.dataset.picture=idx}
      face.style.transform='rotateY('+(sign*120*j)+'deg) translateZ('+apothem+'px)';
    });
    const final=cut.move?-sign*120:0;
    rod.style.transform='rotateY('+final+'deg)';
    if(cut.move){
      const order=sign>0?i:rods.length-1-i;
      animate(rod,[
        {transform:'translate3d(0,0,0) rotateY(0deg)'},
        {offset:.46,transform:'translate3d(0,'+(-h*.09)+'px,'+(w*.09)+'px) rotateY('+(-sign*60)+'deg)'},
        {transform:'translate3d(0,0,0) rotateY('+final+'deg)'}
      ],1050,order*62);
    }
  });
}
const portalPose=(x,y,z,ry,rz)=>'translate(-50%,-50%) translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+ry+'deg) rotateZ('+rz+'deg)';
function portalCut(cut,w,h){
  const direction=cut.shift<0?-1:1;
  const final=portalPose(0,0,-w*.06,-5,0);
  pane.style.transform=final;
  pane.querySelector('img').src=sources[cut.index];
  gates.forEach((gate,i)=>{
    const t=(i+1)/3, x=-w*.055*t, y=h*.015*t, z=w*(.05+t*.28);
    const target=portalPose(x,y,z,-5-10*t,-2*t);
    gate.style.transform=target;
    if(cut.move)animate(gate,[{transform:portalPose(x+w*.05,y,z-w*.23,9*direction,2*direction)},{transform:target}],1550,i*55);
  });
  if(!cut.move)return;
  animate(pane,[{transform:portalPose(w*.18*direction,-h*.08,-w*.77,32*direction,4*direction)},{transform:final}],1700);
  const cuts=['polygon(0 0,100% 0,50% 50%)','polygon(100% 0,100% 100%,50% 50%)','polygon(100% 100%,0 100%,50% 50%)','polygon(0 0,0 100%,50% 50%)'];
  const paths=[[0,-.82],[.85,0],[0,.82],[-.85,0]];
  cuts.forEach((clip,i)=>{
    const shard=piece('portalShard',scene3);photo(shard,sources[cut.last]);shard.style.clipPath=clip;
    const [dx,dy]=paths[i];
    shard.style.transform=portalPose(dx*w,dy*h,w*.48,dx*49,dy*14);
    transients.add(shard);
    const a=animate(shard,[{transform:portalPose(0,0,-w*.055,-5,0),opacity:1},{offset:.78,opacity:1},{transform:shard.style.transform,opacity:0}],1180);
    a.onfinish=()=>{effects.delete(a);transients.delete(shard);shard.remove()};
  });
}
function showCut(cut){
  if(!cut)return;
  const w=space.clientWidth,h=space.clientHeight;
  if(!w||!h)return;
  space.style.setProperty('--p',Math.max(380,w*1.07)+'px');
  space.dataset.selected=cut.index;
  if(kind==='A')orbitCut(cut,w,h);
  else if(kind==='B')prismCut(cut,w,h);
  else portalCut(cut,w,h);

}
let measured='';
new ResizeObserver(()=>{
  const size=space.clientWidth+','+space.clientHeight;
  if(!space.clientWidth||size===measured)return;
  measured=size;
  if(window.activeSector!==undefined){settlePhotos();showCut({index:window.activeSector,move:false})}
}).observe(space);

window.settlePhotos=settlePhotos;
const stories=[["介護", "介護職の面接を、応募者が予約できる仕組み", "介護｜介護職", "以前は、採用担当者が面接官の予定を一人ずつ確認し、応募者に候補日を送っていました。", "今は面接できる日時を先に登録しておき、応募者が都合のよい時間を選んで予約します。", "面接枠の作り方／応募者が見る日程選択画面／日程が決まってから担当者がすること", "HRモンスター"], ["医療", "募集の有無を尋ねる電話に追われる事務職員", "医療｜医療法人の事務職員", "ある医療法人では、求人についての電話を事務職員が受けていました。", "施設ごとに求人を出していて、募集中かどうかを尋ねる電話への対応に時間がかかっていました。", "施設ごとの求人掲載／募集状況を尋ねる電話への対応", ""], ["物流", "支店と物流センターでは、面接の集合場所が違う", "物流｜物流拠点の採用担当", "面接場所や送迎の有無は拠点によって異なります。この物流会社では、応募を受けた拠点ごとに面接日時を調整しています。", "", "応募先の見分け方／支店ごとの面接案内／集合場所や交通手段の伝え方", "HRモンスター"], ["保育", "園が見学できる日を出し、保護者が都合のよい日を選ぶ", "保育｜園見学の受付担当", "各園の担当者がホームページに見学枠を用意します。保護者は空いている日時を見ながら予約できます。", "導入時の説明会では、各園の担当者が見学枠を作り、実際に予約を試しました。", "電話で受けた予約の扱い／園が見学枠を登録する手順／予約通知とキャンセル", "HRモンスター・見学予約"], ["警備", "応募は来ているのに、そのあと連絡が取れない", "警備｜警備員の採用担当", "チャットで応募を受け付けている警備会社から、そんな相談がありました。応募直後に何を伝え、返事がないときはいつ連絡するかを取り上げます。", "", "応募直後の案内／返事がないときの連絡／チャットから担当者への引き継ぎ", "HRモンスター"], ["清掃", "採用窓口が閉まったあとも、メールやSMSで応募できる", "清掃｜清掃スタッフ", "この清掃会社では、営業時間外の応募も受け付けています。夜に届いた応募への返信と、翌営業日に担当者が確認する内容を紹介します。", "", "時間外の応募受付／メールとSMSの案内文／翌営業日に確認する項目", "HRモンスター"], ["飲食", "飲食店が見直す、面接日程の調整にかかる外注費", "飲食｜飲食チェーンの採用担当", "ある飲食チェーンでは、求人原稿の作成から面接日の決定まで、10年以上にわたって外部に任せてきました。", "新規出店が止まり、応募が減ったのを機に、面接予約は自社で受け付ける方法を検討しています。", "採用代行に任せてきた業務／出店計画と応募数の変化／面接予約の自社運用", ""], ["小売", "部下への接し方を、上司も相談できるように", "小売｜売場スタッフ・売場責任者", "ある食品スーパーでは、従業員のために設けた社外相談窓口を、部下の指導に悩む上司にも開きました。", "売場で働く人が直属の上司には話しにくいことも、社外の窓口なら相談できます。", "従業員が相談できる相手／試用から継続利用まで／上司からの相談の受け方", "タレントキーパー"], ["人材サービス", "働きたい市区町村から探せる派遣求人", "人材サービス｜派遣会社の求人掲載担当", "派遣の仕事を探す人にとって、希望の勤務地をどの営業所が担当しているかは分かりにくいものです。", "派遣会社との打ち合わせでは、営業所を一つずつ選ばずに、希望する市区町村の求人をまとめて見られる採用ページを検討しました。", "営業所ごとの求人掲載／市区町村での求人検索", ""], ["児童福祉", "教室を探す保護者を、地域ごとの説明会へ案内する", "児童福祉｜児童指導員・教室の受付担当", "お住まいの地域に応じて、個別説明会の予約先や問い合わせ先を案内しています。児童指導員として働きたい方の応募は、別の窓口で受け付けています。", "", "地域と教室の選び方／説明会の予約と問い合わせ／教室側での予定の確認", "HRモンスター・教室予約"]];
const caseMode=document.body.dataset.case;
const caseBox=document.getElementById('caseBox');
const caseBody=caseBox.querySelector('.caseBody');
let reportIndex=0, caseStep='', returnTo=null;
const activeReport=()=>stories[reportIndex][0]+'の事例レポート';
let draftCompany='',draftEmail='';
function closeCase(focus=true){
 if(!caseStep)return;
 caseStep='';if(caseBox.tagName==='DIALOG'&&caseBox.open)caseBox.close();
 caseBox.hidden=true;caseBody.replaceChildren();
 if(focus&&returnTo?.isConnected)returnTo.focus({preventScroll:true});
}
function drawCase(step,focus=true){
 caseStep=step;const [industry,title,provenance,pain,reason,contents,service]=stories[reportIndex];
 const heading='<header><p class="byline">'+provenance+'</p><h2 tabindex="-1">'+title+'</h2></header>';
 const picture=reportIndex===3?'<figure class="visit"><img alt="見学に来た親子を玄関で迎える保育園の職員"><figcaption>園見学のイメージ</figcaption></figure>':reportIndex===0||reportIndex===7?'':'<figure><img alt="'+fields[reportIndex][4]+'"><figcaption>写真はイメージです</figcaption></figure>';
 const booking='<ol class="visitSteps" aria-label="見学予約の流れ"><li><strong>園が登録</strong><span>案内できる時間をカレンダーに載せる</span></li><li><strong>保護者が予約</strong><span>ホームページで空いている日時を選ぶ</span></li><li><strong>園に通知</strong><span>予約が入った日時を確認する</span></li></ol>';
 const article='<div class="read"><p>'+pain+'</p>'+(reason?'<p>'+reason+'</p>':'')+'</div>'+(reportIndex===3?booking:'');
 const outline='<div class="reportEnd"><div class="caseContents"><h3>レポートの内容</h3><ul>'+contents.split('／').map(t=>'<li>'+t+'</li>').join('')+'</ul></div><button class="caseCTA caseRequest">'+activeReport()+'を申し込む</button><p class="caseNote">'+(service?'利用しているサービス　'+service:'採用担当者への取材・相談より')+'</p></div>';
 const form='<form class="reportForm"><h2 tabindex="-1">'+activeReport()+'の申込み</h2><p>レポートの送付先をご記入ください。</p><label>会社・団体名<input name="company" required maxlength="120" autocomplete="organization"></label><label>メールアドレス<input name="email" type="email" required maxlength="254" autocomplete="email"></label><button class="caseCTA">入力内容を確認する</button><button type="button" class="caseBack">記事に戻る</button></form>';
 if(step==='overview'){
  caseBody.innerHTML='<article class="sheet">'+heading+picture+article+outline+'</article>';
  const illustration=caseBody.querySelector('img');if(illustration)illustration.src=sources[reportIndex];
  caseBody.querySelector('.caseRequest').onclick=()=>drawCase('form');
 }else{
  caseBody.innerHTML=form;
  const inputs=caseBody.querySelector('form').elements;inputs.company.value=draftCompany;inputs.email.value=draftEmail;caseBody.querySelector('.caseBack').onclick=()=>{draftCompany=inputs.company.value;draftEmail=inputs.email.value;drawCase('overview')};
  caseBody.querySelector('form').onsubmit=e=>{
   e.preventDefault();const f=e.currentTarget;const company=f.elements.company.value.trim(),email=f.elements.email.value.trim();
   if(!company){f.elements.company.setCustomValidity('会社・団体名を入力してください');f.elements.company.reportValidity();f.elements.company.oninput=()=>f.elements.company.setCustomValidity('');return}
   caseStep='confirm';caseBody.innerHTML='<div class="reportForm"><h2 tabindex="-1">申込内容の確認</h2><p class="selectedReport"></p><dl><dt>会社・団体名</dt><dd></dd><dt>レポートの送付先</dt><dd></dd></dl><div class="actions"><a class="caseCTA finishCase">申込メールを作成</a><button class="caseBack">入力に戻る</button></div><p class="caseNote mailRecipient">送信先　kiban@robottte.com</p></div>';
   caseBody.querySelector('.selectedReport').textContent=activeReport();const dd=caseBody.querySelectorAll('dd');dd[0].textContent=company;dd[1].textContent=email;
   caseBody.querySelector('.caseBack').onclick=()=>{drawCase('form');const fields=caseBody.querySelector('form').elements;fields.company.value=company;fields.email.value=email};
   caseBody.querySelector('.finishCase').href=composeMail(activeReport()+'の申込み',[activeReport()+'を希望します。','','会社・団体名：'+company,'レポートの送付先：'+email]);caseBody.querySelector('h2').focus();
  };
 }
 if(focus){caseBody.querySelector('h2').focus({preventScroll:true});if(caseMode==='A')caseBox.scrollIntoView({block:'start'});else caseBox.scrollTop=0}
}
function openCase(i,focus=true,step='overview'){
 if(!stories[i])return;
 returnTo=document.querySelector('.openStory');
 draftCompany='';draftEmail='';reportIndex=i;caseBox.hidden=false;
 if(caseBox.tagName==='DIALOG'&&!caseBox.open)caseBox.showModal();
 drawCase(step,focus);
}
caseBox.querySelector('.caseClose').onclick=()=>closeCase();
caseBox.addEventListener('cancel',e=>{e.preventDefault();closeCase()});
caseBox.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeCase()}});


const storyButton=document.querySelector('.openStory');
const group=document.querySelector('.slats');
export function chooseSector(value){
 const index=Number(value);
 const cut=prepareCut(index);chosen=index;window.activeSector=index;showCut(cut);
 document.querySelector('[data-name]').textContent=stories[index][2];
 document.querySelector('[data-note]').textContent='写真はイメージです';
 storyButton.textContent=stories[index][1];
 tiles.forEach((t,i)=>t.setAttribute('aria-pressed',String(i===index)));
}
tiles.forEach((t,i)=>t.onclick=()=>chooseSector(i));
group.addEventListener('keydown',e=>{
 if(!e.target.matches('.slat')||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 e.preventDefault();
 const i=e.key==='Home'?0:e.key==='End'?9:(window.activeSector+(e.key==='ArrowLeft'?9:1))%10;
 chooseSector(i);tiles[i].focus();
});
storyButton.onclick=()=>openCase(window.activeSector);
window.chooseSector=chooseSector;window.openCase=openCase;window.closeCase=closeCase;
chooseSector(0);
