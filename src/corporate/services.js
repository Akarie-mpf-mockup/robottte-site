const services=[
 {name:'HRパートナー',phase:'応募を集める',pain:'求人を出しても応募が少ない',title:'求人を見つけてもらうには',desc:'応募から入社後の定着までを、採用経路ごとに比較できます。採用の専門家とAIが、自社で採用計画を立て、募集後に結果を振り返るまでを支援します。',person:'求人を探す',story:'職場を探している人が、勤務地と仕事内容を手がかりに求人を見比べています。',screen:'求人ページの改善メモ',rows:[['掲載中の見出し','応募、面接、入社、定着を応募経路ごとに見比べます。'],['確認したい情報','夜勤の有無・配属先の一日']],ask:'求人のどこを改善しますか？',choices:['勤務条件を詳しくする','職場の様子を伝える'],results:['改善案に「シフト例と休日の取り方を追加」が入りました。','改善案に「配属先の一日を写真と文章で紹介」が入りました。']},
 {name:'HRチャット',phase:'応募前の相談',pain:'応募前の疑問に答えきれない',title:'応募前の質問に答えるには',desc:'夜勤の回数、配属先、見学の可否。採用ページのチャットには、応募を決める前に知りたいことが集まります。応募コンバージョンを左右する候補者インサイトデータとして、質問の内容を求人原稿や応募前の案内に生かします。',person:'条件を尋ねる',story:'求人に興味を持った人が、応募の前に、夜勤の回数や職場見学の可否を確かめています。',screen:'応募前のチャット',rows:[['応募を考える人','応募する前に質問できますか？'],['チャット','気になる項目を選んでください。']],ask:'応募前に何を尋ねますか？',choices:['夜勤について聞く','見学について聞く'],results:['回答例「夜勤の回数は配属先で異なります。希望の施設を教えてください。」','回答例「見学の希望日を担当者に伝えられます。ご都合はいかがですか？」']},
 {name:'HRモンスター',phase:'受付・面接調整',pain:'面接の日程調整に手がかかる',title:'応募から面接までをつなぐには',desc:'応募への即時対応を自動化し、初回の返信から面接日程の調整まで、候補者を待たせずに進めます。応募から入社までの自社データの可視化が、選考のどこで採用機会を逃しているかをつかみ、採用ロスを削減するためのスタート地点です。',person:'面接を予約する',story:'応募を終えた人のもとに、面接候補日が届きました。空いている時間を選びます。',screen:'面接候補日の選択',rows:[['選考状況','応募受付済み'],['候補日時','火曜 10:00 ／ 木曜 14:00']],ask:'応募者として希望日時を選んでください。',choices:['火曜 10:00','木曜 14:00'],results:['面接希望「火曜 10:00」を担当者へ引き継ぐ表示になります。','面接希望「木曜 14:00」を担当者へ引き継ぐ表示になります。']},
 {name:'タレントキーパー',phase:'入社後の定着',pain:'入社後のつまずきに気づきにくい',title:'入社後の不安を聞くには',desc:'来年の人手不足は、今年採用した人が働き続けられるかで変わる。社内で言い出しにくい悩みを社外の相談窓口で受け止め、職場の改善につなげます。離職起因の採用コストを構造的に削減し、欠員採用の最小化を目指します。',person:'働き始めて相談する',story:'入社した人に近況を尋ねる連絡が届きました。仕事を覚える中で、気になっていることを伝えます。',screen:'入社後の近況確認',rows:[['フォロー項目','入社後の働きやすさ'],['質問','最近、気になることはありますか？']],ask:'今の働き方について、どちらに近いですか？',choices:['少し相談したい','今は順調です'],results:['次に、相談したい内容と希望する連絡方法を確認します。','近況を受け取り、次回も様子を尋ねる流れになります。']}
];
const byId = id => document.getElementById(id);

let active = 0;
const dialog = byId('dialog');
const body = byId('dialogBody');
const choices = byId('choices');

const taskTitles = ['求人の見せ方を見直す','応募前の質問に答える','応募を受け付け、面接を調整する','入社後の困りごとを聞く'];
const options = services.map((s,i) => '<option value="'+i+'">'+s.name+'（'+s.phase+'）</option>').join('');

function renderExample(i){
 const area=byId('example');
 const screens=[
  '<h4>どこに力を入れるか</h4><label for="posting">知りたいこと</label><select id="posting"><option value="">選んでください</option><option value="hours">応募が多いのに、入社につながらない</option><option value="work">採用費をどこにかけるか迷っている</option></select><output class="jobCopy" aria-live="polite">応募、面接、入社、定着を応募経路ごとに見比べます。</output>',
  '<small class="stamp">昼休みのチャット</small><h4>応募前に聞いておきたいこと</h4><details><summary>夜勤は月に何回ありますか？</summary><p>夜勤の回数は施設によって異なります。ご希望の施設を教えてください。</p></details><details><summary>応募する前に見学できますか？</summary><p>見学の希望日を採用担当者に伝えられます。</p></details>',
  '<h4>面接の希望日時</h4><fieldset><legend>都合のよい枠を一つ選んでください</legend><label><input type="radio" name="interview" value="火曜 10:00">火曜　10:00</label><label><input type="radio" name="interview" value="木曜 14:00">木曜　14:00</label></fieldset><output aria-live="polite"></output>',
  '<h4>入社後の相談窓口</h4><p>最近、仕事で気になることはありますか？</p><div class="responses"><button type="button" data-response="talk" aria-pressed="false">少し相談したい</button><button type="button" data-response="ok" aria-pressed="false">今は順調です</button></div><output aria-live="polite"></output>'
 ];
 area.innerHTML=screens[i];
 if(i===0)byId('posting').onchange=e=>area.querySelector('output').textContent=({'hours':'応募した人数、面接に来た人数、入社した人数を並べ、どこで人数が減ったかを見ます。','work':'採用にかかった費用と入社後の在籍状況を経路ごとに見て、次の募集に使う予算を考えます。','':'応募、面接、入社、定着を応募経路ごとに見比べます。'})[e.target.value];
 if(i===2)area.onchange=e=>{if(e.target.name==='interview')area.querySelector('output').textContent='選んだ日時　'+e.target.value;};else area.onchange=null;
 if(i===3)area.querySelectorAll('[data-response]').forEach(btn=>btn.onclick=()=>{
  area.querySelectorAll('[data-response]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  area.querySelector('output').textContent=btn.dataset.response==='talk'?'相談を希望した方には、ご希望の連絡方法を伺います。':'次回の近況確認に進みます。';
 });
}
const productPanel = byId('detail');
const productRegion = choices.parentElement;
productRegion.setAttribute('role','region');
productRegion.setAttribute('aria-roledescription','カルーセル');
productRegion.setAttribute('aria-label','採用と定着を支える4つのサービス');
const stage = document.createElement('div');
stage.className = 'productStage';
stage.id = 'choices-stage';
choices.after(stage);
const deckCards = Array.from(choices.children, (choice, index) => {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'productCover';
  card.setAttribute('aria-controls','productDialog');
  const product = choice.querySelector('.productName').cloneNode(true);
  const stageName = choice.querySelector('template').content.querySelector('.stageTitle');
  const photo = choice.querySelector('template').content.querySelector('img');
  photo.className = 'coverPhoto';
  const caption = document.createElement('span');
  caption.className = 'coverCaption';
  caption.textContent = ["採用ケイパビリティの内製化を支援する。", "候補者の応募意思決定要因を可視化する。", "採用ロスを減らし、採用投資の効果を最大化する。", "一人の定着には、一人の採用に並ぶ価値がある。"][index];
  const readHint = document.createElement('span');
  readHint.className='readProductHint';
  readHint.textContent='詳細を見る';
  readHint.setAttribute('aria-hidden','true');
  card.append(product, stageName, photo, caption, readHint);
  card.addEventListener('click', () => {
    if (Date.now() < ignoreClickUntil) return;
    if (index !== active) {
      showService(index);
      card.focus({preventScroll:true});
      return;
    }
    openProduct(card);
  });
  card.setAttribute('aria-haspopup','dialog');
  stage.append(card);
  return card;
});
function productArrow(direction,label,glyph) {
  const button=document.createElement('button');
  button.type='button';button.className='deckArrow '+(direction<0?'prev':'next');
  button.textContent=glyph;button.setAttribute('aria-label',label);
  button.onclick=()=>stepProduct(direction);
  stage.append(button);
}
productArrow(-1,'前のサービス','←');productArrow(1,'次のサービス','→');
function updateCarousel() {
  deckCards.forEach((card,index) => {
    const delta=(index-active+deckCards.length)%deckCards.length;
    card.dataset.position=String(delta===deckCards.length-1?-1:delta);
    card.tabIndex=index===active?0:-1;
    card.setAttribute('aria-label',services[index].name+(index===active?'の詳細を見る':'を正面に表示'));
    card.setAttribute('aria-current',String(index===active));
    if(index===active) card.setAttribute('aria-haspopup','dialog'); else card.removeAttribute('aria-haspopup');
  });
}
const productDialog = byId('productDialog');
let productTrigger;
function openProduct(trigger) {
  productTrigger=trigger || deckCards[active];
  byId('productModalTitle').textContent=services[active].name;
  productDialog.showModal();
  productDialog.scrollTop=0;
}
byId('closeProduct').onclick=()=>productDialog.close();
productDialog.addEventListener('click',event=>{
  const r=productDialog.getBoundingClientRect();
  if(event.target===productDialog && (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)) productDialog.close();
});
productDialog.addEventListener('close',()=>{if(!dialog.open) productTrigger?.focus({preventScroll:true})});
function stepProduct(delta) { showService(active+delta); }
stage.addEventListener('keydown',e=>{
  if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
  e.preventDefault();
  const to=e.key==='Home'?0:e.key==='End'?deckCards.length-1:active+(e.key==='ArrowLeft'?-1:1);
  showService(to);deckCards[active].focus({preventScroll:true});
});
let drag=null, ignoreClickUntil=0;
stage.addEventListener('pointerdown',e=>{
  if (!e.isPrimary || e.button!==0 || e.target.closest('.deckArrow')) return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  e.target.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointercancel',()=>{drag=null});
stage.addEventListener('pointerup',e=>{
  if (!drag || e.pointerId!==drag.id) return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
  if (Math.abs(dx)<42 || Math.abs(dx)<Math.abs(dy)*1.4) return;
  ignoreClickUntil=Date.now()+350;stepProduct(dx<0?1:-1);
});

function showService(index, notify = true) {
  active = (index + services.length) % services.length;
  const service = services[active];
  [...choices.children].forEach((button,i) => button.setAttribute('aria-pressed',String(active===i)));


  byId('serviceName').textContent = ["採用ケイパビリティの内製化を支援する。", "候補者の応募意思決定要因を可視化する。", "採用ロスを減らし、採用投資の効果を最大化する。", "一人の定着には、一人の採用に並ぶ価値がある。"][active];const fold=document.querySelector('.sampleFold');fold.open=false;fold.querySelector('summary').textContent=["採用経路を比べる例を見る", "チャットの質問例を見る", "面接予約の画面例を見る", "入社後の相談例を見る"][active];

  byId('desc').textContent = services[active].desc;

  syncCards();renderExample(active);

  updateCarousel();
  if(notify) byId('announce').textContent = service.name+'、'+taskTitles[active];
}
function openDialog(label,title) {
  byId('dialogLabel').textContent=label;
  byId('dialogTitle').textContent=title;
  body.replaceChildren();
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
byId('closeDialog').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close()});
choices.onclick=e=>{const b=e.target.closest('[data-service]');if(b)showService(Number(b.dataset.service))};
export function composeMail(subject, lines) {
  return 'mailto:kiban@robottte.com?subject=' + encodeURIComponent(subject)
    + '&body=' + encodeURIComponent(lines.join('\r\n'));
}
function inquiry(mode, selected) {
  const docs = mode === 'docs';
  const title = docs ? '資料請求' : '導入相談';
  const topics = docs ? ['サービスの概要','画面と操作方法','導入までの流れ'] : ['現在の採用業務','導入後のサポート','複数サービスの利用'];
  openDialog('お問い合わせ', title);
  body.innerHTML = '<label for="inqSvc">サービス</label><select id="inqSvc">' + options
    + '<option value="all">まだ決めていない</option></select><label for="topic">'
    + (docs ? '資料で知りたいこと' : '相談したいこと') + '</label><select id="topic">'
    + topics.map(topic => '<option>' + topic + '</option>').join('') + '</select>'
    + '<div class="actions"><a class="btn blue" id="composeInquiry">'
    + (docs ? '資料請求のメールを作成' : '相談メールを作成') + '</a></div>'
    + '<p class="note mailRecipient">送信先　kiban@robottte.com</p>';
  const service = byId('inqSvc'), topic = byId('topic');
  service.value = selected;
  function updateMail() {
    const name = service.value === 'all' ? '未定' : services[Number(service.value)].name;
    byId('composeInquiry').href = composeMail(title + (name === '未定' ? '' : '（' + name + '）'),
      [docs ? 'サービスの資料を希望します。' : 'サービスの導入について相談を希望します。', '',
       'サービス：' + name, (docs ? '資料で知りたいこと：' : '相談したいこと：') + topic.value]);
  }
  service.onchange = topic.onchange = updateMail;
  updateMail();
  service.focus();
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-mode]');
  if(button)inquiry(button.dataset.mode,button.closest('#contact')?'all':String(active));
});
const menu=byId('menu'),nav=byId('mainnav');
function menuOpen(open){menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);menu.textContent=open?'閉じる ×':'メニュー ☰'}
menu.onclick=()=>menuOpen(!nav.classList.contains('open'));
nav.addEventListener('click',()=>menuOpen(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menuOpen(false);menu.focus()}});
const serviceSteps=[
  ['採用状況と競合の求人を調べる','求人原稿と応募までの手順を見直す','応募の件数を見て、次に直す箇所を決める'],
  ['求職者が働き方や条件を質問する','求人に書いてある内容をもとに答える','個別の相談を担当者へ引き継ぐ'],
  ['応募を受け付ける','希望条件と面接日時を確認する','担当者が内容を確認して面接へ進む'],
  ['職員が仕事や職場の悩みを話す','事務局が相談内容を聞いてフォローする','必要に応じて専門家につなぐ']
];

function syncCards(){document.querySelectorAll('.productInner').forEach((el,i)=>el.hidden=i!==active)}
function go(id){if(dialog.open)dialog.close();if(id==='home'){scrollTo(0,0)}else{const item=byId(id);if(item)window.scrollTo(0,window.scrollY+item.getBoundingClientRect().top-8)}}
document.addEventListener('click',e=>{
 const pick=e.target.closest('[data-pick]');
 if(pick){showService(Number(pick.dataset.pick));go('services');deckCards[active].focus({preventScroll:true});}
 const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();go(a.hash.slice(1));if(a.hash==='#productFacts')byId('productFacts').focus({preventScroll:true});}
});
showService(0,false);

choices.addEventListener('keydown',e=>{
 const button=e.target.closest('[data-service]');
 if(!button||!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
 e.preventDefault();const idx=e.key==='Home'?0:e.key==='End'?3:(Number(button.dataset.service)+(['ArrowLeft','ArrowUp'].includes(e.key)?3:1))%4;
 showService(idx);choices.children[idx].focus();
});
