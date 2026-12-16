import { StoreError, readText, storageReady, writeText } from "../focus/store";

/**
 * Файли CRM у приватному Blob:
 *   social/base.json    — автоматичні дані з конвеєра CEO OS (люди, партнери, знайомства з Telegram); пише лише конвеєр
 *   social/edits.json   — правки Івана з інтерфейсу (нотатки, поля, «кому корисний», нові знайомства); конвеєр не чіпає
 *   social/photos.json  — мініатюри {tgId: dataURL}
 */
export { StoreError, readText, storageReady, writeText };
export const FILES = { base: "social/base.json", edits: "social/edits.json", photos: "social/photos.json" } as const;
export type Edits = { people: Record<string, Record<string, unknown>>; partners: Record<string, Record<string, unknown>>; intros: Record<string, Record<string, unknown> | null> };
export const emptyEdits = (): Edits => ({ people: {}, partners: {}, intros: {} });
