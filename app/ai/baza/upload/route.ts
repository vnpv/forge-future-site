import { issueSignedToken } from "@vercel/blob";
import { handleUploadPresigned, type HandleUploadPresignedBody } from "@vercel/blob/client";
import { ingestAuthorized } from "../../../midgard/auth";
import { storageReady } from "../../../midgard/storage";
import { LESSON, lessonPath } from "../storage";

/** Підписане посилання на завантаження уроку курсу в приватний Blob. Лише за ключем конвеєра (scripts/baza-upload.mjs). */
export const dynamic = "force-dynamic";
const MAX_SIZE = 1024 * 1024 * 1024;
const H = { "X-Robots-Tag": "noindex" };

export async function POST(request: Request) {
  if (!storageReady()) return Response.json({ error: "Сховище не підключене" }, { status: 503, headers: H });
  const body = (await request.json()) as HandleUploadPresignedBody;
  if (body.type === "blob.generate-presigned-url" && !ingestAuthorized(request))
    return Response.json({ error: "Потрібен ключ" }, { status: 401, headers: H });
  try {
    const result = await handleUploadPresigned({
      body,
      request,
      getSignedToken: async (pathname) => {
        const m = /^course\/baza\/(L\d\d)\.mp4$/.exec(pathname);
        if (!m || !LESSON.test(m[1]) || pathname !== lessonPath(m[1])) throw new Error("Невірна назва файлу");
        const token = await issueSignedToken({
          pathname,
          operations: ["put"],
          validUntil: Date.now() + 3 * 60 * 60 * 1000,
          allowedContentTypes: ["video/mp4"],
          maximumSizeInBytes: MAX_SIZE,
        });
        return { token, urlOptions: { allowedContentTypes: ["video/mp4"], maximumSizeInBytes: MAX_SIZE, allowOverwrite: true, addRandomSuffix: false } };
      },
    });
    return Response.json(result, { headers: H });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Помилка завантаження" }, { status: 400, headers: H });
  }
}
