"use client";
import React from "react";
import { Sun } from "lucide-react";
import { DayData } from "@/lib/types";
import { ADHKAR } from "@/lib/data";
import AdhkarAccordion from "../AdhkarAccordion";

export default function Adhkar({
  day, setDay, onDone, onExit, soundOn,
}: {
  day: DayData;
  setDay: (updater: (d: DayData) => DayData) => void;
  onDone: () => void;
  onExit: () => void;
  soundOn: boolean;
}) {
  const onCount = (id: string, n: number) =>
    setDay(d => {
      const counts = { ...d.adhkarRepCounts, [id]: n };
      const doneN = ADHKAR.filter(i => (counts[i.id] || 0) >= i.repetitions).length;
      return { ...d, adhkarRepCounts: counts, adhkarIndex: doneN, adhkarCompleted: doneN === ADHKAR.length };
    });
  return (
    <AdhkarAccordion
      title={"Adhkar du matin"} subtitle={"Commence ta journée avec Allah"} accent="#e2b867" icon={<Sun size={20} />}
      items={ADHKAR} counts={day.adhkarRepCounts} onCount={onCount}
      onExit={onExit} soundOn={soundOn} onFinish={onDone} finishLabel="Terminer les adhkar"
    />
  );
}
