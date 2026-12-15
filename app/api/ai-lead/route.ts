import { NextRequest, NextResponse } from "next/server";
import { notifyIvan } from "@/lib/booking/telegram";

export const dynamic = "force-dynamic";

/** Заявки зі сторінки /ai (консультація, курс, ролики, хакатон) — Івану в Telegram. */
const KINDS: Record<string, string> = {
  consult: "🧠 Консультація ШІ",
  kurs: "📚 Безкоштовний курс",
  video: "🎬 Ролики",
  hakaton: "🛠 Хакатон для підприємців",
};
const esc = (s: string) => s.replace(/[<>&]/g, "");

export async function POST(req: NextRequest) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const kind = String(b?.kind ?? "");
  const text = esc(String(b?.text ?? "").trim()).slice(0, 1000);
  const tg = esc(String(b?.telegram ?? "").trim()).slice(0, 80);
  const name = esc(String(b?.name ?? "").trim()).slice(0, 60);
  const ready = Boolean(b?.ready);
  if (!KINDS[kind] || text.length < 2 || tg.length < 2) return NextResponse.json({ ok: false }, { status: 400 });
  const ok = await notifyIvan(
    [
      `<b>${KINDS[kind]}</b> (forge-future.com/ai)`,
      name ? `Імʼя: ${name}` : "",
      `Telegram: ${tg}`,
      kind === "consult" ? `Claude Code стоїть: ${ready ? "так" : "ні"}` : "",
      "",
      text,
    ]
      .filter((x, i) => x !== "" || i === 4)
      .join("\n"),
  );
  if (!ok) return NextResponse.json({ ok: false }, { status: 502 });
  return NextResponse.json({ ok: true });
}
