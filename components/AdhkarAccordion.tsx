"use client";
import React, { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronLeft, ChevronRight, X, RotateCcw } from "lucide-react";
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
  favIds?: string[];
  lockedIds?: string[];
  onToggleFav?: (id: string) => void;
};

function CounterButton({ item, count, onInc }: { item: AdhkarItem; count: number; onInc: () => void }) {
  const t1 = useRef<ReturnType<typeof setTimeout> | null>(null);
  const t2 = useRef<ReturnType<typeof setInterval> | null>(null);
  const clear = () => {
    if (t1.current) clearTimeout(t1.current);
    if (t2.current) clearInterval(t2.current);
    t1.current = t2.current = null;
  };
  const hold = () => {
    onInc();
    t1.current = setTimeout(() => { t2.current = setInterval(onInc, HOLD_INTERVAL); }, HOLD_DELAY);
  };
  const done = count >= item.repetitions;
  return (
    <button
      onPointerDown={hold} onPointerUp={clear} onPointerLeave={clear} onPointerCancel={clear}
      className={`rd-counter mc-btn mc-scale-tap ${done ? "is-done" : ""}`}
      style={{ touchAction: "none" }}
    >
      <span className="font-display" style={{ fontSize: 44, lineHeight: 1 }}>{count}</span>
      <span style={{ fontSize: 14, opacity: 0.8 }}>sur {item.repetitions}</span>
    </button>
  );
}

export default function AdhkarAccordion({
  title, subtitle, accent, icon, items, counts, onCount, onExit, soundOn, onFinish, finishLabel, favIds, lockedIds, onToggleFav,
}: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const advancing = useRef(false);
  const touchX = useRef<number | null>(null);

  const isDone = (i: AdhkarItem) => (counts[i.id] || 0) >= i.repetitions;
  const doneN = items.filter(isDone).length;
  const pct = Math.round((doneN / items.length) * 100);
  const all = doneN === items.length;
  const nextIdx = items.findIndex(i => !isDone(i));

  const goTo = (n: number) => {
    advancing.current = false;
    if (n < 0) return;
    if (n >= items.length) { setOpen(null); return; }
    setOpen(n);
  };

  const inc = (idx: number) => {
    const it = items[idx];
    const cur = counts[it.id] || 0;
    if (cur >= it.repetitions) return;
    const n = cur + 1;
    vibrate(it.isCounter ? 6 : 15);
    if (soundOn && it.isCounter) playTick();
    onCount(it.id, n);
    if (n >= it.repetitions && !advancing.current) {
      advancing.current = true;
      setTimeout(() => goTo(idx + 1), 650);
    }
  };

  const cur = open !== null ? items[open] : null;
  const curCount = cur ? counts[cur.id] || 0 : 0;
  const curDone = cur ? curCount >= cur.repetitions : false;

  return (
    <div className="mc-fade-in" style={{ minHeight: "100vh", paddingBottom: 70 }}>
      <div className="acc-head">
        <button onClick={onExit} className="acc-back mc-btn" aria-label="Retour"><ChevronLeft size={22} /></button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="acc-title">{title}</div>
          {subtitle && <div className="acc-sub">{subtitle}</div>}
        </div>
        <div className="acc-icon" style={{ color: accent, background: `${accent}22` }}>{icon}</div>
      </div>

      <div style={{ padding: "0 20px" }}>
        <div className="acc-progress-row">
          <span>{doneN} sur {items.length} lues</span>
          <span style={{ fontWeight: 700 }}>{pct}%</span>
        </div>
        <div className="mc-progress-track" style={{ height: 6 }}>
          <div className="mc-progress-fill" style={{ height: "100%", width: `${pct}%`, borderRadius: 999 }} />
        </div>
      </div>

      <div className="rd-list">
        {items.map((it, i) => {
          const c = counts[it.id] || 0;
          const done = c >= it.repetitions;
          const isNext = i === nextIdx;
          return (
            <button key={it.id} onClick={() => setOpen(i)} className={`rd-row mc-btn ${done ? "is-done" : ""} ${isNext ? "is-next" : ""}`}>
              <span className="rd-check">{done ? <Check size={15} strokeWidth={3.5} /> : <span>{i + 1}</span>}</span>
              <span className="rd-main">
                <span className="rd-title">{favIds?.includes(it.id) || lockedIds?.includes(it.id) ? "⭐ " : ""}{it.title}{it.repetitions > 1 ? <em> ×{it.repetitions}</em> : null}</span>
                {it.situation && <span className="rd-sit">🕒 À dire : {it.situation}</span>}
                <span className="font-arabic rd-preview" dir="rtl">{it.arabic}</span>
                {isNext && <span className="rd-cta">{doneN === 0 ? "Commencer" : "Continuer"}</span>}
              </span>
            </button>
          );
        })}
      </div>

      {onFinish && all && (
        <div style={{ padding: "22px 16px 0" }}>
          <button onClick={onFinish} className="mc-cta mc-btn mc-scale-tap">{finishLabel ?? "Terminer"}</button>
        </div>
      )}

      {cur && open !== null && typeof document !== "undefined" && createPortal(
        <div className="rd-sheet"
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 70) goTo(dx < 0 ? open + 1 : open - 1);
          }}>
          <div className="rd-top">
            <div className="rd-segs">
              {items.map((it, i) => (
                <button key={it.id} onClick={() => goTo(i)} aria-label={`Dua ${i + 1}`}
                  className={`rd-seg ${isDone(it) ? "is-done" : ""} ${i === open ? "is-cur" : ""}`} />
              ))}
            </div>
            <div className="rd-bar">
              <button onClick={() => setOpen(null)} className="rd-x mc-btn" aria-label="Fermer"><X size={20} /></button>
              <span>{open + 1} / {items.length}</span>
            </div>
          </div>

          <div key={cur.id} className="rd-card mc-fade-in">
            <div className="rd-kicker">{title}</div>
            <div className="rd-card-title">{cur.title}</div>
            {cur.situation && <div className="rd-sitchip">🕒 <b>Quand la dire :</b> {cur.situation}</div>}
            <div className="font-arabic rd-arabic" dir="rtl">{cur.arabic}</div>
            {cur.french && <div className="rd-french">« {cur.french} »</div>}
            {cur.source && <div className="rd-source">{cur.source}</div>}
            {lockedIds?.includes(cur.id) ? (
              <div className="rd-fav is-on" style={{ cursor: "default" }}>⭐ Déjà dans mes duas</div>
            ) : onToggleFav && (
              <button onClick={() => onToggleFav(cur.id)} className={`rd-fav mc-btn mc-scale-tap ${favIds?.includes(cur.id) ? "is-on" : ""}`}>
                {favIds?.includes(cur.id) ? "⭐ Dans mes duas (retirer)" : "☆ Ajouter à mes duas"}
              </button>
            )}
            {cur.isCounter && (
              <div style={{ display: "flex", justifyContent: "center", margin: "6px 0 16px" }}>
                <CounterButton item={cur} count={curCount} onInc={() => inc(open)} />
              </div>
            )}
          </div>

          <div className="rd-actions">
            <button onClick={() => goTo(open - 1)} disabled={open === 0} className="rd-nav mc-btn" aria-label="Précédente"><ChevronLeft size={22} /></button>
            {cur.isCounter ? (
              <div className={`rd-amin is-info ${curDone ? "is-done" : ""}`}>{curDone ? "Amin, c'est lu" : "Touche le cercle pour compter"}</div>
            ) : (
              <button onClick={() => inc(open)} disabled={curDone} className={`rd-amin mc-btn mc-scale-tap ${curDone ? "is-done" : ""}`}>
                <Check size={20} strokeWidth={3} />
                {curDone ? "Amin, c'est lu" : cur.repetitions > 1 ? `Amin · ${curCount} / ${cur.repetitions}` : "Amin"}
              </button>
            )}
            <button onClick={() => goTo(open + 1)} className="rd-nav mc-btn" aria-label="Suivante"><ChevronRight size={22} /></button>
          </div>
          {curCount > 0 && (
            <button onClick={() => { advancing.current = false; onCount(cur.id, 0); }} className="acc-reset mc-btn rd-reset">
              <RotateCcw size={13} /> Remettre à zéro
            </button>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}
