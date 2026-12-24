import { NOINDEX, currentUser } from "../auth";

/**
 * forge-future.com/focus/talks: підготовка розмов з людьми (домашка «Перші гроші»).
 * Гіпотези за структурою «кому важко · що саме · коли · в якій ситуації», питання під кожну гіпотезу.
 * Дані лежать у стані воркбука b=talks (той самий /focus/api/state). ?as=<email>: перегляд адміном.
 */
export const dynamic = "force-dynamic";

const CSS = `
:root{--bg:#111214;--panel:#1a1c20;--panel2:#212429;--ink:#f1ede4;--muted:#a19e96;--line:#2e3138;--accent:#5EE0D0;--warn:#ffd08a;--err:#ff9184;color-scheme:dark}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:var(--accent)}
.top{position:sticky;top:0;z-index:5;background:rgba(17,18,20,.95);border-bottom:1px solid var(--line)}
.top>div{max-width:860px;margin:0 auto;padding:10px 16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.logo{display:flex;gap:8px;align-items:center;font-weight:800;letter-spacing:.02em}
.right{margin-left:auto;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:14px;color:var(--muted)}
main{max-width:860px;margin:0 auto;padding:20px 16px 90px;display:grid;gap:18px}
h1{font-size:clamp(24px,5vw,34px);line-height:1.15;margin:0}
h2{font-size:19px;margin:0}
p{margin:0}
.lead{color:var(--muted)}
.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}
.step{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px}
.step b{display:block;color:var(--accent);font-size:13px}
.formula{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.formula span{background:var(--panel2);border-radius:8px;padding:8px;text-align:center;font-weight:700;font-size:14px;border-bottom:3px solid var(--accent)}
@media(max-width:560px){.formula{grid-template-columns:1fr 1fr}}
.tips{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}
.tip{border-radius:12px;padding:12px 14px;border:1px solid var(--line);background:var(--panel)}
.tip ul{margin:6px 0 0;padding-left:18px}
.ok b{color:var(--accent)}.no b{color:var(--err)}
.tabs{display:flex;gap:6px;flex-wrap:wrap}
button,select,input,textarea{font:inherit;color:var(--ink)}
button{cursor:pointer;border:1px solid var(--line);background:transparent;border-radius:10px;padding:8px 13px}
button:focus-visible,summary:focus-visible,a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
button.on{border-color:var(--accent);background:rgba(94,224,208,.14);font-weight:700}
button.primary{background:var(--accent);color:#0c1a18;border-color:var(--accent);font-weight:700}
button.small{font-size:13px;padding:4px 9px;color:var(--muted)}
input,textarea,select{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:10px 12px}
textarea{resize:vertical;min-height:44px;field-sizing:content}
input:focus,textarea:focus,select:focus{outline:2px solid var(--accent);outline-offset:0;border-color:transparent}
::placeholder{color:#6f6d68}
label{display:grid;gap:5px;font-size:13px;color:var(--muted);min-width:0}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px;display:grid;gap:14px}
.grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
.seg{display:flex;gap:6px;flex-wrap:wrap}
.hyp{background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:14px;display:grid;gap:12px}
.hhead{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.num{width:28px;height:28px;border-radius:50%;background:var(--accent);color:#0c1a18;font-weight:800;display:grid;place-items:center;flex:none}
.hhead .acts{margin-left:auto;display:flex;gap:4px}
.say{border-left:3px solid var(--accent);padding:4px 10px;font-weight:600}
.say.empty{color:var(--muted);font-weight:400;border-color:var(--line)}
.q{display:flex;gap:8px;align-items:flex-start}
.q i{font-style:normal;color:var(--accent);font-weight:800;padding-top:10px}
details{border-top:1px solid var(--line);padding-top:8px}
summary{cursor:pointer;color:var(--muted);font-size:14px}
details>div{display:grid;gap:10px;margin-top:10px}
.todo{border:1px dashed var(--line);border-radius:12px;padding:12px 14px;font-size:14px}
.todo ul{margin:6px 0 0;padding:0;list-style:none}
.todo li::before{content:"○ ";color:var(--warn)}
.todo li.done{color:var(--muted)}.todo li.done::before{content:"✓ ";color:var(--accent)}
.badge{font-size:12px;border-radius:999px;border:1px solid var(--line);padding:2px 9px;color:var(--muted)}
.ex h3{margin:0;font-size:17px}
.ex ul{margin:4px 0 0;padding-left:20px}
.save{position:fixed;right:12px;bottom:12px;display:flex;gap:8px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:6px 8px 6px 14px;font-size:13px;box-shadow:0 6px 20px rgba(0,0,0,.4);max-width:calc(100vw - 24px)}
.view{background:var(--accent);color:#0c1a18;font-weight:700;border-radius:10px;padding:9px 12px}
.embed .top{display:none}
`;

const JS = String.raw`
(function(){
var DEADLINE='субота 26.12, 11:00';
var $=function(i){return document.getElementById(i)};
var Q=new URLSearchParams(location.search);
var AS=(Q.get('as')||'').toLowerCase();
var EMBED=Q.has('embed');
if(EMBED) document.documentElement.className='embed';
var URL_='/focus/api/state?b=talks&v=main'+(AS?'&as='+encodeURIComponent(AS):'');
var S={me:null,talks:[],tab:'ex',rev:0,dirty:false,busy:false,blocked:false,loaded:false}, timer=null, LK='';

var EX=[
 {name:'Катя, мама дворічної дитини',type:'mom',when:'четвер, вживу',hyps:[
  {who:'мамі дворічної дитини',what:'спокійно приготувати вечерю',when:'увечері',sit:'дитина не грається сама',qs:['Як минув учорашній вечір із дитиною?','Що було найскладніше, поки ви готували?']},
  {who:'мамі дворічної дитини',what:'відірвати дитину від мультиків',when:'перед сном',sit:'треба вимкнути, а дитина не хоче',qs:['Як це було востаннє?','Що ви вже пробували, щоб вимкнути без сліз?']},
  {who:'мамі, яка весь день удома сама',what:'зрозуміти, що безпечно вмикати',when:'вдень, коли треба 20 хвилин',sit:'мультиків тисячі, а переглядати ніколи',qs:['Що дитина дивилась востаннє? Хто це вибрав?','Чи платили ви за щось дитяче: підписку, застосунок?']}]},
 {name:'Сергій, власник інтернет-магазину товарів для саду',type:'biz',when:'четвер, онлайн',hyps:[
  {who:'власнику невеликого інтернет-магазину',what:'отримувати нових покупців',when:'у сезон',sit:'реклама дорога, а без неї не знаходять',qs:['Звідки прийшли покупці минулого тижня?','Скільки витратили на рекламу і що вона дала?']},
  {who:'власнику, який сам пакує замовлення',what:'встигати відповідати покупцям',when:'увечері та у вихідні',sit:'повідомлень багато, а руки зайняті',qs:['Як минув учорашній день із замовленнями?','Коли востаннє покупець не дочекався відповіді?']},
  {who:'магазину з сотнями товарів',what:'показати, як товар виглядає і працює',when:'коли приїжджає нова партія',sit:'відео й фото знімати нікому',qs:['Як робили останнє відео? Хто, скільки часу, за скільки?','Як показали останній новий товар?']}]}
];

function el(t,a,kids){ var e=document.createElement(t); a=a||{}; Object.keys(a).forEach(function(k){ if(k==='text') e.textContent=a[k]; else if(k.slice(0,2)==='on') e[k]=a[k]; else e.setAttribute(k,a[k]); }); (kids||[]).forEach(function(c){ if(c) e.appendChild(c); }); return e; }
function uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function newHyp(){ return {id:uid(),who:'',what:'',when:'',sit:'',qs:['',''],res:'',note:''}; }
function newTalk(){ return {id:uid(),name:'',type:'',when:'',hyps:[newHyp(),newHyp(),newHyp()]}; }
function filled(s){ return !!(s&&s.trim()); }
function low(s){ return s.trim().replace(/[.!?,;]+$/,''); }
function sentence(h){ if(!filled(h.who)&&!filled(h.what)) return ''; return low(h.who||'…').replace(/^./,function(c){return c.toUpperCase()})+' важко '+low(h.what||'…')+(filled(h.when)?' '+low(h.when):'')+(filled(h.sit)?', коли '+low(h.sit).replace(/^коли\s+/i,''):'')+'.'; }
function typeName(t){ return t==='biz'?'Бізнес':t==='mom'?'Батьки':'не обрано'; }
function checks(t){
  var full=t.hyps.filter(function(h){ return filled(h.who)&&filled(h.what)&&filled(h.when)&&filled(h.sit); });
  return [['Імʼя людини та хто вона',filled(t.name)],['Обрано: бізнес чи батьки',!!t.type],['Коли й як зустрічаєтесь',filled(t.when)],
    ['Мінімум 3 гіпотези з усіма 4 частинами',full.length>=3],['Під кожною гіпотезою мінімум 2 питання',full.length>0&&full.every(function(h){ return h.qs.filter(filled).length>=2; })]];
}
function ready(t){ return checks(t).every(function(c){return c[1]}); }

/* ---------- збереження ---------- */
function status(t,bad){ var s=$('st'); if(!s) return; s.textContent=t; s.style.color=bad?'var(--warn)':''; }
function local(){ try{ if(!AS&&LK) localStorage.setItem(LK,JSON.stringify({rev:S.rev,dirty:S.dirty,talks:S.talks})); }catch(e){} }
function changed(){ if(AS) return; S.dirty=true; local(); status('Є незбережені зміни'); clearTimeout(timer); timer=setTimeout(save,30000); progress(); }
function save(){
  clearTimeout(timer);
  if(AS||S.blocked||!S.loaded||!S.dirty) return;
  if(S.busy){ timer=setTimeout(save,3000); return; }
  S.busy=true; S.dirty=false; status('Зберігаю…');
  fetch(URL_,{method:'PUT',credentials:'same-origin',keepalive:true,headers:{'Content-Type':'application/json','If-Match':String(S.rev)},body:JSON.stringify({talks:JSON.stringify(S.talks)})}).then(function(r){
    S.busy=false;
    if(r.status===409){ S.blocked=true; status('Відкрито деінде: онови сторінку',true); return; }
    if(r.status===401){ S.blocked=true; S.dirty=true; local(); status('Увійди знову, зміни на пристрої',true); return; }
    if(!r.ok) throw new Error(r.status);
    S.rev=Number(r.headers.get('X-Rev'))||S.rev; local(); status('Збережено ✓'); if(S.dirty) timer=setTimeout(save,5000);
  }).catch(function(){ S.busy=false; S.dirty=true; local(); status('Не зберіглось, повторю',true); timer=setTimeout(save,30000); });
}

/* ---------- малювання ---------- */
function field(label,value,ph,on,area){
  var i=el(area?'textarea':'input',{placeholder:ph,rows:'1'}); i.value=value||''; if(AS) i.readOnly=true;
  i.oninput=function(){ on(i.value); changed(); };
  return el('label',{},[el('span',{text:label}),i]);
}
function tabs(){
  var box=$('tabs'); box.innerHTML='';
  function tab(id,name){ var b=el('button',{type:'button',text:name,onclick:function(){ S.tab=id; render(); }}); if(S.tab===id) b.className='on'; box.appendChild(b); }
  tab('ex','Приклади');
  S.talks.forEach(function(t,n){ tab(t.id,(ready(t)?'✓ ':'')+'Розмова '+(n+1)+(filled(t.name)?': '+t.name.split(/[ ,]/)[0]:'')); });
  if(!AS) box.appendChild(el('button',{type:'button',class:'primary',text:'+ Додати розмову',onclick:function(){ var t=newTalk(); S.talks.push(t); S.tab=t.id; changed(); render(); window.scrollTo({top:$('tabs').offsetTop-70,behavior:'smooth'}); }}));
}
function progress(){
  var t=S.talks.filter(function(x){return x.id===S.tab})[0];
  var box=$('todo');
  var biz=S.talks.some(function(x){return x.type==='biz'}), mom=S.talks.some(function(x){return x.type==='mom'});
  $('sum').textContent='Розмов: '+S.talks.length+' · готових: '+S.talks.filter(ready).length+' · бізнес '+(biz?'✓':'немає')+' · батьки '+(mom?'✓':'немає');
  if(!box||!t) return; box.innerHTML='';
  box.appendChild(el('b',{text:ready(t)?'Цю розмову підготовлено ✓':'Що ще дозаповнити'}));
  box.appendChild(el('ul',{},checks(t).map(function(c){ return el('li',{class:c[1]?'done':'',text:c[0]}); })));
}
function hypCard(t,h,n){
  var say=el('div',{class:'say'});
  function upd(){ var s=sentence(h); say.textContent=s||'Тут збереться твоя гіпотеза одним реченням'; say.className='say'+(s?'':' empty'); }
  function f(k,label,ph){ return field(label,h[k],ph,function(v){ h[k]=v; upd(); },true); }
  function move(d){ var j=n+d; if(j<0||j>=t.hyps.length) return; t.hyps.splice(j,0,t.hyps.splice(n,1)[0]); changed(); render(); }
  var acts=AS?null:el('div',{class:'acts'},[
    el('button',{type:'button',class:'small',text:'↑','aria-label':'Вище в пріоритеті',onclick:function(){move(-1)}}),
    el('button',{type:'button',class:'small',text:'↓','aria-label':'Нижче в пріоритеті',onclick:function(){move(1)}}),
    el('button',{type:'button',class:'small',text:'Видалити',onclick:function(){ if(confirm('Видалити гіпотезу '+(n+1)+' разом із питаннями?')){ t.hyps.splice(n,1); changed(); render(); } }})]);
  var qs=el('div',{},h.qs.map(function(q,i){
    var w=field('Питання '+(i+1),q,i?'Напр.: Як це було востаннє?':'Напр.: Як минув учорашній вечір?',function(v){ h.qs[i]=v; },true);
    w.style.flex='1'; return el('div',{class:'q'},[w]); }));
  qs.style.display='grid'; qs.style.gap='8px';
  var res=el('select',{}); [['','Ще не питав(ла)'],['yes','Підтвердилась: є реальний випадок'],['maybe','Неясно, треба ще спитати'],['no','Не підтвердилась']].forEach(function(o){ res.appendChild(el('option',{value:o[0],text:o[1]})); });
  res.value=h.res||''; res.disabled=!!AS; res.onchange=function(){ h.res=res.value; changed(); };
  var after=el('details',{},[el('summary',{text:'Після розмови: що почув(ла)'}),el('div',{},[
    el('label',{},[el('span',{text:'Гіпотеза'}),res]),
    field('Слова людини, як були сказані',h.note,'Запиши цитату, а не свій висновок',function(v){ h.note=v; },true)])]);
  if(filled(h.note)||h.res) after.open=true;
  upd();
  return el('div',{class:'hyp'},[
    el('div',{class:'hhead'},[el('span',{class:'num',text:String(n+1)}),el('b',{text:n?'Гіпотеза':'Гіпотеза, найгостріша'}),acts]),
    el('div',{class:'grid2'},[f('who','Кому важко','Напр.: мамі дворічної дитини'),f('what','Що саме','Напр.: спокійно приготувати вечерю'),f('when','Коли','Напр.: увечері'),f('sit','В якій ситуації','Напр.: дитина не грається сама')]),
    say,
    el('b',{text:'Питання під цю гіпотезу'}),qs,
    AS?null:el('div',{},[el('button',{type:'button',class:'small',text:'+ ще питання',onclick:function(){ h.qs.push(''); changed(); render(); }})]),
    after]);
}
function talkView(t,n){
  var types=el('div',{class:'seg'},[['biz','Бізнес'],['mom','Батьки']].map(function(p){ var b=el('button',{type:'button',text:p[1],onclick:function(){ if(AS) return; t.type=p[0]; changed(); render(); }}); if(t.type===p[0]) b.className='on'; return b; }));
  var head=el('div',{class:'card'},[
    el('h2',{text:'Розмова '+(n+1)}),
    el('div',{},[el('p',{class:'lead',text:'З ким говориш?'}),types]),
    el('div',{class:'grid2'},[
      field('Імʼя та хто ця людина',t.name,'Напр.: Олена, мама 3-річного',function(v){ t.name=v; }),
      field('Коли і як зустрічаєтесь',t.when,'Напр.: чт 17:00, онлайн',function(v){ t.when=v; })]),
    el('div',{class:'todo',id:'todo'})]);
  var list=t.hyps.map(function(h,i){ return hypCard(t,h,i); });
  var tail=AS?null:el('div',{class:'seg'},[
    t.hyps.length<5?el('button',{type:'button',text:'+ Додати гіпотезу',onclick:function(){ t.hyps.push(newHyp()); changed(); render(); }}):null,
    el('button',{type:'button',class:'small',text:'Видалити всю розмову',onclick:function(){ if(confirm('Видалити розмову '+(n+1)+'?')){ S.talks.splice(n,1); S.tab='ex'; changed(); render(); } }})]);
  return [head].concat(list,[tail]);
}
function exView(){
  return EX.map(function(x){
    return el('div',{class:'card ex'},[
      el('div',{class:'hhead'},[el('span',{class:'badge',text:'Приклад · '+typeName(x.type)}),el('h3',{text:x.name}),el('span',{class:'badge',text:x.when})])
    ].concat(x.hyps.map(function(h,i){
      return el('div',{class:'hyp'},[
        el('div',{class:'hhead'},[el('span',{class:'num',text:String(i+1)}),el('b',{text:sentence(h)})]),
        el('div',{class:'grid2'},[['Кому важко',h.who],['Що саме',h.what],['Коли',h.when],['В якій ситуації',h.sit]].map(function(p){ return el('label',{},[el('span',{text:p[0]}),el('span',{text:p[1],style:'color:var(--ink);font-size:15px'})]); })),
        el('div',{},[el('b',{text:'Питання'}),el('ul',{},h.qs.map(function(q){ return el('li',{text:q}); }))])]);
    })));
  });
}
function render(){
  tabs();
  var box=$('body'); box.innerHTML='';
  var i=S.talks.map(function(t){return t.id}).indexOf(S.tab);
  if(i<0) S.tab='ex';
  (i<0?exView():talkView(S.talks[i],i)).forEach(function(n){ if(n) box.appendChild(n); });
  if(i<0&&!AS&&!S.talks.length) box.appendChild(el('div',{},[el('button',{type:'button',class:'primary',text:'Подивився(лась)? Додай свою першу розмову',onclick:function(){ var t=newTalk(); S.talks.push(t); S.tab=t.id; changed(); render(); window.scrollTo(0,0); }})]));
  progress();
}

/* ---------- старт ---------- */
function fail(t){ $('body').innerHTML=''; $('body').appendChild(el('div',{class:'card',text:t})); }
Promise.all([fetch('/focus/api/books',{credentials:'same-origin'}).then(function(r){return r.json()}),
  fetch(URL_,{credentials:'same-origin'}).then(function(r){ if(!r.ok) throw new Error(r.status); S.rev=Number(r.headers.get('X-Rev'))||0; return r.json(); })])
.then(function(a){
  var d=a[0]; if(!d.me) throw new Error('me');
  S.me=d.me; S.loaded=true; LK='fft:'+d.me.email;
  try{ S.talks=JSON.parse(a[1].talks||'[]'); }catch(e){ S.talks=[]; }
  if(!AS){ try{ var l=JSON.parse(localStorage.getItem(LK)||'null'); if(l&&l.dirty&&l.rev===S.rev){ S.talks=l.talks; S.dirty=true; timer=setTimeout(save,2000); } }catch(e){} }
  $('who').textContent=d.me.name||d.me.email;
  if(!EMBED&&d.me.role==='admin'&&(d.students||[]).length){
    var sel=$('pick'); sel.hidden=false; sel.appendChild(el('option',{value:'',text:'Мої розмови'}));
    [1,2,null].forEach(function(c){ var list=d.students.filter(function(s){return (s.cohort||null)===c}); if(!list.length) return;
      sel.appendChild(el('optgroup',{label:c?'Потік '+c:'Без потоку'},list.map(function(s){ return el('option',{value:s.email,text:s.name}); }))); });
    sel.value=AS; sel.onchange=function(){ location.href='/focus/talks'+(sel.value?'?as='+encodeURIComponent(sel.value):''); };
  }
  if(AS){ var who=(d.students||[]).filter(function(s){return s.email===AS})[0]; var v=$('view'); v.hidden=EMBED; v.textContent='Перегляд: '+(who?who.name:AS)+', лише читання'; $('save').hidden=true; if(S.talks.length) S.tab=S.talks[0].id; }
  else if(S.talks.length) S.tab=S.talks[0].id;
  $('deadline').textContent=DEADLINE;
  render();
}).catch(function(){ fail('Не вдалося завантажити. Онови сторінку, а якщо не допоможе, увійди знову.'); });
$('saveBtn').onclick=function(){ if(!S.dirty&&!S.busy) status('Збережено ✓'); save(); };
document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='hidden') save(); });
window.addEventListener('pagehide',save);
})();
`;

const PAGE = `<!doctype html><html lang="uk"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Розмови з людьми · Forge Future</title><style>${CSS}</style></head><body>
<div class="top"><div>
  <span class="logo"><svg width="20" height="18" viewBox="0 0 20 18" aria-hidden="true"><path d="M10 0 20 18H0z" fill="#5EE0D0"/></svg>Forge Future</span>
  <div class="right"><select id="pick" hidden aria-label="Чиї розмови" style="width:auto"></select><span id="who"></span><a href="/focus">Воркбуки</a><a href="/focus?logout=1">Вийти</a></div>
</div></div>
<main>
  <div id="view" class="view" hidden></div>
  <h1>Розмови з людьми</h1>
  <p class="lead">Домашка тижня 2. Дедлайн: <b id="deadline"></b>. Говориш з людьми з обох напрямів: і бізнес, і батьки.</p>
  <div class="steps">
    <div class="step"><b>Крок 1</b>Подивись приклади</div>
    <div class="step"><b>Крок 2</b>Додай розмову: хто людина і коли зустрічаєтесь</div>
    <div class="step"><b>Крок 3</b>Запиши 3-5 гіпотез, найгостріша перша</div>
    <div class="step"><b>Крок 4</b>Під кожну гіпотезу свої питання</div>
  </div>
  <div class="formula" aria-label="Структура гіпотези"><span>Кому важко</span><span>Що саме</span><span>Коли</span><span>В якій ситуації</span></div>
  <div class="tips">
    <div class="tip ok"><b>Питай про те, що вже було</b><ul><li>Як минув учорашній вечір?</li><li>Як робили останнє відео?</li><li>Що вже пробували?</li></ul></div>
    <div class="tip no"><b>Так не питай</b><ul><li>Вам було б цікаво таке?</li><li>Ви б це купили?</li><li>Вам же складно з цим, правда?</li></ul></div>
  </div>
  <p class="lead" id="sum"></p>
  <nav class="tabs" id="tabs" aria-label="Розмови"></nav>
  <div id="body" style="display:grid;gap:14px"><div class="card">Завантажую…</div></div>
</main>
<div class="save" id="save"><span id="st">Зберігається само</span><button type="button" class="primary" id="saveBtn">Зберегти</button></div>
<script>${JS}</script></body></html>`;

export async function GET(request: Request) {
  const me = await currentUser(request);
  if (!me) return new Response(null, { status: 303, headers: { ...NOINDEX, Location: "/focus" } });
  // окремої сторінки немає: розмови відкриваються вкладкою всередині кабінету /focus
  if (!new URL(request.url).searchParams.has("embed"))
    return new Response(null, { status: 303, headers: { ...NOINDEX, Location: "/focus#talks" } });
  return new Response(PAGE, { headers: { ...NOINDEX, "Content-Type": "text/html; charset=utf-8" } });
}
