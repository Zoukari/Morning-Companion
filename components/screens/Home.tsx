"use client";
import React from "react";
import { useEffect, useState } from "react";
import { Settings as SettingsIcon, Check, ArrowRight, BarChart3, BookOpen, Globe } from "lucide-react";
import { AppData, DayData } from "@/lib/types";
import { ADHKAR, EVENING_ADHKAR, QIYAM_ADHKAR, MES_DUAS, IFTAR_ADHKAR, TRAVEL_ADHKAR, QUOTES, ENCOURAGEMENTS } from "@/lib/data";
import { t, Lang } from "@/lib/i18n";
import { toArabicName } from "@/lib/transliterate";
import { AtmosphereBackground, ProgressBar, TopBar } from "../ui";
import PrayerTracker from "../PrayerTracker";
import { MES_CATEGORIES } from "@/lib/mesduas";

const MES_TOTAL = MES_CATEGORIES.reduce((n, x) => n + x.items.length, 0);

export default function Home({
  app, day, now, onStart, onOpenDashboard, onOpenSettings, onOpenEveningAdhkar, onOpenQiyamAdhkar, onOpenIftarAdhkar, onOpenTravelAdhkar, onOpenOccasionsAdhkar, onOpenMesDuas, onReviewAdhkar, setApp, setDay,
}: {
  app: AppData; day: DayData; now: Date;
  onStart: () => void; onOpenDashboard: () => void; onOpenSettings: () => void;
  onOpenEveningAdhkar: () => void; onOpenQiyamAdhkar: () => void; onOpenIftarAdhkar: () => void;
  onOpenTravelAdhkar: () => void; onOpenOccasionsAdhkar: () => void; onOpenMesDuas: () => void; onReviewAdhkar: () => void;
  setApp: (updater: (a: AppData) => AppData) => void;
  setDay: (updater: (d: DayData) => DayData) => void;
}) {
  const [quoteIdx, setQuoteIdx] = useState(() => Math.floor(Math.random() * QUOTES.length));
  const [klikFixed, setKlikFixed] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setKlikFixed(false), 20000);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIdx(i => (i + 1) % QUOTES.length);
    }, 10000);
    return () => clearInterval(timer);
  }, []);
  const quote = QUOTES[quoteIdx];
  const arabicName = toArabicName(app.settings.userName);
  const lang = (app.settings.language || "fr") as Lang;
  const tr = t(lang);
  const encouragement = ENCOURAGEMENTS[quoteIdx % ENCOURAGEMENTS.length].replace("{name}", app.settings.userName);
  const QUOTE_INTERVAL_MS = 10000;
  const adhkarPct = day.adhkarCompleted ? 100 : Math.round((day.adhkarIndex / ADHKAR.length) * 100);
  const overallDone = day.adhkarCompleted && day.routineCompleted;
  const pct = overallDone ? 100 : day.adhkarCompleted ? 55 : Math.round(adhkarPct * 0.5);

  const dateStr = now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const timeStr = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

  let cta = "Commencer";
  if (day.adhkarCompleted && !day.routineCompleted) cta = "Continuer la routine";
  if (overallDone) cta = "Voir le tableau de bord";

  return (
    <div className="mc-fade-in" style={{ minHeight: "100vh", paddingBottom: klikFixed ? 110 : 90, position: "relative", overflowX: "hidden" }}>
      <AtmosphereBackground />
      <TopBar
        title=""
        right={
          <button onClick={onOpenSettings} className="mc-btn" style={{ background: "none", border: "none", color: "var(--text-dim)", cursor: "pointer" }}>
            <SettingsIcon size={20} />
          </button>
        }
      />
      <div style={{ position: "relative", zIndex: 1, padding: "6px 22px 10px" }}>
        <div className="font-arabic" dir="rtl" style={{ fontSize: 28, color: "var(--gold)", textAlign: "right", lineHeight: 1.6 }}>
          السلام عليكم {arabicName && `يا ${arabicName}`}
        </div>
        <div className="font-display" style={{ fontSize: 30, marginTop: 8, lineHeight: 1.2, color: "var(--text)" }}>
          Une nouvelle journée<br />pour se rapprocher d&apos;Allah.
        </div>
        <div key={`enc-${quoteIdx}`} className="mc-fade-in" style={{ marginTop: 10, fontSize: 15.5, color: "var(--gold)", lineHeight: 1.45, fontWeight: 600 }}>
          {encouragement}
        </div>
        <div style={{ marginTop: 8, fontSize: 13, color: "var(--text-dim)" }}>
          <span style={{ textTransform: "capitalize" }}>{dateStr}</span> · {timeStr}
        </div>

        <div className="mc-hero">
          <svg width="78" height="78" viewBox="0 0 78 78" style={{ flex: "none" }}>
            <circle cx="39" cy="39" r="32" fill="none" stroke="var(--hero-track)" strokeWidth="7" />
            <circle cx="39" cy="39" r="32" fill="none" stroke="var(--hero-accent)" strokeWidth="7" strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 32} strokeDashoffset={2 * Math.PI * 32 * (1 - pct / 100)} transform="rotate(-90 39 39)" />
            <text x="39" y="44" textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--hero-text)">{pct}%</text>
          </svg>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="mc-hero-kicker">{day.adhkarCompleted ? "Routine du matin" : "Adhkar du matin"}</div>
            <div className="font-display" style={{ fontSize: 21, marginTop: 3 }}>
              {day.adhkarCompleted ? (day.routineCompleted ? "Journée accomplie" : "Adhkar terminés") : `${day.adhkarIndex} sur ${ADHKAR.length} lus`}
            </div>
            <button onClick={onStart} className="mc-hero-btn mc-btn mc-scale-tap">{cta} <ArrowRight size={16} /></button>
          </div>
        </div>

        <PrayerTracker day={day} setDay={setDay} />

        <div className="mc-section-label">Mes livres de duas</div>
        <div className="mc-grid">
          <Book onClick={onOpenEveningAdhkar} emoji="🌙" ar="مَسَاء" title="Azkar du soir"
            meta={day.eveningAdhkarCompleted ? "done" : `${EVENING_ADHKAR.length} invocations`} />
          <Book onClick={onOpenQiyamAdhkar} emoji="🕯️" ar="قِيَام" title="Qiyam al-Layl"
            meta={day.qiyamAdhkarCompleted ? "done" : `${QIYAM_ADHKAR.length} invocations`} />
          <Book onClick={onOpenIftarAdhkar} emoji="🌇" ar="إِفْطَار" title="Avant l'iftar"
            meta={day.iftarAdhkarCompleted ? "done" : `${IFTAR_ADHKAR.length} invocations`} />
          <Book onClick={onOpenTravelAdhkar} emoji="✈️" ar="سَفَر" title={tr.btn_travel.replace(/\s*\(.*?\)/, "")}
            meta={day.travelAdhkarCompleted ? "done" : `${TRAVEL_ADHKAR.length} invocations`} />
          <Book onClick={onOpenOccasionsAdhkar} emoji="🤲" ar="دَعَوَات" title={tr.btn_occasions.replace(/\s*\(.*?\)/, "")} meta="Toutes les rubriques" />
          <Book onClick={onOpenMesDuas} emoji="💛" ar="دُعَائِي" title="Mes duas" dark
            meta={day.mesDuasCompleted ? "done" : `${MES_TOTAL} duas · 10 catégories`} />
        </div>

        <div key={quoteIdx} className="mc-fade-in mc-card mc-quote" style={{
          marginTop: 18, padding: 20, borderRadius: 20, position: "relative",
        }}>
          <div style={{ position: "absolute", top: 12, right: 12 }}>
            <svg width={22} height={22} viewBox="0 0 22 22">
              <circle cx={11} cy={11} r={9} fill="none" stroke="var(--track-strong)" strokeWidth={2.5} />
              <circle
                key={quoteIdx}
                cx={11} cy={11} r={9} fill="none" stroke="#C8A75D" strokeWidth={2.5}
                strokeDasharray={2 * Math.PI * 9}
                style={{
                  transform: "rotate(-90deg)", transformOrigin: "50% 50%",
                  animation: `mcRingDrain ${QUOTE_INTERVAL_MS}ms linear forwards`,
                }}
              />
            </svg>
          </div>

          {quote.arabic && (
            <div className="font-arabic" dir="rtl" style={{ fontSize: 17, color: "var(--gold)", lineHeight: 1.8, marginBottom: 8, textAlign: "right", paddingRight: 28 }}>
              {quote.arabic}
            </div>
          )}
          <div style={{ fontSize: 13.5, color: "var(--text)", fontStyle: "italic", lineHeight: 1.5, paddingRight: quote.arabic ? 0 : 28 }}>
            « {quote.text} »
          </div>
          <div style={{ marginTop: 6, fontSize: 11, color: "var(--text-dim)", letterSpacing: 0.3 }}>— {quote.source}</div>
        </div>

        <button onClick={onOpenDashboard} className="mc-btn mc-ghost">
          <BarChart3 size={15} /> Tableau de bord · série de {app.streak} jour{app.streak > 1 ? "s" : ""}
        </button>
        {day.adhkarCompleted && (
          <button onClick={onReviewAdhkar} className="mc-btn mc-ghost" style={{ marginTop: 10 }}>
            <BookOpen size={15} /> Revoir les adhkar du matin
          </button>
        )}

        {!klikFixed && <KlikBadgeWrapper />}
      </div>

      {/* Floating language toggle — bottom right */}
      <LangToggle lang={lang} onChange={(l) => setApp(a => (a ? { ...a, settings: { ...a.settings, language: l } } : a))} />

      {klikFixed && (
        <div style={{
          position: "fixed", bottom: 14, left: 0, right: 0, zIndex: 50,
          display: "flex", justifyContent: "center", pointerEvents: "none",
        }}>
          <div style={{ pointerEvents: "all" }}>
            <KlikBadge />
          </div>
        </div>
      )}
    </div>
  );
}

function Book({ onClick, ar, title, meta, dark, emoji }: {
  onClick: () => void; ar: string; title: string; meta?: string; dark?: boolean; emoji?: string;
}) {
  return (
    <button onClick={onClick} className={`mc-book mc-btn mc-scale-tap ${dark ? "is-dark" : ""}`}>
      <span className="mc-book-top">
        <span className="mc-cat-emoji">{emoji}</span>
        <span className="font-arabic mc-book-ar" dir="rtl">{ar}</span>
      </span>
      <span className="mc-book-title">{title}</span>
      <span className="mc-book-meta">
        {meta === "done" ? <><Check size={13} /> Terminé</> : meta}
      </span>
    </button>
  );
}

function KlikBadge() {
  return (
    <a
      href="https://klikdj.com" target="_blank" rel="noopener noreferrer"
      style={{
        display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 16px",
        borderRadius: 999, background: "#11111c",
        border: "1px solid rgba(167,139,250,0.35)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
        textDecoration: "none", cursor: "pointer", whiteSpace: "nowrap",
      }}
    >
      <div style={{
        width: 20, height: 20, borderRadius: "50%",
        background: "linear-gradient(135deg, #d9c5f9, #b79cf0)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 11, fontWeight: 800, color: "#1a1a2e", flexShrink: 0,
      }}>K</div>
      <span style={{ fontSize: 12, color: "#b0b0c0", whiteSpace: "nowrap" }}>
        Site fait par <strong style={{ color: "#a78bfa" }}>KLIK</strong>
      </span>
      <span style={{ fontSize: 12, color: "#45454f" }}>|</span>
      <span style={{ fontSize: 12, color: "#b0b0c0" }}>© {new Date().getFullYear()}</span>
    </a>
  );
}

// Wrapper shown inline at footer (with spacing)
function KlikBadgeWrapper() {
  return (
    <div style={{ display: "flex", justifyContent: "center", marginTop: 28, paddingBottom: 8 }}>
      <KlikBadge />
    </div>
  );
}

// Floating language toggle — fixed bottom-right corner
function LangToggle({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  const LANGS: Lang[] = ["fr", "en", "ar"];
  const LABELS: Record<Lang, string> = { fr: "FR", en: "EN", ar: "ع" };
  const next = LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length];
  return (
    <button
      onClick={() => onChange(next)}
      style={{
        position: "fixed", bottom: 72, right: 16, zIndex: 60,
        width: 40, height: 40, borderRadius: "50%",
        background: "rgba(10,10,11,0.75)", backdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.18)",
        color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer",
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
      }}
      title="Changer de langue"
    >
      {LABELS[lang]}
    </button>
  );
}
