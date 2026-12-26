"use client";
import React, { useRef, useState } from "react";
import { Check, ChevronDown, ChevronLeft, RotateCcw } from "lucide-react";
import { AdhkarItem } from "@/lib/data";
import { vibrate, playTick } from "@/lib/storage";

const HOLD_DELAY = 320;
const HOLD_INTERVAL = 90;

type Props = {
  title: string;
  subtitle?: string;
  accent: string;
  icon: React.ReactNode;
  items: AdhkarItem[];
  counts: Record<string, number>;
  onCount: (id: string, n: number) => void;
  onExit: () => void;
  soundOn: boolean;
  onFinish?: () => void;
  finishLabel?: string;
};

function Body({ item, count, accent, onCount, soundOn }: {
  item: AdhkarItem; count: number; accent: string; onCount: (n: number) => void; soundOn: boolean;
}) {
  const live = useRef(count);
  live.current = count;
  const t1 = useRef<ReturnType<typeof setTimeout> | null>(null);
  const t2 = useRef<ReturnType<typeof setInterval> | null>(null);
  const done = count >= item.repetitions;

  const clear = () => {
    if (t1.current) clearTimeout(t1.current);
    if (t2.current) clearInterval(t2.current);
    t1.current = t2.current = null;
  };
  const inc = () => {
    if (live.current >= item.repetitions) { clear(); return; }
    live.current += 1;
    vibrate(item.isCounter ? 6 : 15);
    if (soundOn && item.isCounter) playTick();
    onCount(live.current);
  };
  const hold = () => {
    if (!item.isCounter) return;
    inc();
    t1.current = setTimeout(() => { t2.current = setInterval(inc, HOLD_INTERVAL); }, HOLD_DELAY);
  };

  return (
    <div className="acc-body">
      <div className="font-arabic acc-arabic" dir="rtl">{item.arabic}</div>

      <div className="acc-actions">
        {item.isCounter ? (
          <button
            onPointerDown={hold} onPointerUp={clear} onPointerLeave={clear} onPointerCancel={clear}
            className="acc-counter mc-btn mc-scale-tap"
            style={{ borderColor: `${accent}66`, color: accent, background: done ? `${accent}22` : "transparent", touchAction: "none" }}
          >
            <span className="font-display" style={{ fontSize: 34 }}>{count}</span>
            <span style={{ fontSize: 14, color: "var(--text-dim)" }}>/ {item.repetitions}</span>
          </button>
        ) : (
          <button
            onClick={inc} disabled={done}
            className={`acc-done mc-btn ${done ? "is-done" : ""}`}
            style={done ? undefined : { background: accent }}
          >
            <span className="acc-done-ico" key={String(done)}><Check size={20} strokeWidth={3} /></span>
            <span>
              {done ? "Récité, qu'Allah accepte" : item.repetitions > 1 ? `Réciter · ${count} / ${item.repetitions}` : "J'ai récité"}
            </span>
          </button>
        )}
        {item.isCounter && (
          <div style={{ fontSize: 12.5, color: "var(--text-dim)", textAlign: "center" }}>
            Touche pour compter · maintiens pour compter en continu
          </div>
        )}
        {count > 0 && (
          <button onClick={() => onCount(0)} className="acc-reset mc-btn">
            <RotateCcw size={13} /> Remettre à zéro
          </button>
        )}
      </div>
    </div>
  );
}

export default function AdhkarAccordion({
  title, subtitle, accent, icon, items, counts, onCount, onExit, soundOn, onFinish, finishLabel,
}: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const doneN = items.filter(i => (counts[i.id] || 0) >= i.repetitions).length;
  const pct = Math.round((doneN / items.length) * 100);
  const all = doneN === items.length;

  return (
    <div className="mc-fade-in" style={{ minHeight: "100vh", paddingBottom: 60, ["--acc" as any]: accent }}>
      <div className="acc-head">
        <button onClick={onExit} className="acc-back mc-btn" aria-label="Retour"><ChevronLeft size={22} /></button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="acc-title">{title}</div>
          {subtitle && <div className="acc-sub">{subtitle}</div>}
        </div>
        <div className="acc-icon" style={{ color: accent, background: `${accent}1f` }}>{icon}</div>
      </div>

      <div style={{ padding: "0 20px" }}>
        <div className="acc-progress-row">
          <span>{doneN} sur {items.length} terminées</span>
          <span style={{ color: accent, fontWeight: 700 }}>{pct}%</span>
        </div>
        <div className="mc-progress-track" style={{ height: 6 }}>
          <div style={{ height: "100%", width: `${pct}%`, background: accent, borderRadius: 999, transition: "width .5s ease" }} />
        </div>
      </div>

      <div style={{ padding: "18px 16px 0", display: "flex", flexDirection: "column", gap: 10 }}>
        {items.map((it, i) => {
          const c = counts[it.id] || 0;
          const done = c >= it.repetitions;
          const isOpen = open === it.id;
          return (
            <div key={it.id} className={`acc-card ${isOpen ? "is-open" : ""} ${done ? "is-done" : ""}`} style={isOpen ? { borderColor: `${accent}66` } : undefined}>
              <button className="acc-row mc-btn" onClick={() => setOpen(isOpen ? null : it.id)} aria-expanded={isOpen}>
                <span className="acc-num" style={done
                  ? { background: accent, color: "#0b0f12" }
                  : { background: `${accent}1a`, color: accent }}>
                  {done ? <Check size={16} strokeWidth={3} /> : i + 1}
                </span>
                <span className="acc-row-title">{it.title}</span>
                <span className="acc-badge">{it.repetitions > 1 ? `×${it.repetitions}` : ""}</span>
                <ChevronDown size={20} className="acc-chev" style={{ transform: isOpen ? "rotate(180deg)" : "none" }} />
              </button>
              {isOpen && (
                <Body item={it} count={c} accent={accent} soundOn={soundOn} onCount={(n) => { onCount(it.id, n); if (n >= it.repetitions) setTimeout(() => setOpen(o => (o === it.id ? null : o)), 900); }} />
              )}
            </div>
          );
        })}
      </div>

      {onFinish && all && (
        <div style={{ padding: "22px 16px 0" }}>
          <button onClick={onFinish} className="mc-cta mc-btn mc-scale-tap">{finishLabel ?? "Terminer"}</button>
        </div>
      )}
    </div>
  );
}
