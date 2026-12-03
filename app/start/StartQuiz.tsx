"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { botLink, bridgeTitle, cleanRef, fearLines, isJuniorAge, juniorFearLines, juniorProfiles, juniorQuestions, profiles, questions, SHARE_TEXT } from "@/lib/start-quiz";
import { miniAppUrl } from "@/lib/telegram";
import Booking from "./Booking";
import { programFor, programGuarantees, programVisibility, programWeeksV2 } from "@/lib/program-page";

const REF_KEY = "ff_ref";

type TgButton = { setText?(t: string): void; show(): void; hide(): void; onClick(f: () => void): void; offClick(f: () => void): void };
type TgWebApp = {
  initData: string;
  initDataUnsafe?: { start_param?: string; user?: { id?: number } };
  ready(): void;
  close(): void;
  expand(): void;
  setHeaderColor?(c: string): void;
  setBackgroundColor?(c: string): void;
  disableVerticalSwipes?(): void;
  isVersionAtLeast(v: string): boolean;
  openTelegramLink(url: string): void;
  addToHomeScreen?(): void;
  checkHomeScreenStatus?(cb: (s: string) => void): void;
  MainButton: TgButton;
  BackButton: TgButton;
};
declare global {
  interface Window {
    Telegram?: { WebApp?: TgWebApp };
  }
}

const doubts: { q: string; a: string }[] = [
  { q: "«Дитина не захоче»", a: "Підліток сам обирає свій бізнес-проєкт. На початку, за згодою, 10 хвилин розмови з ним. Не підійшло після першого тижня: повертаємо передоплату." },
  { q: "«Платили за курси, результату не було»", a: "Тут результат видно щотижня: один результат на тиждень і наприкінці показ проєктів. Не лекції, а власна справа." },
  { q: "«Не бачу, що відбувається»", a: "Щотижня ви отримуєте апдейт на одну сторінку: що зроблено і що далі." },
  { q: "«Це не для нашого підлітка»", a: "Саме для цього розбір: за 20 хвилин скажу чесно, чи це підходить, і що спробувати першим, навіть якщо менторська програма не підійде." },
];

const juniorDoubts: { q: string; a: string }[] = [
  { q: "«Він ще замалий для такого»", a: "Інтенсив не про бізнес. Щотижня дитина робить одну річ руками і з штучним інтелектом: аватар, комікс, бот, огляд. Обсяг малий, 15-20 хвилин блоками." },
  { q: "«Це ще більше часу за екраном»", a: "ШІ тут інструмент, а не розвага: результат є річчю, яку дитина показує людям. Домовленості про час за екраном ми проговорюємо з вами на розборі." },
  { q: "«Дитина соромʼязлива»", a: "Кожна зустріч закінчується хвилинними показами. Недороблене показувати нормально. Відгук лише у двох формулюваннях: «що спрацювало» і «що б я спробував». Оцінок немає." },
  { q: "«Були гуртки, інтерес згас»", a: "Формат короткий: тиждень = одна готова річ. Не підійшло, ми чесно скажемо це на розборі, ще до оплати." },
];

const juniorWeeks: { title: string; item: string }[] = [
  { title: "Зроби за вечір", item: "аватар для Дискорда або скін для гри і перший показ групі" },
  { title: "Розріж на шматки", item: "комікс із трьох сцен про персонажа з улюбленої гри" },
  { title: "Зроби так, щоб працювало", item: "маленький бот чи інструмент, який можна дати другові" },
  { title: "Твоя ідея", item: "сайт-гайд чи огляд про те, що цікаво саме дитині" },
  { title: "Щоб почули", item: "огляд гри чи фільму власним голосом або озвучена історія" },
  { title: "Покажи", item: "власний проєкт і фінальний показ дорослому, якого дитина запросила сама" },
];

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-5 border border-white/10 bg-[var(--color-surface)] p-4">
      <h3 className="ff-display mb-3 text-base font-extrabold">{title}</h3>
      {children}
    </section>
  );
}

function ProgramView({ onBack }: { onBack: () => void }) {
  const muted = "text-sm leading-relaxed text-[var(--color-muted)]";
  return (
    <section>
      <p className="mb-3 text-sm font-semibold text-[var(--color-accent)]">Менторська програма Forge Future</p>
      <h2 className="ff-display mb-2 text-[clamp(1.5rem,6vw,2.1rem)] font-extrabold leading-tight">Що це за програма</h2>
      <p className="mb-6 text-base leading-relaxed text-[var(--color-muted)]">
        2 місяці (8 тижнів), група до 10 підлітків 14-19. Дату старту наступної групи оголосимо в січні. Підліток запускає власний міні-бізнес і прокачує 10 дорослих навичок, веде Іван особисто.
      </p>

      <h3 className="mb-3 text-sm font-bold uppercase tracking-wide">8 тижнів: що робить підліток</h3>
      <ol className="mb-6 flex flex-col gap-3">
        {programWeeksV2.map((w, i) => (
          <li key={w.title} className="flex gap-3 border border-white/10 bg-[var(--color-surface)] p-4">
            <span className="ff-display w-6 shrink-0 text-xl font-extrabold text-[var(--color-accent)]">{i + 1}</span>
            <span>
              <b className="block text-base">{w.title}</b>
              <span className={muted}>{w.items.join(". ")}.</span>
            </span>
          </li>
        ))}
      </ol>

      <Card title="Що бачите ви">
        <p className={`${muted} mb-2`}>Раз на тиждень, одна сторінка:</p>
        <ul className="flex flex-col gap-1">
          {programVisibility.weekly.items.map((t) => (
            <li key={t} className="text-base">· {t}</li>
          ))}
        </ul>
      </Card>

      <Card title="Для кого">
        <ul className="flex flex-col gap-2">
          {programFor.forYou.map((t) => (
            <li key={t} className="text-base leading-relaxed">✓ {t}</li>
          ))}
        </ul>
      </Card>

      <Card title="Не підійде, якщо">
        <ul className="flex flex-col gap-2">
          {programFor.notForYou.map((t) => (
            <li key={t} className={muted}>· {t}</li>
          ))}
        </ul>
      </Card>

      <Card title="Гарантії">
        <ul className="flex flex-col gap-3">
          {programGuarantees.items.map((g) => (
            <li key={g.title}>
              <b className="block text-base">{g.title}</b>
              <span className={muted}>{g.text}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Вартість">
        <p className="mb-1 text-base">Три пакети: $1000, $1500 і $2000 за потік.</p>
        <p className={muted}>Оплата 50% до старту, 50% до третього тижня. Розбір 20 хвилин безкоштовний.</p>
      </Card>

      <button className="ff-cta mb-3 w-full" onClick={onBack}>Обрати час розбору</button>
      <a className="block text-center text-sm underline text-[var(--color-muted)]" href="https://forge-future.com/program" target="_blank" rel="noopener noreferrer">
        Усе на сайті
      </a>
    </section>
  );
}

function JuniorProgramView({ onBack }: { onBack: () => void }) {
  const muted = "text-sm leading-relaxed text-[var(--color-muted)]";
  return (
    <section>
      <p className="mb-3 text-sm font-semibold text-[var(--color-accent)]">Інтенсив Forge Future</p>
      <h2 className="ff-display mb-2 text-[clamp(1.5rem,6vw,2.1rem)] font-extrabold leading-tight">Що це за програма</h2>
      <p className="mb-6 text-base leading-relaxed text-[var(--color-muted)]">
        Онлайн-програма для дітей 10-13 років: 6 тижнів, 6 власних речей, перші безпечні публічні покази. Веде Іван особисто.
      </p>

      <h3 className="mb-3 text-sm font-bold uppercase tracking-wide">6 тижнів: що робить дитина</h3>
      <ol className="mb-6 flex flex-col gap-3">
        {juniorWeeks.map((w, i) => (
          <li key={w.title} className="flex gap-3 border border-white/10 bg-[var(--color-surface)] p-4">
            <span className="ff-display w-6 shrink-0 text-xl font-extrabold text-[var(--color-accent)]">{i + 1}</span>
            <span>
              <b className="block text-base">{w.title}</b>
              <span className={muted}>{w.item}.</span>
            </span>
          </li>
        ))}
      </ol>

      <Card title="Що тренуємо">
        <ul className="flex flex-col gap-1">
          {["Доводити малі справи до кінця", "Ділити велике на шматки й бачити перший", "Показувати недороблене без страху оцінки", "Обирати самому: з трьох варіантів, з двох, а потім тільки своє"].map((t) => (
            <li key={t} className="text-base">· {t}</li>
          ))}
        </ul>
      </Card>

      <Card title="Вартість і старт">
        <p className="mb-1 text-base">$750 за 6 тижнів. Старт 15 грудня.</p>
        <p className={muted}>Спершу розбір 20 хвилин: разом подивимось, чи це підходить дитині. Він безкоштовний.</p>
      </Card>

      <button className="ff-cta mb-3 w-full" onClick={onBack}>Обрати час розбору</button>
      <a className="block text-center text-sm underline text-[var(--color-muted)]" href="https://forge-future.com/junior" target="_blank" rel="noopener noreferrer">
        Усе на сайті
      </a>
    </section>
  );
}

function Doubts({ list = doubts }: { list?: { q: string; a: string }[] }) {
  return (
    <div className="mb-5 border-t border-white/10 pt-3">
      <p className="mb-2 text-sm font-bold">Що найчастіше зупиняє батьків</p>
      {list.map((d) => (
        <details key={d.q} className="border-b border-white/10 py-2">
          <summary className="cursor-pointer text-base">{d.q}</summary>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">{d.a}</p>
        </details>
      ))}
    </div>
  );
}

export default function StartQuiz() {
  const [step, setStep] = useState(1); // 1..4 питання, 5 результат (вступного екрана немає: одразу перше питання)
  const [answers, setAnswers] = useState<number[]>([]);
  const [ref, setRef] = useState("");
  const [refReady, setRefReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const [tg, setTg] = useState<TgWebApp | null>(null);
  const [home, setHome] = useState("");
  const [sent, setSent] = useState(false);
  const [program, setProgram] = useState(false);
  const [days, setDays] = useState<Record<string, string[]> | null>(null);
  const [booked, setBooked] = useState<{ label: string; meet: string; bid: string } | null>(null);

  useEffect(() => {
    let r = cleanRef(new URLSearchParams(window.location.search).get("ref"));
    try {
      if (r) localStorage.setItem(REF_KEY, r);
      else r = cleanRef(localStorage.getItem(REF_KEY));
    } catch {}
    setRef(r);
    setRefReady(true);
  }, []);

  /** Telegram Mini App: SDK вантажиться окремо, чекаємо на нього до 3 с. Поза Telegram initData порожній. */
  useEffect(() => {
    let tries = 0;
    const timer = setInterval(() => {
      const w = window.Telegram?.WebApp;
      if (w?.initData) {
        clearInterval(timer);
        w.ready();
        w.expand();
        try {
          w.setHeaderColor?.("#111214");
          w.setBackgroundColor?.("#111214");
          w.disableVerticalSwipes?.();
        } catch {}
        const sp = cleanRef(w.initDataUnsafe?.start_param);
        if (sp) {
          setRef(sp);
          try {
            localStorage.setItem(REF_KEY, sp);
          } catch {}
        }
        if (w.isVersionAtLeast("8.0")) w.checkHomeScreenStatus?.((s) => setHome(s));
        document.body.classList.add("tg-app");
        setTg(w);
      } else if (++tries > 100) clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, []);

  const junior = isJuniorAge(answers[0]);
  const qs = junior ? juniorQuestions : questions;
  const done = step > qs.length;
  const profile = useMemo(() => (done ? (junior ? juniorProfiles : profiles)[answers[1]] : null), [done, answers, junior]);
  const shareUrl = useMemo(() => {
    if (tg) return miniAppUrl(ref);
    const base = "https://forge-future.com/start";
    return ref ? `${base}?ref=${ref}` : base;
  }, [ref, tg]);

  // Нативна кнопка «Назад» Telegram
  useEffect(() => {
    if (!tg) return;
    const back = () => (program ? setProgram(false) : setStep((s) => Math.max(0, s - 1)));
    if (step > 0) {
      tg.BackButton.show();
      tg.BackButton.onClick(back);
    } else tg.BackButton.hide();
    return () => tg.BackButton.offClick(back);
  }, [tg, step, program]);

  // Слоти для запису тягнемо, коли людина дійшла до результату. Немає Google-календаря чи слотів: запис через чат.
  useEffect(() => {
    if (!done || days) return;
    fetch("/api/slots")
      .then((r) => r.json())
      .then((j) => setDays(j.configured && Object.keys(j.days ?? {}).length ? j.days : {}))
      .catch(() => setDays({}));
  }, [done, days]);
  const canBook = Boolean(days && Object.keys(days).length);

  // Слоти оновлюємо, поки людина дивиться: звільнені слоти (скасована зустріч) з'являються без перезапуску застосунку.
  useEffect(() => {
    if (!done || !days || booked) return;
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      fetch("/api/slots")
        .then((r) => r.json())
        .then((j) => {
          if (j.configured && j.days) setDays(j.days);
        })
        .catch(() => {});
    };
    const t = setInterval(refresh, 30_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [done, booked, Boolean(days)]); // eslint-disable-line react-hooks/exhaustive-deps

  // Нижня кнопка Telegram на екрані результату: запис на розбір
  useEffect(() => {
    if (!tg) return;
    const go = () => {
      if (program) {
        setProgram(false);
        setTimeout(() => document.getElementById("booking")?.scrollIntoView({ block: "center" }), 100);
        return;
      }
      if (canBook) {
        document.getElementById("booking")?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      tg.openTelegramLink(botLink(ref, answers));
      setSent(true);
      setTimeout(() => tg.close(), 600);
    };
    if (done && !sent && !booked && days) {
      tg.MainButton.setText?.(program || canBook ? "Обрати час розбору" : "Записатися на розбір");
      tg.MainButton.onClick(go);
      tg.MainButton.show();
    } else tg.MainButton.hide();
    return () => tg.MainButton.offClick(go);
  }, [tg, done, sent, booked, days, canBook, program, ref, answers]);

  useEffect(() => {
    if (program) window.scrollTo({ top: 0 });
  }, [program]);

  // Воронка: етап зростає тільки вперед. Чекаємо на Telegram (до 3 с), щоб id був стабільним.
  const [tgChecked, setTgChecked] = useState(false);
  useEffect(() => {
    if (tg) setTgChecked(true);
    else {
      const t = setTimeout(() => setTgChecked(true), 3000);
      return () => clearTimeout(t);
    }
  }, [tg]);
  const stage = booked ? 7 : program ? 6 : step;
  const [sentStage, setSentStage] = useState(-1);
  useEffect(() => {
    if (!tgChecked || stage <= sentStage) return;
    let uid = tg?.initDataUnsafe?.user?.id ? String(tg.initDataUnsafe.user.id) : "";
    if (!uid) {
      try {
        uid = localStorage.getItem("ff_uid") ?? "";
        if (!uid) {
          uid = "a" + Math.random().toString(36).slice(2, 12);
          localStorage.setItem("ff_uid", uid);
        }
      } catch {
        uid = "a" + Math.random().toString(36).slice(2, 12);
      }
    }
    setSentStage(stage);
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid, ref, tg: Boolean(tg), stage }),
      keepalive: true,
    }).catch(() => {});
  }, [tgChecked, stage, sentStage, tg, ref]);

  // На сайті (поза Telegram) нативної нижньої кнопки немає, тому показуємо свою липку. У Mini App вона не потрібна: там кнопка Telegram.
  const showWebSticky = tgChecked && !tg && done && !sent && !booked && days !== null;
  function goWebSticky() {
    if (program) {
      setProgram(false);
      setTimeout(() => document.getElementById("booking")?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
      return;
    }
    if (canBook) {
      document.getElementById("booking")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    window.open(botLink(ref, answers), "_blank", "noopener,noreferrer");
    setSent(true);
  }

  const canAddHome = Boolean(tg?.addToHomeScreen) && home !== "added" && home !== "unsupported";

  function pick(i: number) {
    setAnswers((a) => [...a.slice(0, step - 1), i]);
    setStep((s) => s + 1);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return (
    <main className={`mx-auto w-full max-w-xl px-4 py-8 sm:py-12 ${showWebSticky ? "pb-28" : ""}`}>
      {step === 1 && !tg && (
        <header className="mb-8">
          <div className="mb-4 flex items-center gap-3">
            <Image src="/images/ivan-founder-800.webp" alt="Іван Первой" width={56} height={56} unoptimized priority className="h-14 w-14 rounded-full object-cover" />
            <p className="text-sm leading-snug text-[var(--color-muted)]">
              <b className="text-[var(--color-foreground)]">Іван Первой</b>
              <br />
              батько двох синів, засновник Forge Future
            </p>
          </div>
          <h1 className={`ff-display mb-3 text-[clamp(1.6rem,7vw,2.3rem)] font-extrabold leading-tight ${refReady ? "opacity-100" : "opacity-0"}`}>
            {bridgeTitle(ref)}
          </h1>
          <p className="mb-4 text-base leading-relaxed text-[var(--color-muted)]">
            Дайте відповідь на {qs.length} короткі питання і одразу побачите, що найімовірніше відбувається з підлітком і що спробувати вже цього тижня. Далі, якщо захочете, безкоштовний розбір зі мною на 20 хвилин.
          </p>
          <ul className="flex flex-wrap gap-2 text-sm">
            {["≈ 1 хвилина", "без реєстрації", "результат одразу"].map((t) => (
              <li key={t} className="border border-white/15 px-3 py-1 text-[var(--color-muted)]">{t}</li>
            ))}
          </ul>
        </header>
      )}

      {step >= 1 && step <= qs.length && (
        <section>
          <p className="mb-3 text-sm text-[var(--color-muted-2)]">
            Питання {step} з {qs.length}
          </p>
          <div className="mb-6 h-1 w-full bg-[var(--color-surface-2)]">
            <div className="h-1 bg-[var(--color-accent)]" style={{ width: `${((step - 1) / qs.length) * 100}%` }} />
          </div>
          <h2 className="ff-display mb-5 text-[clamp(1.3rem,5.5vw,1.8rem)] font-extrabold leading-tight">
            {qs[step - 1].title}
          </h2>
          <div className={qs[step - 1].id === "age" ? "grid grid-cols-3 gap-3" : "flex flex-col gap-3"}>
            {qs[step - 1].options.map((o, i) => (
              <button
                key={o.label}
                onClick={() => pick(i)}
                className={`border border-white/20 bg-[var(--color-surface)] py-4 text-base transition-colors hover:border-[var(--color-accent)] ${qs[step - 1].id === "age" ? "px-2 text-center font-bold" : "px-4 text-left"}`}
              >
                {o.label}
              </button>
            ))}
          </div>
          {step > 1 && !tg && (
            <button className="mt-6 text-sm text-[var(--color-muted)] underline" onClick={() => setStep((s) => s - 1)}>
              Назад
            </button>
          )}
        </section>
      )}

      {sent && (
        <section className="py-10 text-center">
          <h2 className="ff-display mb-3 text-[clamp(1.5rem,6vw,2.1rem)] font-extrabold leading-tight">Чат з ботом відкрито ✅</h2>
          <p className="mb-6 text-base leading-relaxed text-[var(--color-muted)]">
            Напишіть там ім'я та вік дитини. Я зв'яжуся з вами особисто, щоб домовитись про час.
          </p>
          <button className="ff-cta w-full" onClick={() => tg?.close()}>Закрити</button>
        </section>
      )}

      {booked && (
        <section className="py-10 text-center">
          <h2 className="ff-display mb-3 text-[clamp(1.5rem,6vw,2.1rem)] font-extrabold leading-tight">Готово ✅</h2>
          <p className="mb-2 text-lg font-bold">Розбір {booked.label} (за Києвом)</p>
          <p className="mb-6 text-base leading-relaxed text-[var(--color-muted)]">
            Запрошення з Google Calendar уже на вашому email{booked.meet ? ", у ньому посилання на відеодзвінок" : ""}. Якщо час раптом зміниться, напишіть мені: @IvanPervoy.
          </p>
          {!tg && booked.bid && (
            <a className="ff-cta mb-3 w-full" href={`https://t.me/ivanpervoy_bot?start=bk_${booked.bid}`} target="_blank" rel="noopener noreferrer">
              Отримати нагадування в Telegram
            </a>
          )}
          <a className="ff-cta-secondary mb-3 w-full" href="https://forge-future.com/program" target="_blank" rel="noopener noreferrer">Детальніше про програму</a>
          {(
            <p className="mb-3 mt-4 text-sm leading-relaxed text-[var(--color-muted)]">
              Поки чекаєте розбору: практикум для батьків, 5 днів по 15 хвилин. Ви прийдете на розмову вже з картою інтересів.{" "}
              <a className="underline" href="/minicourse?c=siteafter" target="_blank" rel="noopener noreferrer">Подивитись →</a>
            </p>
          )}
          {tg && <button className="ff-cta w-full" onClick={() => tg.close()}>Закрити</button>}
        </section>
      )}

      {done && !sent && !booked && program && (() => {
        const back = () => {
          setProgram(false);
          setTimeout(() => document.getElementById("booking")?.scrollIntoView({ block: "center" }), 100);
        };
        return junior ? <JuniorProgramView onBack={back} /> : <ProgramView onBack={back} />;
      })()}

      {done && profile && !sent && !booked && !program && (
        <section>
          <p className="mb-3 text-sm font-semibold text-[var(--color-accent)]">Ваш результат</p>
          <h2 className="ff-display mb-3 text-[clamp(1.5rem,6vw,2.1rem)] font-extrabold leading-tight">{profile.name}</h2>
          <p className="mb-5 text-base leading-relaxed text-[var(--color-muted)]">{profile.lead}</p>

          <h3 className="mb-3 text-sm font-bold uppercase tracking-wide">3 кроки на цей тиждень</h3>
          <ol className="mb-5 flex flex-col gap-3">
            {profile.tips.map((t, i) => (
              <li key={i} className="flex gap-3 border border-white/10 bg-[var(--color-surface)] p-4 text-base leading-relaxed">
                <span className="ff-display w-5 shrink-0 font-extrabold text-[var(--color-accent)]">{i + 1}</span>
                <span>{t}</span>
              </li>
            ))}
          </ol>
          <p className="mb-2 text-base leading-relaxed">{(junior ? juniorFearLines : fearLines)[answers[3]]}</p>
          <p className="mb-8 text-sm text-[var(--color-muted-2)]">Це спостереження, а не діагноз.</p>

          <div className="mb-8 border border-[var(--color-accent)]/40 bg-[var(--color-surface)] p-5">
            <h3 className="ff-display mb-2 text-xl font-extrabold">Розбір вашої дитини: 20 хвилин зі мною</h3>
            <p className="mb-4 text-base leading-relaxed text-[var(--color-muted)]">
              Я питаю, ви розповідаєте. Наприкінці кажу, що бачу, і пропоную наступний крок. Безкоштовно.
            </p>
            <Doubts list={junior ? juniorDoubts : doubts} />
            <button className="ff-cta-secondary mb-5 w-full" onClick={() => setProgram(true)}>
              Детальніше про програму →
            </button>
            {canBook ? (
              <Booking
                days={days!}
                ageLabel={questions[0].options[answers[0]]?.label ?? ""}
                ref_={ref}
                code={profile.id + answers.join("")}
                initData={tg?.initData ?? ""}
                onBooked={(label, meet, bid) => {
                  (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq?.("track", "Lead");
                  setBooked({ label, meet, bid });
                }}
              />
            ) : days === null ? (
              <p className="text-sm text-[var(--color-muted)]">Завантажую вільний час…</p>
            ) : tg ? (
              <p className="text-sm text-[var(--color-accent)]">Кнопка «Записатися на розбір» внизу екрана ↓</p>
            ) : (
              <a href={botLink(ref, answers)} target="_blank" rel="noopener noreferrer" className="ff-cta w-full">
                Записатися на розбір у Telegram
              </a>
            )}
          </div>

          <div className="mb-8 border-2 border-[var(--color-accent)] bg-[var(--color-surface)] p-5 shadow-[0_0_32px_rgba(94,224,208,0.18)]">
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">Ще не готові до розмови?</p>
            <p className="ff-display mb-2 text-xl font-extrabold leading-tight">Спершу 5 запитань за 2 хвилини</p>
            <p className="mb-4 text-sm leading-relaxed text-[var(--color-muted)]">
              Безкоштовно, у Telegram: перший начерк карти інтересів дитини. Далі, якщо захочете, повний практикум за 399 грн.
            </p>
            <a
              href="https://t.me/ivanpervoy_bot?start=ff_mcfree"
              onClick={(e) => {
                if (tg?.openTelegramLink) {
                  e.preventDefault();
                  tg.openTelegramLink("https://t.me/ivanpervoy_bot?start=ff_mcfree");
                }
              }}
              className="flex w-full items-center justify-center gap-2 bg-[var(--color-accent)] px-6 py-4 text-sm font-bold text-[#06200f]"
            >
              Пройти 5 запитань →
            </a>
          </div>

          {junior ? (
            <>
              <h3 className="ff-display mb-3 text-xl font-extrabold">Інтенсив Forge Future</h3>
              <ul className="mb-6 flex flex-col gap-2 text-base leading-relaxed">
                <li>Для дитини 10-13 років, яка ще не знає, що її зачепить: пробувати різне й доводити до кінця.</li>
                <li>6 тижнів, старт 15 грудня, $750. Щотижня коротка зустріч, 6 власних речей і хвилинні покази.</li>
                <li>Штучний інтелект як інструмент: дитина за вечір робить те, що бачать інші.</li>
                <li>Веду особисто я. Відгук у двох формулюваннях: «що спрацювало» і «що б я спробував».</li>
              </ul>
            </>
          ) : (
            <>
              <h3 className="ff-display mb-3 text-xl font-extrabold">Менторська програма Forge Future</h3>
              <ul className="mb-6 flex flex-col gap-2 text-base leading-relaxed">
                <li>Для підлітка, який ще не знає, чого хоче: знайти напрямок і довести його до першого результату.</li>
                <li>2 місяці (8 тижнів), група до 10 підлітків 14-19. Дату старту наступної групи оголосимо в січні.</li>
                <li>Підліток обирає власну справу і тренує на ній 10 навичок: від фінансів і AI до публічних виступів. Веду особисто я.</li>
                <li>Щотижня ви отримуєте апдейт на одну сторінку: що зроблено і що далі.</li>
                <li>Не підійшло після першого тижня: повертаємо передоплату.</li>
              </ul>
            </>
          )}

          <div className="mb-8 flex items-center gap-4 border border-white/10 bg-[var(--color-surface)] p-4">
            <Image src="/images/ivan-founder-800.webp" alt="Іван Первой" width={72} height={72} unoptimized className="h-[72px] w-[72px] rounded-full object-cover" />
            <p className="text-sm leading-relaxed text-[var(--color-muted)]">
              <b className="text-[var(--color-foreground)]">Іван Первой.</b> Батько двох синів, в IT з 2011, продакт-менеджер і CEO. Засновник Forge Future.
            </p>
          </div>

          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide">Знаєте батьків підлітків?</h3>
          <p className="mb-3 text-sm text-[var(--color-muted)]">Перешліть це опитування: воно займає хвилину.</p>
          <div className="mb-8 flex flex-col gap-3 sm:flex-row">
            <a
              className="ff-cta-secondary flex-1"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(SHARE_TEXT)}`}
            >
              Переслати в Telegram
            </a>
            <button className="ff-cta-secondary flex-1" onClick={copy}>
              {copied ? "Скопійовано" : "Скопіювати посилання"}
            </button>
          </div>

          {canAddHome && (
            <button className="ff-cta-secondary mb-8 w-full" onClick={() => tg?.addToHomeScreen?.()}>
              Додати застосунок на екран телефона
            </button>
          )}

          <p className="text-sm leading-relaxed text-[var(--color-muted-2)]">
            Хочете рекомендувати і отримувати 10% від кожної оплати?{" "}
            <a
              className="underline"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://t.me/IvanPervoy?text=${encodeURIComponent("Привіт! Хочу стати партнером Forge Future")}`}
            >
              Напишіть мені
            </a>
            .
          </p>
        </section>
      )}
      {showWebSticky && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/12 bg-[var(--color-background)]/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto max-w-xl">
            <button className="ff-cta w-full" onClick={goWebSticky}>
              {program || canBook ? "Обрати час розбору" : "Записатися на розбір"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
