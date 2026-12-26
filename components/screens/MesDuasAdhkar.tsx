"use client";
import React, { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { DayData } from "@/lib/types";
import { MES_DUAS } from "@/lib/data";
import { MES_CATEGORIES } from "@/lib/mesduas";
import AdhkarAccordion from "../AdhkarAccordion";

export default function MesDuasAdhkar({
  day, setDay, onExit, soundOn,
}: {
  day: DayData;
  setDay: (updater: (d: DayData) => DayData) => void;
  onDone: () => void;
  onExit: () => void;
  soundOn: boolean;
}) {
  const [catId, setCatId] = useState<string | null>(null);
  const counts = day.mesDuasRepCounts || {};
  const cat = MES_CATEGORIES.find(c => c.id === catId) || null;

  const onCount = (id: string, n: number) =>
    setDay(d => {
      const c = { ...(d.mesDuasRepCounts || {}), [id]: n };
      const doneN = MES_DUAS.filter(i => (c[i.id] || 0) >= i.repetitions).length;
      return { ...d, mesDuasRepCounts: c, mesDuasIndex: doneN, mesDuasCompleted: doneN === MES_DUAS.length };
    });

  if (cat) {
    return (
      <AdhkarAccordion
        key={cat.id}
        title={cat.title} subtitle={cat.desc} accent="#c2603a" icon={<span style={{ fontSize: 20 }}>{cat.emoji}</span>}
        items={cat.items} counts={counts} onCount={onCount}
        onExit={() => setCatId(null)} soundOn={soundOn}
      />
    );
  }

  const total = MES_CATEGORIES.reduce((n, c) => n + c.items.length, 0);
  return (
    <div className="mc-fade-in" style={{ minHeight: "100vh", paddingBottom: 70 }}>
      <div className="acc-head">
        <button onClick={onExit} className="acc-back mc-btn" aria-label="Retour"><ChevronLeft size={22} /></button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="acc-title">Mes duas</div>
          <div className="acc-sub">{total} duas · {MES_CATEGORIES.length} catégories</div>
        </div>
        <div className="acc-icon" style={{ fontSize: 20 }}>💛</div>
      </div>
      <div style={{ padding: "6px 16px 0" }}>
        <div className="mc-grid">
          {MES_CATEGORIES.map(c => {
            const done = c.items.filter(i => (counts[i.id] || 0) >= i.repetitions).length;
            const all = done === c.items.length;
            return (
              <button key={c.id} onClick={() => setCatId(c.id)} className={`mc-cat mc-btn mc-scale-tap ${all ? "is-done" : ""}`}>
                <span className="mc-cat-emoji">{c.emoji}</span>
                <span className="mc-book-title">{c.title}</span>
                <span className="mc-cat-desc">{c.desc}</span>
                <span className="mc-cat-count">{all ? "✓ Terminé" : `${done} / ${c.items.length} lues`}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
