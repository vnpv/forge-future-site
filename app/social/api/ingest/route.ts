import { ingestAuthorized, json } from "../../auth";
import { FILES, readText, storageReady, writeText } from "../../store";

export const dynamic = "force-dynamic";

/**
 * Конвеєр CEO OS (agents/social_capital/push_site.py): PUT ?f=base|photos з ключем MIDGARD_INGEST_KEY, тіло — JSON.
 * GET ?f=edits — забрати правки Івана (щоб збагачення не дублювало його нотатки).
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
