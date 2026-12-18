#!/usr/bin/env node
// Завантажує урок курсу «AI для підприємців. База» у приватне сховище сайту (сторінка /ai/baza).
// Використання: MIDGARD_INGEST_KEY=... node scripts/baza-upload.mjs L01 <file.mp4> [https://forge-future.com]
import { openAsBlob } from "node:fs";
import { uploadPresigned } from "@vercel/blob/client";

const [id, file, base = "https://forge-future.com"] = process.argv.slice(2);
const key = process.env.MIDGARD_INGEST_KEY;
if (!/^L(0[1-9]|10)$/.test(id ?? "") || !file || !key) {
  console.error("Потрібно: MIDGARD_INGEST_KEY у змінних, L01..L10 <file.mp4>");
  process.exit(1);
}
const body = await openAsBlob(file, { type: "video/mp4" });
let last = -1;
const res = await uploadPresigned(`course/baza/${id}.mp4`, body, {
  access: "private",
  handleUploadUrl: `${base}/ai/baza/upload`,
  headers: { Authorization: `Bearer ${key}` },
  contentType: "video/mp4",
  multipart: body.size > 50 * 1024 * 1024,
  onUploadProgress: ({ percentage }) => {
    const p = Math.floor(percentage / 25) * 25;
    if (p !== last) { last = p; console.log(`${id}: ${p}%`); }
  },
});
console.log(`${id}: готово → ${res.pathname} (${(body.size / 1048576).toFixed(1)} МБ)`);
