"use client";
import React from "react";
import { Moon } from "lucide-react";
import { DayData } from "@/lib/types";
import { EVENING_ADHKAR } from "@/lib/data";
import AdhkarAccordion from "../AdhkarAccordion";

export default function EveningAdhkar({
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
      const counts = { ...d.eveningAdhkarRepCounts, [id]: n };
      const doneN = EVENING_ADHKAR.filter(i => (counts[i.id] || 0) >= i.repetitions).length;
      return { ...d, eveningAdhkarRepCounts: counts, eveningAdhkarIndex: doneN, eveningAdhkarCompleted: doneN === EVENING_ADHKAR.length };
    });
  return (
    <AdhkarAccordion
      title={"Azkar du soir"} subtitle={"Protection et sérénité du soir"} accent="#8b9cf6" icon={<Moon size={20} />}
      items={EVENING_ADHKAR} counts={day.eveningAdhkarRepCounts} onCount={onCount}
      onExit={onExit} soundOn={soundOn} 
    />
  );
}
