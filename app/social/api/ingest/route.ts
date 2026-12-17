import { ingestAuthorized, json } from "../../auth";
import { FILES, applyChanges, readText, storageReady, writeText, type Change } from "../../store";

export const dynamic = "force-dynamic";

/**
 * Конвеєр CEO OS (agents/social_capital/push_site.py):
 *   PUT  ?f=base|photos  — замінити автоматичні дані (JSON)
 *   GET  ?f=edits        — правки Івана (щоб збагачення не дублювало)
 *   POST ?f=edits        — додати зміни в edits.json тим самим злиттям, що й інтерфейс ({changes:[…]}): нотатки з tl;dv, клієнти
 * Ключ: Authorization: Bearer MIDGARD_INGEST_KEY.
 */
const NAMES = { base: FILES.base, photos: FILES.photos } as const;

export async function PUT(request: Request) {
  if (!ingestAuthorized(request)) return json({ error: "Немає доступу" }, 401);
  if (!storageReady()) return json({ error: "Сховище не підключене" }, 503);
  const f = new URL(request.url).searchParams.get("f") as keyof typeof NAMES;
  if (!NAMES[f]) return json({ error: "f = base | photos" }, 400);
  const body = await request.text();
  try { JSON.parse(body); } catch { return json({ error: "Очікується JSON" }, 400); }
  await writeText(NAMES[f], body, "application/json");
  return json({ ok: true, bytes: body.length });
}

export async function GET(request: Request) {
  if (!ingestAuthorized(request)) return json({ error: "Немає доступу" }, 401);
  const text = await readText(FILES.edits, true);
  return new Response(text ?? "{}", { headers: { "Content-Type": "application/json" } });
}

export async function POST(request: Request) {
  if (!ingestAuthorized(request)) return json({ error: "Немає доступу" }, 401);
  if (!storageReady()) return json({ error: "Сховище не підключене" }, 503);
  let changes: Change[] = [];
  try { changes = (await request.json())?.changes ?? []; } catch { return json({ error: "Невірний запит" }, 400); }
  if (!Array.isArray(changes) || !changes.length || changes.length > 200) return json({ error: "Немає змін" }, 400);
  return json({ ok: true, applied: await applyChanges(changes) });
}
