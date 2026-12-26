"use client";
import React from "react";
import { Heart } from "lucide-react";
import { DayData } from "@/lib/types";
import { MES_DUAS } from "@/lib/data";
import AdhkarAccordion from "../AdhkarAccordion";

export default function MesDuasAdhkar({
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
      const counts = { ...d.mesDuasRepCounts, [id]: n };
      const doneN = MES_DUAS.filter(i => (counts[i.id] || 0) >= i.repetitions).length;
      return { ...d, mesDuasRepCounts: counts, mesDuasIndex: doneN, mesDuasCompleted: doneN === MES_DUAS.length };
    });
  return (
    <AdhkarAccordion
      title={"Mes duas personnelles"} subtitle={"Mes demandes à Allah"} accent="#f472b6" icon={<Heart size={20} />}
      items={MES_DUAS} counts={day.mesDuasRepCounts} onCount={onCount}
      onExit={onExit} soundOn={soundOn} 
    />
  );
}
