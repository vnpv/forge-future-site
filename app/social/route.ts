import { COOKIE, MAX_AGE, NOINDEX, makeSession, owner, verifyOwner } from "./auth";
import { APP_HTML } from "./page-html";

/**
 * forge-future.com/social — CRM «Соціальний капітал» Івана.
 * page-html.ts генерується з agents/social_capital/site/app.html (CEO OS) скриптом build_page.py — не редагувати вручну.
 */
export const dynamic = "force-dynamic";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const html = (body: string, status = 200) => new Response(body, { status, headers: { ...NOINDEX, "Content-Type": "text/html; charset=utf-8" } });

function loginPage(error = "", email = "") {
  return `<!doctype html><html lang="uk"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Вхід · Social</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600&family=Unbounded:wght@500;600&display=swap" rel="stylesheet">
<style>
:root{--bg:#111214;--panel:#17181b;--ink:#f1ede4;--muted:#8e8a80;--line:#2a2c31;--acc:#5ee0d0;--err:#ff9184;color-scheme:dark}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px 16px;background:radial-gradient(1200px 600px at 80% -10%,rgba(94,224,208,.12),transparent),var(--bg);color:var(--ink);font:15px/1.5 Onest,system-ui,sans-serif}
.card{width:100%;max-width:380px;background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:32px 28px;display:grid;gap:18px}
.logo{display:flex;align-items:center;gap:10px;font:600 13px Unbounded,sans-serif;letter-spacing:.08em;text-transform:uppercase}
.tri{width:20px;height:18px;background:var(--acc);clip-path:polygon(50% 0,100% 100%,0 100%)}
h1{margin:0;font:600 26px/1.1 Unbounded,sans-serif}.sub{margin:6px 0 0;color:var(--muted);font-size:14px}
label{display:grid;gap:6px;font-size:13.5px;color:var(--muted)}
input{font:inherit;font-size:16px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink)}
input:focus{outline:2px solid var(--acc);outline-offset:1px}
button{font:inherit;font-weight:600;padding:13px;border:0;border-radius:12px;background:var(--acc);color:#0b1412;cursor:pointer}
.err{background:rgba(255,145,132,.12);color:var(--err);border-radius:10px;padding:10px 12px;font-size:13.5px}
</style></head><body>
<form class="card" method="post" action="/social">
  <div class="logo"><span class="tri"></span>Forge Future</div>
  <div><h1>Соціальний капітал</h1><p class="sub">Партнери, люди й знайомства. Вхід лише для власника.</p></div>
  ${error ? `<div class="err" role="alert">${esc(error)}</div>` : ""}
  <label for="email">Електронна пошта<input id="email" name="email" type="email" autocomplete="username" required value="${esc(email)}"></label>
  <label for="password">Пароль<input id="password" name="password" type="password" autocomplete="current-password" required></label>
  <button type="submit">Увійти</button>
</form></body></html>`;
}

export async function GET(request: Request) {
  if (new URL(request.url).searchParams.has("logout"))
    return new Response(null, { status: 303, headers: { ...NOINDEX, Location: "/social", "Set-Cookie": `${COOKIE}=; Path=/social; Max-Age=0; HttpOnly; Secure; SameSite=Lax` } });
  if (!(await owner(request))) return html(loginPage());
  return html(APP_HTML);
}

export async function POST(request: Request) {
  let email = "", password = "";
  try {
    const form = await request.formData();
    email = String(form.get("email") ?? "").trim();
    password = String(form.get("password") ?? "");
  } catch {}
  const me = verifyOwner(email, password);
  if (!me) {
    await new Promise((r) => setTimeout(r, 800));
    return html(loginPage("Невірна електронна пошта або пароль.", email), 401);
  }
  return new Response(null, {
    status: 303,
    headers: { ...NOINDEX, Location: "/social", "Set-Cookie": `${COOKIE}=${await makeSession(me)}; Path=/social; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax` },
  });
}
