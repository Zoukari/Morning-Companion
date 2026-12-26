"use client";
import React, { useState } from "react";
import { Flame, ShieldCheck, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { AppData, DayData, LEVELS, defaultDay, PrayerState, todayKey, isDayComplete } from "@/lib/types";
import { HADITH_COLLECTION } from "@/lib/data";
import { TopBar } from "../ui";

const DAY_MS = 86400000;
const PRAYERS = [
  { key: "fajr",    arabic: "الفجر",  fr: "Fajr" },
  { key: "dhuhr",   arabic: "الظهر",  fr: "Dhuhr" },
  { key: "asr",     arabic: "العصر",  fr: "Asr" },
  { key: "maghrib", arabic: "المغرب", fr: "Maghrib" },
  { key: "isha",    arabic: "العشاء", fr: "Isha" },
] as const;
const WD = ["L", "M", "M", "J", "V", "S", "D"];
const NEXT_STATE: Record<PrayerState, PrayerState> = { none: "home", home: "mosque", mosque: "none" };
const EMPTY_PRAYERS = { fajr: "none", dhuhr: "none", asr: "none", maghrib: "none", isha: "none" } as const;

type View = "main" | "levels" | "topic" | "hadith";
type TopicMeta = { emoji: string; label: string };

const TOPIC_META: Record<string, TopicMeta & Record<string, string>> = {
  foi: { emoji: "🌟", label: "Foi" },
  salat: { emoji: "🕌", label: "Prière" },
  dhikr: { emoji: "📿", label: "Dhikr/Dua" },
  coran: { emoji: "📖", label: "Coran" },
  sadaqa: { emoji: "💝", label: "Sadaqa" },
  tawbah: { emoji: "🌿", label: "Repentir" },
  sabr: { emoji: "⚖️", label: "Patience" },
  tawakkul: { emoji: "🤲", label: "Tawakkul" },
  famille: { emoji: "👨‍👩‍👧", label: "Famille" },
  caractere: { emoji: "💎", label: "Caractère" },
  connaissance: { emoji: "🎓", label: "Science" },
  fraternite: { emoji: "🤝", label: "Fraternité" },
  zuhd: { emoji: "🌙", label: "Zuhd" },
  ihsan: { emoji: "✨", label: "Ihsan" },
  adoration: { emoji: "🌸", label: "Adoration" },
  mort: { emoji: "⏳", label: "Âkhira" },
  sawm: { emoji: "🌙", label: "Jeûne" },
  mariage: { emoji: "💍", label: "Mariage" },
  voisin: { emoji: "🏘️", label: "Voisinage" },
  commerce: { emoji: "🏪", label: "Commerce" },
  leadership: { emoji: "👑", label: "Justice" },
  purification: { emoji: "💧", label: "Purification" },
  miséricorde: { emoji: "💙", label: "Miséricorde" },
  ethique: { emoji: "🧭", label: "Éthique" },
};
const FALLBACK_META: TopicMeta = { emoji: "📚", label: "Autre" };

// Les clés de jour de l'app sont des dates UTC (voir todayKey) : on reste cohérent.
const keyDate = (key: string) => new Date(key + "T00:00:00Z");
const prayedOf = (rec?: DayData) => Object.values(rec?.prayers ?? {}).filter(p => p && p !== "none").length;
// 0 rien · 1 partiel (adhkar ou ≥3 prières) · 2 presque (adhkar + 1-2 prières) · 3 complet
const statusOf = (rec?: DayData) => {
  if (!rec) return 0;
  const p = prayedOf(rec);
  if (isDayComplete(rec)) return 3;
  if (rec.adhkarCompleted && p > 0) return 2;
  if (rec.adhkarCompleted || p >= 3) return 1;
  return 0;
};

export default function Dashboard({ app, setDayForDate, onExit, onReflection }: {
  app: AppData;
  setDayForDate: (date: string, updater: (d: DayData) => DayData) => void;
  onExit: () => void;
  onReflection: () => void;
}) {
  const [view, setView] = useState<View>("main");
  const [activeTopic, setActiveTopic] = useState("");
  const [activeHadith, setActiveHadith] = useState<typeof HADITH_COLLECTION[0] | null>(null);
  const [search, setSearch] = useState("");
  const [editingDate, setEditingDate] = useState<string | null>(null);

  const currentLevel = Math.min(LEVELS.length - 1, Math.max(0, Math.floor(app.level ?? 0)));
  const lv = LEVELS[currentLevel];
  const nextLv = LEVELS[currentLevel + 1] ?? null;
  const streak = app.streak ?? 0;
  const total = app.totalDaysCompleted ?? 0;

  const today = todayKey();
  const days28 = Array.from({ length: 28 }, (_, i) => {
    const key = new Date(Date.now() - (27 - i) * DAY_MS).toISOString().slice(0, 10);
    const rec: DayData | undefined = app.days?.[key];
    const dt = keyDate(key);
    return { key, dayNum: dt.getUTCDate(), wd: (dt.getUTCDay() + 6) % 7, s: statusOf(rec), isToday: key === today };
  });
  const week = days28.slice(21);
  const lead = days28[0].wd;

  const todayRec: DayData = app.days?.[today] ?? defaultDay();
  const todayPrayed = prayedOf(todayRec);
  const todayParts = (todayRec.adhkarCompleted ? 1 : 0) + todayPrayed;
  const todayPct = Math.round((todayParts / 6) * 100);
  const R = 36, C = 2 * Math.PI * R;

  const byTopic: Record<string, typeof HADITH_COLLECTION> = {};
  for (const h of HADITH_COLLECTION) {
    (byTopic[h.topic] ??= []).push(h);
  }
  const topics = Object.entries(byTopic).sort((a, b) => b[1].length - a[1].length);
  const q = search.trim().toLowerCase();
  const filteredHadith = activeTopic
    ? (byTopic[activeTopic] ?? []).filter(h => !q || h.french.toLowerCase().includes(q) || h.arabic.includes(search.trim()))
    : [];

  const cyclePrayer = (date: string, key: keyof typeof EMPTY_PRAYERS) =>
    setDayForDate(date, d => {
      const pr = { ...EMPTY_PRAYERS, ...(d.prayers ?? {}) };
      return { ...d, prayers: { ...pr, [key]: NEXT_STATE[pr[key] as PrayerState] } };
    });

  const Back = ({ label, onClick }: { label: string; onClick: () => void }) => (
    <button onClick={onClick} className="mc-btn db-back"><ChevronLeft size={20} /> {label}</button>
  );

  const PrayerRow = ({ date, rec }: { date: string; rec: DayData }) => (
    <div className="db-prayers">
      {PRAYERS.map(({ key, arabic, fr }) => {
        const st = ((rec.prayers?.[key] ?? "none") as PrayerState);
        return (
          <button key={key} onClick={() => cyclePrayer(date, key)} className="mc-btn db-pr" data-s={st}
            aria-label={`${fr} : ${st === "home" ? "maison" : st === "mosque" ? "mosquée" : "non priée"}`}>
            <span className="font-arabic" dir="rtl" style={{ fontSize: 17 }}>{arabic}</span>
            <span className="db-pr-fr">{fr}</span>
            <span style={{ fontSize: 18, lineHeight: 1 }}>{st === "home" ? "🏠" : st === "mosque" ? "🕌" : "○"}</span>
          </button>
        );
      })}
    </div>
  );

  // ── Édition d'un jour ───────────────────────────────────────────────
  if (editingDate) {
    const rec = app.days?.[editingDate] ?? defaultDay();
    const label = editingDate === today ? "Aujourd'hui"
      : keyDate(editingDate).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
    return (
      <div className="mc-fade-in db-wrap">
        <Back label="Retour" onClick={() => setEditingDate(null)} />
        <div className="db-body">
          <div className="font-display" style={{ fontSize: 26, textTransform: "capitalize" }}>{label}</div>
          <div className="mc-card db-card">
            <div className="db-label">Prières</div>
            <div className="db-hint" style={{ marginTop: 4 }}>Touche pour changer : ○ non priée · 🏠 maison · 🕌 mosquée</div>
            <PrayerRow date={editingDate} rec={rec} />
          </div>
          <div className="db-hint" style={{ lineHeight: 1.5, padding: "0 4px" }}>
            Modifier un jour passé recalcule ta série et ton niveau.
          </div>
        </div>
      </div>
    );
  }

  // ── Détail hadith ───────────────────────────────────────────────────
  if (view === "hadith" && activeHadith) {
    const h = activeHadith;
    const meta = TOPIC_META[h.topic] ?? FALLBACK_META;
    return (
      <div className="mc-fade-in db-wrap">
        <Back label={meta.label} onClick={() => setView("topic")} />
        <div className="db-body">
          <div className="mc-card db-card" style={{ padding: 22 }}>
            <div className="font-arabic" dir="rtl" style={{ fontSize: 24, lineHeight: 2, color: "var(--text)", marginBottom: 16 }}>{h.arabic}</div>
            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16 }}>
              <div style={{ fontSize: 16, color: "var(--text)", lineHeight: 1.6, marginBottom: 8 }}>« {h.french} »</div>
              <div className="db-hint">— {h.source}</div>
            </div>
          </div>
          {h.explanation && (
            <div className="mc-card db-card">
              <div style={{ fontSize: 13, color: "var(--gold)", fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>Explication</div>
              <div style={{ fontSize: 15, color: "var(--text-dim)", lineHeight: 1.75 }}>{h.explanation}</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Liste d'un thème ────────────────────────────────────────────────
  if (view === "topic") {
    const meta = TOPIC_META[activeTopic] ?? FALLBACK_META;
    return (
      <div className="mc-fade-in db-wrap">
        <Back label="Thèmes" onClick={() => { setView("main"); setSearch(""); }} />
        <div className="db-body">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 34 }}>{meta.emoji}</span>
            <div>
              <div className="font-display" style={{ fontSize: 24 }}>{meta.label}</div>
              <div className="db-hint">{byTopic[activeTopic]?.length ?? 0} hadiths</div>
            </div>
          </div>
          <div style={{ position: "relative" }}>
            <Search size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-faint)" }} />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Chercher…"
              style={{ width: "100%", background: "var(--card)", border: "1px solid var(--border)", borderRadius: 14, color: "var(--text)", padding: "12px 14px 12px 38px", fontSize: 16, boxSizing: "border-box" }} />
          </div>
          {filteredHadith.length === 0 && <div className="db-hint" style={{ textAlign: "center", padding: 20 }}>Aucun résultat.</div>}
          {filteredHadith.map(h => (
            <button key={h.id} onClick={() => { setActiveHadith(h); setView("hadith"); }} className="mc-btn mc-card db-card"
              style={{ textAlign: "left", cursor: "pointer", width: "100%", fontFamily: "inherit", color: "inherit" }}>
              <div className="font-arabic" dir="rtl" style={{ fontSize: 18, lineHeight: 1.8, color: "var(--text)", marginBottom: 6 }}>
                {h.arabic.length > 80 ? h.arabic.slice(0, 80) + "…" : h.arabic}
              </div>
              <div style={{ fontSize: 14, color: "var(--text-dim)", lineHeight: 1.5 }}>
                {h.french.length > 90 ? h.french.slice(0, 90) + "…" : h.french}
              </div>
              <div className="db-hint" style={{ marginTop: 6 }}>{h.source.slice(0, 50)}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ── Niveaux ─────────────────────────────────────────────────────────
  if (view === "levels") {
    return (
      <div className="mc-fade-in db-wrap">
        <Back label="Retour" onClick={() => setView("main")} />
        <div className="db-body">
          <div className="mc-card db-card" style={{ fontSize: 14, color: "var(--text-dim)", lineHeight: 1.6 }}>
            Complète les adhkar + au moins 3 prières pour monter. 1 jour manqué = grâce · 2 jours = −1 niveau · 3 jours = −2 · 4 à 6 jours = −3 · 7 jours ou plus = retour à 0.
          </div>
          {LEVELS.map(l => (
            <div key={l.number} className={`db-row${l.number === currentLevel ? " is-cur" : ""}${l.number > currentLevel ? " is-locked" : ""}`}>
              <div style={{ width: 46, height: 46, borderRadius: "50%", flexShrink: 0, background: "var(--track)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{l.emoji}</div>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ fontWeight: 700, fontSize: 16, color: "var(--text)" }}>{l.number}. {l.name}</span>
                  <span className="font-arabic" dir="rtl" style={{ fontSize: 15, color: "var(--text-dim)" }}>{l.arabic}</span>
                  {l.number === currentLevel && <span style={{ fontSize: 12, background: "var(--primary)", color: "var(--on-primary)", borderRadius: 99, padding: "2px 10px", fontWeight: 700 }}>Tu es ici</span>}
                </div>
                <div style={{ fontSize: 14, color: "var(--text-dim)", marginTop: 4, lineHeight: 1.45 }}>{l.description}</div>
                <div className="db-hint" style={{ marginTop: 4 }}>{l.threshold === 0 ? "Départ" : `${l.threshold} jours de suite`}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Principal ───────────────────────────────────────────────────────
  const remaining = nextLv ? Math.max(0, nextLv.threshold - streak) : 0;
  return (
    <div className="mc-fade-in db-wrap">
      <TopBar title="Tableau de bord" onBack={onExit} />
      <div className="db-body">

        <div className="db-hero">
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, opacity: .9 }}><Flame size={16} /> Série en cours</div>
            <div className="db-hero-num">{streak}</div>
            <div className="db-hero-sub">{streak > 1 ? "jours de suite" : "jour"} · {lv.emoji} {lv.name}</div>
          </div>
          <div className="db-ring" aria-label={`Aujourd'hui ${todayPct}%`}>
            <svg viewBox="0 0 84 84">
              <circle cx="42" cy="42" r={R} fill="none" stroke="var(--hero-track)" strokeWidth="8" />
              <circle cx="42" cy="42" r={R} fill="none" stroke="var(--hero-accent)" strokeWidth="8" strokeLinecap="round"
                strokeDasharray={C} strokeDashoffset={C * (1 - todayPct / 100)} style={{ transition: "stroke-dashoffset .6s ease" }} />
            </svg>
            <div className="db-ring-t"><b>{todayPct}%</b><span>aujourd'hui</span></div>
          </div>
        </div>

        <div className="db-stats">
          <div className="mc-card db-card">
            <ShieldCheck size={18} color="var(--emerald)" />
            <div className="db-stat-num">{total}</div>
            <div className="db-label">jours accomplis</div>
          </div>
          <div className="mc-card db-card">
            <span style={{ fontSize: 18 }}>🕌</span>
            <div className="db-stat-num">{todayPrayed}<span style={{ fontSize: 18, color: "var(--text-faint)" }}>/5</span></div>
            <div className="db-label">prières aujourd'hui</div>
          </div>
        </div>

        <div className="mc-card db-card">
          <div className="db-label">Prières du jour</div>
          <PrayerRow date={today} rec={todayRec} />
          <div className="db-hint" style={{ marginTop: 10 }}>{todayRec.adhkarCompleted ? "Adhkar du matin faits ✓" : "Adhkar du matin pas encore faits"}</div>
        </div>

        <div className="mc-card db-card">
          <div className="db-label">Cette semaine</div>
          <div className="db-week">
            {week.map(d => (
              <button key={d.key} className={`db-wd${d.isToday ? " is-today" : ""}`} onClick={() => setEditingDate(d.key)}>
                <span>{WD[d.wd]}</span>
                <span className="db-dot" data-s={d.s}>{d.s === 3 ? "✓" : d.dayNum}</span>
              </button>
            ))}
          </div>
        </div>

        <button onClick={() => setView("levels")} className="mc-btn mc-card db-card db-lvl">
          <span style={{ fontSize: 40 }}>{lv.emoji}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="db-hint">Niveau {lv.number}</div>
            <div className="font-display" style={{ fontSize: 22, color: "var(--text)" }}>{lv.name} <span className="font-arabic" dir="rtl" style={{ fontSize: 16, color: "var(--text-dim)" }}>{lv.arabic}</span></div>
            {nextLv ? (
              <>
                <div className="db-bar"><div style={{ width: `${Math.min(100, Math.max(0, (streak / Math.max(1, nextLv.threshold)) * 100))}%` }} /></div>
                <div className="db-hint" style={{ marginTop: 6 }}>Encore {remaining} jour{remaining > 1 ? "s" : ""} → {nextLv.emoji} {nextLv.name}</div>
              </>
            ) : <div className="db-hint" style={{ marginTop: 6 }}>Niveau maximum atteint</div>}
          </div>
          <ChevronRight size={20} color="var(--text-faint)" />
        </button>

        <div className="mc-card db-card">
          <div className="db-label">28 derniers jours</div>
          <div className="db-cal">
            {WD.map((w, i) => <div key={"h" + i} className="db-cal-h">{w}</div>)}
            {Array.from({ length: lead }, (_, i) => <div key={"e" + i} className="db-cell is-empty" />)}
            {days28.map(d => (
              <button key={d.key} className={`db-cell${d.isToday ? " is-today" : ""}`} data-s={d.s} onClick={() => setEditingDate(d.key)}>{d.dayNum}</button>
            ))}
          </div>
          <div className="db-legend">
            <span><i data-s="3" />Complet</span><span><i data-s="2" />Adhkar + prières</span><span><i data-s="1" />Partiel</span><span><i />Rien</span>
          </div>
          <div className="db-hint" style={{ marginTop: 8 }}>Touche un jour pour le modifier.</div>
        </div>

        <div className="mc-card db-card">
          <div style={{ fontSize: 17, fontWeight: 600, color: "var(--text)" }}>Hadiths et explications</div>
          <div className="db-hint" style={{ marginTop: 2 }}>{HADITH_COLLECTION.length} hadiths · choisis un thème</div>
          <div className="db-topics">
            {topics.map(([topic, list]) => {
              const meta = TOPIC_META[topic] ?? FALLBACK_META;
              return (
                <button key={topic} onClick={() => { setActiveTopic(topic); setSearch(""); setView("topic"); }} className="mc-btn mc-scale-tap db-topic">
                  <span style={{ fontSize: 26 }}>{meta.emoji}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, textAlign: "center", lineHeight: 1.2 }}>{meta.label}</span>
                  <span className="n">{list.length}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button onClick={onReflection} className="mc-btn mc-scale-tap db-ghost">Faire le bilan du jour</button>
      </div>
    </div>
  );
}
