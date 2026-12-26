"use client";
import React, { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { DayData } from "@/lib/types";
import { MES_DUAS } from "@/lib/data";
import { MES_ITEMS, DUA_BY_ID, entryToItem } from "@/lib/mesduas";
import AdhkarAccordion from "../AdhkarAccordion";

export default function MesDuasAdhkar({
  day, setDay, onExit, soundOn, favIds, onToggleFav,
}: {
  favIds: string[];
  onToggleFav: (id: string) => void;
  day: DayData;
  setDay: (updater: (d: DayData) => DayData) => void;
  onDone: () => void;
  onExit: () => void;
  soundOn: boolean;
}) {
  const [catId, setCatId] = useState<string | null>(null);
  const counts = day.mesDuasRepCounts || {};
  const favItems = favIds.map(id => DUA_BY_ID[id]).filter(Boolean).map(entryToItem);
  const cats = [
    { id: "quotidien", emoji: "🤲", title: "Mes duas du quotidien", desc: "Mon enchaînement personnel", items: MES_ITEMS },
    { id: "choisies", emoji: "⭐", title: "Mes duas choisies", desc: "Celles que j'ajoute depuis « Duas occasionnelles »", items: favItems },
  ];
  const cat = cats.find(c => c.id === catId) || null;

  const onCount = (id: string, n: number) =>
    setDay(d => {
      const c = { ...(d.mesDuasRepCounts || {}), [id]: n };
      const doneN = MES_DUAS.filter(i => (c[i.id] || 0) >= i.repetitions).length;
      return { ...d, mesDuasRepCounts: c, mesDuasIndex: doneN, mesDuasCompleted: doneN === MES_DUAS.length };
    });

  if (cat && cat.items.length > 0) {
    return (
      <AdhkarAccordion
        key={cat.id}
        title={cat.title} subtitle={cat.desc} accent="#c2603a" icon={<span style={{ fontSize: 20 }}>{cat.emoji}</span>}
        items={cat.items} counts={counts} onCount={onCount}
        favIds={favIds} onToggleFav={cat.id === "choisies" ? onToggleFav : undefined}
        onExit={() => setCatId(null)} soundOn={soundOn}
      />
    );
  }

  const total = MES_ITEMS.length + favItems.length;
  return (
    <div className="mc-fade-in" style={{ minHeight: "100vh", paddingBottom: 70 }}>
      <div className="acc-head">
        <button onClick={onExit} className="acc-back mc-btn" aria-label="Retour"><ChevronLeft size={22} /></button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="acc-title">Mes duas</div>
          <div className="acc-sub">{total} duas</div>
        </div>
        <div className="acc-icon" style={{ fontSize: 20 }}>💛</div>
      </div>
      <div style={{ padding: "6px 16px 0" }}>
        <div className="mc-grid">
          {cats.map(c => {
            const done = c.items.filter(i => (counts[i.id] || 0) >= i.repetitions).length;
            const empty = c.items.length === 0;
            return (
              <button key={c.id} onClick={() => setCatId(c.id)} disabled={empty} className={`mc-cat mc-btn mc-scale-tap ${!empty && done === c.items.length ? "is-done" : ""}`}>
                <span className="mc-cat-emoji">{c.emoji}</span>
                <span className="mc-book-title">{c.title}</span>
                <span className="mc-cat-desc">{c.desc}</span>
                <span className="mc-cat-count">{empty ? "Aucune pour l'instant" : `${done} / ${c.items.length} lues`}</span>
              </button>
            );
          })}
        </div>
        <p style={{ color: "var(--text-dim)", fontSize: 13.5, lineHeight: 1.5, margin: "18px 4px 0" }}>
          Pour ajouter une dua ici : ouvre « Duas occasionnelles », choisis une rubrique, ouvre la dua et touche « Ajouter à mes duas ».
        </p>
      </div>
    </div>
  );
}
