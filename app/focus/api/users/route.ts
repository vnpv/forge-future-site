import { NOINDEX, currentUser, loadStudents, makeStudent, newPassword, normTrack, saveStudents } from "../../auth";
import { readText, storageReady, writeText } from "../../store";

/** Керування учнями (лише admin): список, додати/скинути пароль, видалити. */
export const dynamic = "force-dynamic";
const err = (m: string, status: number) => Response.json({ error: m }, { status, headers: NOINDEX });
const MIN_STUDENT = 6;
/** Спільний пароль учнів: задає admin у /focus/admin, лежить у приватному сховищі, а не в коді. */
const SETTINGS = "focus/settings.json";
const sharedPassword = async () => {
  try {
    return String((JSON.parse((await readText(SETTINGS, true)) ?? "{}") as { studentPassword?: string }).studentPassword ?? "");
  } catch {
    return "";
  }
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function admin(request: Request) {
  const me = await currentUser(request);
  return me && me.role === "admin" && !me.partner ? me : null;
}

export async function GET(request: Request) {
  if (!(await admin(request))) return err("Немає доступу", 403);
  const list = (await loadStudents(true)).map((s) => ({ email: s.email, name: s.name, track: normTrack(s.track), partner: Boolean(s.partner), cohort: s.cohort ?? null, createdAt: s.createdAt }));
  return Response.json({ students: list }, { headers: NOINDEX });
}

/**
 * { email, name?, track?, password?, reset? }:
 *  • { setAll:true, password } ставить один пароль усім учням (не партнерам) і робить його паролем за замовчуванням;
 *  • нового учня створює з паролем (заданим або згенерованим; повертається один раз);
 *  • { bulk:[{email,name}], password, cohort } додає кількох одним записом; наявним пароль не чіпає, лише ставить потік.
 *  • існуючому змінює ім'я/напрям без зміни пароля, а пароль скидає лише з password або reset:true.
 */
export async function POST(request: Request) {
  if (!(await admin(request))) return err("Немає доступу", 403);
  if (!storageReady()) return err("Сховище не підключене", 503);
  const body = (await request.json().catch(() => ({}))) as { email?: string; name?: string; password?: string; track?: string; reset?: boolean; partner?: boolean; cohort?: number | null; bulk?: { email?: string; name?: string }[]; setAll?: boolean };
  const cohort = body.cohort === 1 || body.cohort === 2 ? body.cohort : undefined;
  if (body.setAll) {
    const password = String(body.password ?? "").trim();
    if (password.length < MIN_STUDENT) return err(`Пароль має бути не коротший за ${MIN_STUDENT} символів`, 400);
    let changed = 0;
    const next = (await loadStudents(true)).map((s) => {
      if (s.partner) return s;
      changed++;
      const { salt, hash } = makeStudent(s.email, s.name, password);
      return { ...s, salt, hash };
    });
    await saveStudents(next);
    await writeText(SETTINGS, JSON.stringify({ studentPassword: password }), "application/json");
    return Response.json({ ok: true, changed }, { headers: NOINDEX });
  }
  if (Array.isArray(body.bulk)) {
    const password = String(body.password ?? "").trim() || (await sharedPassword());
    if (password.length < MIN_STUDENT) return err(`Пароль має бути не коротший за ${MIN_STUDENT} символів`, 400);
    let list = await loadStudents(true);
    const added: string[] = [], kept: string[] = [], bad: string[] = [];
    for (const row of body.bulk.slice(0, 50)) {
      const mail = String(row.email ?? "").trim().toLowerCase();
      if (!EMAIL.test(mail)) { bad.push(mail); continue; }
      const prev = list.find((s) => s.email === mail);
      if (prev) { kept.push(mail); if (cohort) list = list.map((s) => (s.email === mail ? { ...s, cohort } : s)); continue; }
      list = [...list, { ...makeStudent(mail, String(row.name ?? "").trim() || mail.split("@")[0], password), ...(cohort ? { cohort } : {}) }];
      added.push(mail);
    }
    await saveStudents(list);
    return Response.json({ ok: true, added, kept, bad }, { headers: NOINDEX });
  }
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return err("Невірна пошта", 400);
  const students = await loadStudents(true);
  const old = students.find((s) => s.email === email);
  const name = String(body.name ?? "").trim() || old?.name || email.split("@")[0];
  const track = normTrack(body.track ?? old?.track);
  const stream = body.cohort === undefined ? old?.cohort : cohort;
  if (old && !body.password && !body.reset) {
    await saveStudents(students.map((s) => (s.email === email ? { ...s, name, track, cohort: stream, ...(body.partner !== undefined ? { partner: body.partner || undefined } : {}) } : s)));
    return Response.json({ ok: true, email, name, track }, { headers: NOINDEX });
  }
  const partner = body.partner ?? old?.partner ?? false;
  const password = String(body.password ?? "").trim() || (!partner && (await sharedPassword())) || newPassword();
  // партнер пише в стан власника, тому йому довший пароль
  const min = partner ? 8 : MIN_STUDENT;
  if (password.length < min) return err(`Пароль має бути не коротший за ${min} символів`, 400);
  const next = { ...makeStudent(email, name, password, track, partner), ...(stream ? { cohort: stream } : {}) };
  await saveStudents([...students.filter((s) => s.email !== email), old ? { ...next, createdAt: old.createdAt } : next]);
  return Response.json({ ok: true, email, name, track, password }, { headers: NOINDEX });
}

export async function DELETE(request: Request) {
  if (!(await admin(request))) return err("Немає доступу", 403);
  const email = (new URL(request.url).searchParams.get("email") ?? "").toLowerCase();
  const students = await loadStudents(true);
  if (!students.some((s) => s.email === email)) return err("Учня не знайдено", 404);
  await saveStudents(students.filter((s) => s.email !== email));
  return Response.json({ ok: true }, { headers: NOINDEX });
}
