import { json, owner } from "../../auth";
import { StoreError, applyChanges, storageReady, type Change } from "../../store";

export const dynamic = "force-dynamic";

/** Пачка правок з інтерфейсу: {changes:[{kind, id, patch}]}. Один запис у Blob на пачку. */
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
    return json({ ok: true, applied: await applyChanges(changes) });
  } catch (e) {
    if (e instanceof RangeError) return json({ error: "Забагато даних" }, 413);
    if (e instanceof StoreError) return json({ error: "Сховище тимчасово недоступне, зміни не збережено" }, 503);
    throw e;
  }
}
