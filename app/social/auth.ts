import { NOINDEX, adminUsers, ingestAuthorized, safeEqual } from "../focus/auth";

/**
 * CRM «Соціальний капітал» (forge-future.com/social): лише власник.
 * Логін і пароль — ті самі, що для /focus (env FOCUS_USERS або власник з MIDGARD_USERS). Сесія — підписаний cookie на 30 днів.
 * Персональні дані людей лежать у приватному Blob (social/*.json), не в цьому публічному репозиторії.
 */
export { NOINDEX, ingestAuthorized };
export const COOKIE = "social_session";
export const MAX_AGE = 60 * 60 * 24 * 30;

const secret = () => (process.env.MIDGARD_SESSION_SECRET ?? "").trim() || (process.env.FOCUS_USERS ?? "").trim() || (process.env.MIDGARD_USERS ?? "").trim();

async function sign(payload: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode("social:" + secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/[+/=]/g, (c) => ({ "+": "-", "/": "_", "=": "" })[c]!);
}

export function verifyOwner(email: string, password: string) {
  const e = email.trim().toLowerCase();
  return adminUsers().some((u) => safeEqual(u.email, e) && safeEqual(u.pass, password)) ? e : null;
}

export async function makeSession(email: string) {
  const payload = `${encodeURIComponent(email)}.${Math.floor(Date.now() / 1000) + MAX_AGE}`;
  return `${payload}.${await sign(payload)}`;
}

/** Пошта власника з дійсного cookie або null. */
export async function owner(request: Request): Promise<string | null> {
  if (!secret()) return null;
  const raw = (request.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(COOKIE + "="));
  if (!raw) return null;
  const parts = raw.slice(COOKIE.length + 1).split(".");
  const sig = parts.pop(), exp = parts.pop(), enc = parts.join(".");
  if (!enc || !exp || !sig || Number(exp) < Date.now() / 1000) return null;
  if (!safeEqual(sig, await sign(`${enc}.${exp}`))) return null;
  const email = decodeURIComponent(enc);
  return adminUsers().some((u) => u.email === email) ? email : null;
}

export const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...NOINDEX, "Content-Type": "application/json", ...extra } });
