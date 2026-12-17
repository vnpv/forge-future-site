import { StoreError, readText, storageReady, writeText } from "../focus/store";

/**
 * Файли CRM у приватному Blob:
 *   social/base.json    — автоматичні дані з конвеєра CEO OS (люди, партнери, знайомства з Telegram); пише лише конвеєр
 *   social/edits.json   — правки Івана з інтерфейсу (нотатки, поля, «кому корисний», знайомства, клієнти й оплати);
 *                         конвеєр додає сюди лише через applyChanges (нотатки з tl;dv, нові клієнти), не перезаписуючи файл
 *   social/photos.json  — мініатюри {tgId: dataURL}
 */
export { StoreError, readText, storageReady, writeText };
export const FILES = { base: "social/base.json", edits: "social/edits.json", photos: "social/photos.json" } as const;
export const KINDS = ["people", "partners", "intros", "clients"] as const;
export type Kind = (typeof KINDS)[number];
export type Edits = Record<Kind, Record<string, Record<string, unknown> | null>>;
export type Change = { kind: Kind; id: string; patch?: Record<string, unknown> | null };
export const emptyEdits = (): Edits => ({ people: {}, partners: {}, intros: {}, clients: {} });
const ID = /^[A-Za-z0-9_.:-]{1,80}$/;

/** Злиття пачки змін у edits.json: patch зливається із записом; patch:null у intros/clients — видалити. */
export async function applyChanges(changes: Change[]) {
  const text = await readText(FILES.edits, true);
  const edits: Edits = text ? { ...emptyEdits(), ...JSON.parse(text) } : emptyEdits();
  let n = 0;
  for (const c of changes) {
    if (!KINDS.includes(c.kind) || !ID.test(String(c.id))) continue;
    const bucket = edits[c.kind];
    if (c.patch === null) { if (c.kind === "intros" || c.kind === "clients") { bucket[c.id] = null; n++; } continue; }
    if (!c.patch || typeof c.patch !== "object") continue;
    bucket[c.id] = { ...(bucket[c.id] ?? {}), ...c.patch, updated: new Date().toISOString() };
    n++;
  }
  const out = JSON.stringify(edits);
  if (out.length > 4_000_000) throw new RangeError("too big");
  if (n) await writeText(FILES.edits, out, "application/json");
  return n;
}
