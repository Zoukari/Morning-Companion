"use client";
import React from "react";
import { Star } from "lucide-react";
import { DayData } from "@/lib/types";
import { QIYAM_ADHKAR } from "@/lib/data";
import AdhkarAccordion from "../AdhkarAccordion";

export default function QiyamAdhkar({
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
      const counts = { ...d.qiyamAdhkarRepCounts, [id]: n };
      const doneN = QIYAM_ADHKAR.filter(i => (counts[i.id] || 0) >= i.repetitions).length;
      return { ...d, qiyamAdhkarRepCounts: counts, qiyamAdhkarIndex: doneN, qiyamAdhkarCompleted: doneN === QIYAM_ADHKAR.length };
    });
  return (
    <AdhkarAccordion
      title={"Qiyam al-Layl"} subtitle={"Les duas de la nuit"} accent="#e2b867" icon={<Star size={20} />}
      items={QIYAM_ADHKAR} counts={day.qiyamAdhkarRepCounts} onCount={onCount}
      onExit={onExit} soundOn={soundOn} 
    />
  );
}
