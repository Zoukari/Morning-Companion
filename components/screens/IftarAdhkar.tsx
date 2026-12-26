"use client";
import React from "react";
import { Sunset } from "lucide-react";
import { DayData } from "@/lib/types";
import { IFTAR_ADHKAR } from "@/lib/data";
import AdhkarAccordion from "../AdhkarAccordion";

export default function IftarAdhkar({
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
      const counts = { ...d.iftarAdhkarRepCounts, [id]: n };
      const doneN = IFTAR_ADHKAR.filter(i => (counts[i.id] || 0) >= i.repetitions).length;
      return { ...d, iftarAdhkarRepCounts: counts, iftarAdhkarIndex: doneN, iftarAdhkarCompleted: doneN === IFTAR_ADHKAR.length };
    });
  return (
    <AdhkarAccordion
      title={"Avant l'iftar"} subtitle={"Le moment où la dua est exaucée"} accent="#f59e6b" icon={<Sunset size={20} />}
      items={IFTAR_ADHKAR} counts={day.iftarAdhkarRepCounts} onCount={onCount}
      onExit={onExit} soundOn={soundOn} 
    />
  );
}
