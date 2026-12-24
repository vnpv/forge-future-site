import { NOINDEX, currentUser } from "../auth";

/** Сторінка керування учнями (лише admin): додати учня, скинути пароль, видалити. */
export const dynamic = "force-dynamic";

const PAGE = `<!doctype html><html lang="uk"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Учні · FOCUS</title><style>
:root{--bg:#111214;--panel:#1a1c20;--ink:#f1ede4;--muted:#9a978f;--line:#2b2e34;--accent:#dfff3c;--err:#ff9184;color-scheme:dark}
@media (prefers-color-scheme:light){:root{--bg:#f4f3ee;--panel:#fff;--ink:#16181c;--muted:#5d6068;--line:#d9d7cf;--accent:#5a7d00;--err:#b0362b;color-scheme:light}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;padding:20px 16px}
main{max-width:760px;margin:0 auto;display:grid;gap:18px}
a{color:var(--muted)}h1{font-size:20px;margin:0}
.card{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:16px;display:grid;gap:12px}
form{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;align-items:end}
label{display:grid;gap:5px;font-size:13px;color:var(--muted)}
input,select{font:inherit;padding:9px 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);min-width:0;width:100%}
input:focus,select:focus,button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
button{font:inherit;font-weight:600;padding:9px 12px;border:0;border-radius:8px;background:var(--accent);color:#14160a;cursor:pointer}
button.ghost{background:transparent;color:var(--ink);border:1px solid var(--line);font-weight:500}
table{width:100%;border-collapse:collapse;font-size:14px}td,th{text-align:left;padding:8px 6px;border-bottom:1px solid var(--line);vertical-align:middle}
.msg{padding:10px 12px;border-radius:8px;background:rgba(223,255,60,.12);font-size:14px;word-break:break-all}.msg.err{background:rgba(255,145,132,.12);color:var(--err)}
code{background:var(--bg);padding:2px 6px;border-radius:6px}
</style></head><body><main>
<div><a href="/focus">← До воркбуків</a><h1>Учні</h1></div>
<section class="card"><b>Один пароль для всіх учнів</b>
<span style="color:var(--muted);font-size:13px">Замінить паролі всіх учнів і стане паролем для нових. Партнерів і власника не чіпає.</span>
<form id="all"><label>Пароль (від 6 символів)<input name="password" autocomplete="new-password" required minlength="6"></label>
<button type="submit">Задати всім учням</button></form></section>
<section class="card"><b>Додати учня або скинути пароль</b>
<form id="f"><label>Пошта<input name="email" type="email" required></label>
<label>Ім'я<input name="name" placeholder="Як звати"></label>
<label>Напрям
<select name="track"><option value="business">Власна справа (свій проєкт чи бізнес)</option><option value="career">Старт кар'єри (портфоліо для першої роботи)</option></select></label>
<label>Потік<select name="cohort"><option value="2">Потік 2</option><option value="1">Потік 1</option><option value="">Без потоку</option></select></label>
<label>Пароль (порожньо = спільний)<input name="password" autocomplete="new-password"></label>
<button type="submit">Зберегти</button></form>
<div id="msg" hidden></div></section>
<section class="card"><b>Додати кількох одразу</b>
<span style="color:var(--muted);font-size:13px">По одному в рядку: Ім'я пошта. Наявним акаунтам пароль не змінюється, лише ставиться потік.</span>
<form id="bulk" style="grid-template-columns:1fr">
<label>Список<textarea name="list" rows="6" required placeholder="Полина polina@example.com" style="font:inherit;padding:9px 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);width:100%"></textarea></label>
<label>Потік<select name="cohort"><option value="1">Потік 1</option><option value="2">Потік 2</option></select></label>
<label>Пароль для нових (порожньо = спільний)<input name="password" autocomplete="new-password" minlength="6"></label>
<button type="submit">Створити акаунти</button></form></section>
<section class="card"><b>Список</b><div style="overflow-x:auto"><table><thead><tr><th>Ім'я</th><th>Пошта</th><th>Потік</th><th>Напрям</th><th></th></tr></thead><tbody id="rows"></tbody></table></div>
<span style="color:var(--muted);font-size:13px">Роботи учня: на головній сторінці вибери його зі списку «Учень».</span></section>
<script>
var $=function(i){return document.getElementById(i)};
function show(t,err){ var m=$('msg'); m.hidden=false; m.className='msg'+(err?' err':''); m.textContent=t; }
function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]}); }
function post(b){ return fetch('/focus/api/users',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()}); }
function load(){ fetch('/focus/api/users',{credentials:'same-origin'}).then(function(r){return r.json()}).then(function(d){
  $('rows').innerHTML=(d.students||[]).sort(function(a,b){return (a.cohort||9)-(b.cohort||9)}).map(function(s){ return '<tr><td>'+esc(s.name)+'</td><td>'+esc(s.email)+'</td><td><select data-cohort="'+esc(s.email)+'" aria-label="Потік">'+[['','—'],['1','1'],['2','2']].map(function(o){return '<option value="'+o[0]+'"'+(String(s.cohort||'')===o[0]?' selected':'')+'>'+(o[0]?o[1]:'немає')+'</option>'}).join('')+'</select></td><td>'+
    '<select data-track="'+esc(s.email)+'" aria-label="Напрям"><option value="business"'+(s.track==='business'?' selected':'')+'>Власна справа</option><option value="career"'+(s.track==='career'?' selected':'')+'>Старт карʼєри</option></select></td><td style="white-space:nowrap">'+
    '<button class="ghost" data-reset="'+esc(s.email)+'">Новий пароль</button> <button class="ghost" data-del="'+esc(s.email)+'">Видалити</button></td></tr>'; }).join('')||'<tr><td colspan="5" style="color:var(--muted)">Поки немає учнів</td></tr>';
  document.querySelectorAll('[data-del]').forEach(function(b){ b.onclick=function(){ if(!confirm('Видалити '+b.dataset.del+'? Відповіді в сховищі лишаться.')) return;
    fetch('/focus/api/users?email='+encodeURIComponent(b.dataset.del),{method:'DELETE',credentials:'same-origin'}).then(load); }; });
  document.querySelectorAll('[data-track]').forEach(function(sel){ sel.onchange=function(){ post({email:sel.dataset.track,track:sel.value}).then(function(d){ if(d.error) show(d.error,true); else show('Напрям змінено: '+d.email+'. Учень побачить свою версію воркбука при наступному відкритті.'); }); }; });
  document.querySelectorAll('[data-cohort]').forEach(function(sel){ sel.onchange=function(){ post({email:sel.dataset.cohort,cohort:Number(sel.value)||null}).then(function(d){ show(d.error||'Потік змінено: '+d.email, !!d.error); }); }; });
  document.querySelectorAll('[data-reset]').forEach(function(b){ b.onclick=function(){ if(!confirm('Видати новий пароль для '+b.dataset.reset+'? Старий перестане працювати.')) return;
    post({email:b.dataset.reset,reset:true}).then(function(d){ if(d.error) show(d.error,true); else show('Новий пароль для '+d.email+': '+d.password+' (покажу лише зараз)'); }); }; });
}); }
$('all').onsubmit=function(e){ e.preventDefault(); var fd=new FormData(e.target);
  if(!confirm('Замінити паролі всіх учнів? Старі перестануть працювати.')) return;
  post({setAll:true,password:fd.get('password')}).then(function(d){
    if(d.error){ show(d.error,true); return; }
    show('Пароль задано для учнів: '+d.changed+'. Нові отримають такий самий.'); e.target.reset(); }); };
$('f').onsubmit=function(e){ e.preventDefault(); var fd=new FormData(e.target);
  fetch('/focus/api/users',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:fd.get('email'),name:fd.get('name'),track:fd.get('track'),cohort:Number(fd.get('cohort'))||null,password:fd.get('password')})})
    .then(function(r){return r.json()}).then(function(d){
      if(d.error){ show(d.error,true); return; }
      show('Готово. Пошта: '+d.email+' · напрям: '+(d.track==='career'?'Старт карʼєри':'Власна справа')+' · '+(d.password?'пароль: '+d.password+' (покажу лише зараз, передай учню)':'пароль без змін')); e.target.reset(); load(); }); };
$('bulk').onsubmit=function(e){ e.preventDefault(); var fd=new FormData(e.target);
  var rows=String(fd.get('list')).split('\\n').map(function(l){ var m=l.match(/[^\\s,;<>]+@[^\\s,;<>]+/); return m?{email:m[0],name:l.replace(m[0],'').replace(/[,;<>|]/g,' ').trim()}:null; }).filter(Boolean);
  if(!rows.length){ show('У списку немає жодної пошти',true); return; }
  post({bulk:rows,cohort:Number(fd.get('cohort')),password:fd.get('password')}).then(function(d){
    if(d.error){ show(d.error,true); return; }
    show('Створено: '+d.added.length+' · вже були: '+d.kept.length+(d.bad.length?' · не розпізнано: '+d.bad.join(', '):'')); e.target.reset(); load(); }); };
load();
</script></main></body></html>`;

export async function GET(request: Request) {
  const me = await currentUser(request);
  if (!me || me.role !== "admin" || me.partner) return new Response(null, { status: 303, headers: { ...NOINDEX, Location: "/focus" } });
  return new Response(PAGE, { headers: { ...NOINDEX, "Content-Type": "text/html; charset=utf-8" } });
}
