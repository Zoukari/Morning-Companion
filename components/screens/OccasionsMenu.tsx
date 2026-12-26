"use client";
import React, { useMemo, useState } from "react";
import { ChevronLeft, Search } from "lucide-react";
import { DuaEntry } from "@/lib/data";
import { ALL_DUAS, entryToItem, MES_LOCKED_IDS } from "@/lib/mesduas";
import AdhkarAccordion from "../AdhkarAccordion";

const TOPIC_META: Record<string, { emoji: string; label: string }> = {
  matin: { emoji: "🌅", label: "Matin" }, soir: { emoji: "🌙", label: "Soir" },
  salat: { emoji: "🕌", label: "Prière" }, istighfar: { emoji: "🌿", label: "Pardon" },
  protection: { emoji: "🛡️", label: "Protection" }, maladie: { emoji: "🩺", label: "Maladie" },
  tristesse: { emoji: "💙", label: "Tristesse" }, rizq: { emoji: "💰", label: "Rizq" },
  parents: { emoji: "👨‍👩‍👧", label: "Parents" }, repas: { emoji: "🍽️", label: "Repas" },
  sommeil: { emoji: "😴", label: "Sommeil" }, connaissance: { emoji: "📚", label: "Connaissance" },
  mosquee: { emoji: "🕌", label: "Mosquée" }, mariage: { emoji: "💍", label: "Mariage" },
  voyage: { emoji: "✈️", label: "Voyage" }, quotidien: { emoji: "⭐", label: "Quotidien" },
  hajj: { emoji: "🕋", label: "Hajj et Omra" }, wudu: { emoji: "🚿", label: "Ablutions" },
  "apres-salat": { emoji: "🙏", label: "Après la prière" }, "avant-salat": { emoji: "🕐", label: "Avant la prière" },
  adhan: { emoji: "📢", label: "Adhan" }, istikhara: { emoji: "🧭", label: "Istikhara" },
  janazah: { emoji: "🕊️", label: "Défunt" }, enfants: { emoji: "👶", label: "Enfants" },
  marche: { emoji: "🏪", label: "Marché" }, vendredi: { emoji: "📅", label: "Vendredi" },
  prophetes: { emoji: "🌙", label: "Duas des prophètes" }, besoin: { emoji: "🚪", label: "Portes fermées" },
  occasions: { emoji: "✨", label: "Occasions" },
  adoration: { emoji: "🕯️", label: "Adoration" }, caractere: { emoji: "🌱", label: "Caractère" },
  coran: { emoji: "📖", label: "Coran" }, dhikr: { emoji: "📿", label: "Dhikr" },
  famille: { emoji: "🏠", label: "Famille" }, foi: { emoji: "🌸", label: "Foi" },
  fraternite: { emoji: "🤝", label: "Fraternité" }, ihsan: { emoji: "💎", label: "Ihsan" },
  commerce: { emoji: "🛒", label: "Commerce" }, sadaqa: { emoji: "🎁", label: "Sadaqa" },
  sabr: { emoji: "⛰️", label: "Patience" }, sawm: { emoji: "🌇", label: "Jeûne" },
  tawbah: { emoji: "🌧️", label: "Repentir" }, tawakkul: { emoji: "🕊️", label: "Confiance en Allah" },
  zuhd: { emoji: "🍃", label: "Détachement" }, mort: { emoji: "🕊️", label: "Mort" },
  purification: { emoji: "💧", label: "Purification" }, voisin: { emoji: "🏘️", label: "Voisin" },
  leadership: { emoji: "👑", label: "Responsabilité" }, ethique: { emoji: "⚖️", label: "Éthique" },
  maison: { emoji: "🏠", label: "Maison" },
  "miséricorde": { emoji: "💗", label: "Miséricorde" },
};
const meta = (t: string) => TOPIC_META[t] ?? { emoji: "🤲", label: t.charAt(0).toUpperCase() + t.slice(1) };

export default function OccasionsMenu({ onExit, favIds, onToggleFav }: { onExit: () => void; favIds: string[]; onToggleFav: (id: string) => void }) {
  const [topic, setTopic] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [counts, setCounts] = useState<Record<string, number>>({});

  const byTopic = useMemo(() => {
    const m: Record<string, DuaEntry[]> = {};
    for (const d of ALL_DUAS) (m[d.topic] ||= []).push(d);
    return m;
  }, []);
  const topics = useMemo(() => Object.entries(byTopic).sort((a, b) => b[1].length - a[1].length), [byTopic]);

  if (topic && byTopic[topic]) {
    const m = meta(topic);
    // les duas perso d'abord
    const list = [...byTopic[topic]].sort((a, b) => Number(b.source.startsWith("Mes duas")) - Number(a.source.startsWith("Mes duas")));
    return (
      <AdhkarAccordion
        key={topic}
        title={m.label} subtitle={`${list.length} dua${list.length > 1 ? "s" : ""}`} accent="#c2603a" icon={<span style={{ fontSize: 20 }}>{m.emoji}</span>}
        items={list.map(entryToItem)} counts={counts}
        onCount={(id, n) => setCounts(c => ({ ...c, [id]: n }))}
        favIds={favIds} lockedIds={MES_LOCKED_IDS} onToggleFav={onToggleFav}
        onExit={() => setTopic(null)} soundOn={false}
      />
    );
  }

  const shown = q.trim()
    ? topics.filter(([t]) => meta(t).label.toLowerCase().includes(q.trim().toLowerCase()))
    : topics;
  return (
    <div className="mc-fade-in" style={{ minHeight: "100vh", paddingBottom: 70 }}>
      <div className="acc-head">
        <button onClick={onExit} className="acc-back mc-btn" aria-label="Retour"><ChevronLeft size={22} /></button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="acc-title">Duas occasionnelles</div>
          <div className="acc-sub">{ALL_DUAS.length} duas · {topics.length} rubriques</div>
        </div>
        <div className="acc-icon" style={{ fontSize: 20 }}>✨</div>
      </div>
      <div style={{ padding: "4px 16px 0" }}>
        <label className="mc-search">
          <Search size={16} />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Chercher une rubrique (voyage, rizq…)" />
        </label>
        <div className="mc-grid" style={{ marginTop: 14 }}>
          {shown.map(([t, list]) => {
            const m = meta(t);
            const perso = list.filter(d => d.source.startsWith("Mes duas")).length;
            return (
              <button key={t} onClick={() => setTopic(t)} className="mc-cat mc-btn mc-scale-tap">
                <span className="mc-cat-emoji">{m.emoji}</span>
                <span className="mc-book-title">{m.label}</span>
                <span className="mc-cat-count">{list.length} dua{list.length > 1 ? "s" : ""}{perso ? ` · dont ${perso} à moi` : ""}</span>
              </button>
            );
          })}
        </div>
        {shown.length === 0 && <div style={{ textAlign: "center", color: "var(--text-dim)", padding: 30 }}>Aucune rubrique</div>}
      </div>
    </div>
  );
}
