import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  async redirects() {
    // Сторінку «Для батьків» об'єднано з /program (єдина логіка і факти)
    return [
      { source: "/for-parents", destination: "/program", permanent: true },
      // Студію перейменовано на Junior
      { source: "/studio", destination: "/junior", permanent: true },
    ];
  },
  async rewrites() {
    // Тест «Кутова місія» команди «Щаслива» (хакатон БЦ 14.11) — коротке посилання для QR
    return [
      { source: "/kuty", destination: "/kutova-misiya.html" },
      // Консультації з ШІ для підприємців (статична сторінка, збирається з materials/forge-future/site-drafts/ff-2-0/prod.py)
      { source: "/ai", destination: "/ai/index.html" },
      // Безкоштовний курс «AI для підприємців. База» (materials/forge-future/site-drafts/ai-baza/build.py)
      { source: "/ai/baza", destination: "/ai/baza/index.html" },
    ];
  },
  async headers() {
    // Дашборд MIDGARD (app/midgard/route.ts) — не індексувати
    return [
      { source: "/midgard", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // CV Івана — доступне за прямим посиланням, не індексувати
      { source: "/ivan-pervoi-cv.pdf", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
