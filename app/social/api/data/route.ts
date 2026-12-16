import { json, owner } from "../../auth";
import { FILES, StoreError, readText, storageReady } from "../../store";

export const dynamic = "force-dynamic";

/** Усе для інтерфейсу одним запитом: автоматичні дані + правки Івана (злиття — у браузері). */
export async function GET(request: Request) {
  if (!(await owner(request))) return json({ error: "Потрібен вхід" }, 401);
  if (!storageReady()) return json({ base: null, edits: null });
  try {
    const [base, edits] = await Promise.all([readText(FILES.base, true), readText(FILES.edits, true)]);
    return new Response(`{"base":${base ?? "null"},"edits":${edits ?? "null"}}`, {
      headers: { "Content-Type": "application/json", "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "private, no-store" },
    });
  } catch (e) {
    if (e instanceof StoreError) return json({ error: "Сховище тимчасово недоступне" }, 503);
    throw e;
  }
}
