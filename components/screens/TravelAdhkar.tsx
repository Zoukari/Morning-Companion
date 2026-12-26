"use client";
import React from "react";
import { Plane } from "lucide-react";
import { DayData } from "@/lib/types";
import { TRAVEL_ADHKAR } from "@/lib/data";
import AdhkarAccordion from "../AdhkarAccordion";

export default function TravelAdhkar({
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
      const counts = { ...d.travelAdhkarRepCounts, [id]: n };
      const doneN = TRAVEL_ADHKAR.filter(i => (counts[i.id] || 0) >= i.repetitions).length;
      return { ...d, travelAdhkarRepCounts: counts, travelAdhkarIndex: doneN, travelAdhkarCompleted: doneN === TRAVEL_ADHKAR.length };
    });
  return (
    <AdhkarAccordion
      title={"Duas du voyage"} subtitle={"Pour la route et l'arrivée"} accent="#5bc0eb" icon={<Plane size={20} />}
      items={TRAVEL_ADHKAR} counts={day.travelAdhkarRepCounts} onCount={onCount}
      onExit={onExit} soundOn={soundOn} 
    />
  );
}
