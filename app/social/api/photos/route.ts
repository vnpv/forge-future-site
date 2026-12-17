import { owner } from "../../auth";
import { FILES, StoreError, readText, storageReady } from "../../store";

export const dynamic = "force-dynamic";

/** Мініатюри одним файлом: кеш у браузері на добу (Blob Hobby має ліміт операцій). */
export async function GET(request: Request) {
  if (!(await owner(request))) return new Response("{}", { status: 401 });
  if (!storageReady()) return new Response("{}", { headers: { "Content-Type": "application/json" } });
  try {
    // ?v=<версія з base.photosV>: нова версія після push_site.py читається з Blob, а не з кешу інстансу
    const text = await readText(FILES.photos, new URL(request.url).searchParams.has("v"), 600_000);
    return new Response(text ?? "{}", {
      headers: { "Content-Type": "application/json", "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "private, max-age=86400" },
    });
  } catch (e) {
    if (e instanceof StoreError) return new Response("{}", { status: 503 });
    throw e;
  }
}
