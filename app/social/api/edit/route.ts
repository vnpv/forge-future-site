import { json, owner } from "../../auth";
import { FILES, StoreError, emptyEdits, readText, storageReady, writeText, type Edits } from "../../store";

export const dynamic = "force-dynamic";
const KINDS = ["people", "partners", "intros"] as const;
const ID = /^[A-Za-z0-9_.:-]{1,80}$/;
type Change = { kind: (typeof KINDS)[number]; id: string; patch?: Record<string, unknown> | null };

/**
 * Пачка правок з інтерфейсу: [{kind, id, patch}] — patch зливається з поточною правкою запису,
 * patch:null у intros — видалити знайомство. Один запис у Blob на пачку (браузер збирає зміни кілька секунд).
 */
export async function POST(request: Request) {
  if (!(await owner(request))) return json({ error: "Потрібен вхід" }, 401);
  if (!storageReady()) return json({ error: "Сховище не підключене" }, 503);
  let changes: Change[];
  try {
    const body = await request.json();
    changes = Array.isArray(body?.changes) ? body.changes : [];
  } catch {
    return json({ error: "Невірний запит" }, 400);
  }
  if (!changes.length || changes.length > 200) return json({ error: "Немає змін" }, 400);
  try {
    const text = await readText(FILES.edits, true);
    const edits: Edits = text ? { ...emptyEdits(), ...JSON.parse(text) } : emptyEdits();
    for (const c of changes) {
      if (!KINDS.includes(c.kind) || !ID.test(String(c.id))) continue;
      const bucket = edits[c.kind] as Record<string, Record<string, unknown> | null>;
      if (c.patch === null) { if (c.kind === "intros") bucket[c.id] = null; continue; }
      if (!c.patch || typeof c.patch !== "object") continue;
      bucket[c.id] = { ...(bucket[c.id] ?? {}), ...c.patch, updated: new Date().toISOString() };
    }
    const out = JSON.stringify(edits);
    if (out.length > 4_000_000) return json({ error: "Забагато даних" }, 413);
    await writeText(FILES.edits, out, "application/json");
    return json({ ok: true });
  } catch (e) {
    if (e instanceof StoreError) return json({ error: "Сховище тимчасово недоступне, зміни не збережено" }, 503);
    throw e;
  }
}
