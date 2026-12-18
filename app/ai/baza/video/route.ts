import { issueSignedToken, presignUrl } from "@vercel/blob";
import { storageReady } from "../../../midgard/storage";
import { LESSON, lessonPath } from "../storage";

/**
 * Урок курсу «AI для підприємців. База» (публічна сторінка /ai/baza).
 * GET /ai/baza/video?id=L01 → 302 на тимчасове (6 год) підписане посилання, перемотка йде напряму в CDN Blob.
 */
export const dynamic = "force-dynamic";
const TTL = 6 * 60 * 60 * 1000;
const H = { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!LESSON.test(id)) return new Response("Невірний урок", { status: 400, headers: H });
  if (!storageReady()) return new Response("Сховище не підключене", { status: 503, headers: H });
  const pathname = lessonPath(id);
  try {
    const validUntil = Date.now() + TTL;
    const token = await issueSignedToken({ pathname, operations: ["get"], validUntil });
    const { presignedUrl } = await presignUrl(token, { operation: "get", pathname, access: "private", validUntil });
    return new Response(null, { status: 302, headers: { ...H, Location: presignedUrl } });
  } catch {
    return new Response("Урок не знайдено", { status: 404, headers: H });
  }
}
