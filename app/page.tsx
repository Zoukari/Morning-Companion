"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { AppData, DayData, defaultApp, defaultDay, resetAdhkarOnly, todayKey, isDayComplete, levelForStreak, levelPenaltyForMissedDays, recalculateFromHistory } from "@/lib/types";
import { loadAppData, saveAppData } from "@/lib/storage";
import { detectTimeZone, syncReminderState } from "@/lib/push";

import Splash from "@/components/screens/Splash";
import Onboarding from "@/components/screens/Onboarding";
import Home from "@/components/screens/Home";
import Adhkar from "@/components/screens/Adhkar";
import EveningAdhkar from "@/components/screens/EveningAdhkar";
import QiyamAdhkar from "@/components/screens/QiyamAdhkar";
import IftarAdhkar from "@/components/screens/IftarAdhkar";
import TravelAdhkar from "@/components/screens/TravelAdhkar";
import OccasionsMenu from "@/components/screens/OccasionsMenu";
import MesDuasAdhkar from "@/components/screens/MesDuasAdhkar";
import AdhkarComplete from "@/components/screens/AdhkarComplete";
import Routine from "@/components/screens/Routine";
import Goal from "@/components/screens/Goal";
import RoutineDone from "@/components/screens/RoutineDone";
import Reflection from "@/components/screens/Reflection";
import Dashboard from "@/components/screens/Dashboard";
import SettingsScreen from "@/components/screens/Settings";

type Screen =
  | "home" | "adhkar" | "adhkarComplete" | "eveningAdhkar" | "qiyamAdhkar" | "iftarAdhkar" | "travelAdhkar" | "occasionsMenu" | "mesDuas" | "routine" | "goal"
  | "routineDone" | "alreadyDone" | "dashboard" | "reflection" | "settings";

export default function Page() {
  const [booted, setBooted] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [app, setApp] = useState<AppData | null>(null);
  const [screen, setScreen] = useState<Screen>("home");
  const [adhkarReview, setAdhkarReview] = useState(false);
  const [now, setNow] = useState(new Date());
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    (async () => {
      const data = await loadAppData();
      setApp(data);
      setBooted(true);

      // Strict mode: decide the entry screen immediately (this is what an
      // iOS Shortcuts automation lands on when it opens the PWA).
      if (data.settings.strictMode) {
        const day = data.days[todayKey()] || defaultDay();
        if (day.adhkarCompleted && day.routineCompleted) {
          setScreen("alreadyDone");
        } else if (!day.adhkarCompleted) {
          setScreen("adhkar");
        } else {
          setScreen("routine");
        }
      }
    })();

    const splashTimer = setTimeout(() => setShowSplash(false), 2000);
    const clock = setInterval(() => setNow(new Date()), 30000);

    // if a newer service worker takes over mid-session, reload once to pick
    // up the new version instead of silently keeping stale cached assets
    if ("serviceWorker" in navigator) {
      let reloaded = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (reloaded) return;
        reloaded = true;
        window.location.reload();
      });
    }

    return () => { clearTimeout(splashTimer); clearInterval(clock); };
  }, []);

  // debounced persistence
  useEffect(() => {
    if (!booted || !app) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { saveAppData(app); }, 400);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  }, [app, booted]);

  // detect the device's time zone once, if not already set
  useEffect(() => {
    if (!app) return;
    if (!app.settings.timeZone) {
      const tz = detectTimeZone();
      setApp(a => (a ? { ...a, settings: { ...a.settings, timeZone: tz } } : a));
    }
  }, [app?.settings.timeZone]); // eslint-disable-line react-hooks/exhaustive-deps

  // keep the server's reminder state (window + today's completion) in sync so the
  // cron job knows whether/when to send a push — this is what makes the reminder
  // work even when the PWA is fully closed.
  useEffect(() => {
    if (!app || !app.settings.notifications || !app.settings.timeZone) return;
    const key = todayKey();
    const day = app.days[key] || defaultDay();
    syncReminderState({
      windowStart: app.settings.notifWindowStart,
      windowEnd: app.settings.notifWindowEnd,
      timeZone: app.settings.timeZone,
      completedToday: !!day.adhkarCompleted,
      dateKey: key,
    });
  }, [
    app?.settings.notifications,
    app?.settings.notifWindowStart,
    app?.settings.notifWindowEnd,
    app?.settings.timeZone,
    app?.days[todayKey()]?.adhkarCompleted,
  ]); // eslint-disable-line react-hooks/exhaustive-deps

  // apply dark/light theme to <html>, and keep the browser chrome color in sync
  useEffect(() => {
    if (!app) return;
    const theme = app.settings.theme;
    document.documentElement.setAttribute("data-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#f8efe1" : "#1c130e");
  }, [app?.settings.theme]);

  const setDay = useCallback((updater: (d: DayData) => DayData) => {
    setApp(a => {
      if (!a) return a;
      const key = todayKey();
      const current = a.days[key] || defaultDay();
      const next = updater(current);
      return { ...a, days: { ...a.days, [key]: next } };
    });
  }, []);

  // Édition d'un jour passé (calendrier) → recalcul complet du streak/niveau
  const setDayForDate = useCallback((date: string, updater: (d: DayData) => DayData) => {
    setApp(a => {
      if (!a) return a;
      const current = a.days[date] || defaultDay();
      const updated = { ...a.days, [date]: updater(current) };
      const { streak, lastCompletedDate, totalDaysCompleted } = recalculateFromHistory(updated);
      const newLevel = Math.min(10, levelForStreak(streak));
      return { ...a, days: updated, streak, lastCompletedDate, totalDaysCompleted, level: newLevel };
    });
  }, []);

  const finalizeDayIfDone = useCallback(() => {
    setApp(a => {
      if (!a) return a;
      const key = todayKey();
      const d = a.days[key];
      if (!isDayComplete(d)) return a;
      if (a.lastCompletedDate === key) return a;
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const newStreak = a.lastCompletedDate === yesterday ? a.streak + 1 : 1;
      // Le niveau monte d'un cran par jour accompli (ne dépasse pas le max du streak)
      const maxForStreak = levelForStreak(newStreak);
      const newLevel = Math.min(maxForStreak, (a.level ?? 0) + 1);
      return { ...a, streak: newStreak, lastCompletedDate: key, totalDaysCompleted: a.totalDaysCompleted + 1, level: newLevel };
    });
  }, []);

  // Au chargement : pénaliser le niveau si des jours ont été manqués
  useEffect(() => {
    if (!app) return;
    setApp(a => {
      if (!a || !a.lastCompletedDate) return a;
      const today = todayKey();
      const last = new Date(a.lastCompletedDate);
      const now = new Date(today);
      const missedDays = Math.round((now.getTime() - last.getTime()) / 86400000) - 1;
      if (missedDays <= 0) return a;
      const penalty = levelPenaltyForMissedDays(missedDays);
      const newLevel = penalty >= 99 ? 0 : Math.max(0, (a.level ?? 0) - penalty);
      if (newLevel === a.level) return a;
      return { ...a, level: newLevel };
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetTodayAdhkar = useCallback(() => {
    setDay(d => resetAdhkarOnly(d));
  }, [setDay]);

  if (showSplash || !app) return <Splash />;
  if (!app.settings.userName) {
    return <Onboarding onSubmit={(name) => setApp(a => (a ? { ...a, settings: { ...a.settings, userName: name } } : a))} />;
  }

  const day = app.days[todayKey()] || defaultDay();

  const handleStart = () => {
    if (!day.adhkarCompleted) setScreen("adhkar");
    else if (!day.routineCompleted) setScreen("routine");
    else setScreen("dashboard");
  };

  const toggleFav = (id: string) =>
    setApp(a => {
      if (!a) return a;
      const cur = a.favDuas || [];
      return { ...a, favDuas: cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id] };
    });

  switch (screen) {
    case "home":
      return <Home app={app} day={day} now={now} onStart={handleStart}
        onOpenDashboard={() => setScreen("dashboard")} onOpenSettings={() => setScreen("settings")}
        onOpenEveningAdhkar={() => setScreen("eveningAdhkar")}
        onOpenQiyamAdhkar={() => setScreen("qiyamAdhkar")}
        onOpenIftarAdhkar={() => setScreen("iftarAdhkar")}
        onOpenTravelAdhkar={() => setScreen("travelAdhkar")}
        onOpenOccasionsAdhkar={() => setScreen("occasionsMenu")}
        onOpenMesDuas={() => setScreen("mesDuas")}
        onReviewAdhkar={() => { setDay(d => ({ ...d, adhkarIndex: 0 })); setAdhkarReview(true); setScreen("adhkar"); }} setApp={setApp as any} setDay={setDay} />;
    case "adhkar":
      return <Adhkar day={day} setDay={setDay} soundOn={app.settings.soundCounter}
        onDone={() => { if (adhkarReview) { setAdhkarReview(false); setScreen("home"); } else setScreen("adhkarComplete"); }}
        onExit={() => { setAdhkarReview(false); setScreen("home"); }} />;
    case "eveningAdhkar":
      return <EveningAdhkar day={day} setDay={setDay} soundOn={app.settings.soundCounter}
        onDone={() => setScreen("home")} onExit={() => setScreen("home")} />;
    case "qiyamAdhkar":
      return <QiyamAdhkar day={day} setDay={setDay} soundOn={app.settings.soundCounter}
        onDone={() => setScreen("home")} onExit={() => setScreen("home")} />;
    case "iftarAdhkar":
      return <IftarAdhkar day={day} setDay={setDay} soundOn={app.settings.soundCounter}
        onDone={() => setScreen("home")} onExit={() => setScreen("home")} />;
    case "travelAdhkar":
      return <TravelAdhkar day={day} setDay={setDay} soundOn={app.settings.soundCounter}
        onDone={() => setScreen("home")} onExit={() => setScreen("home")} />;
    case "occasionsMenu":
      return <OccasionsMenu favIds={app.favDuas || []} onToggleFav={toggleFav} onExit={() => setScreen("home")} />;
    case "mesDuas":
      return <MesDuasAdhkar favIds={app.favDuas || []} onToggleFav={toggleFav} day={day} setDay={setDay} soundOn={app.settings.soundCounter}
        onDone={() => setScreen("home")} onExit={() => setScreen("home")} />;
    case "adhkarComplete":
      return <AdhkarComplete onContinue={() => setScreen("routine")} />;
    case "routine":
      return <Routine day={day} setDay={setDay} onExit={() => setScreen("home")}
        onDone={() => { setDay(d => ({ ...d, routineCompleted: true })); setScreen("goal"); }} />;
    
    case "goal":
      return <Goal day={day} setDay={setDay} onExit={() => setScreen("home")}
        onNext={() => { finalizeDayIfDone(); setScreen("routineDone"); }} />;
    case "routineDone":
      return <RoutineDone onContinue={() => setScreen("home")} />;
    case "alreadyDone":
      return <RoutineDone showConfetti={false} onContinue={() => setScreen("home")} />;
    case "dashboard":
      return <Dashboard app={app} setDayForDate={setDayForDate} onExit={() => setScreen("home")} onReflection={() => setScreen("reflection")} />;
    case "reflection":
      return <Reflection day={day} setDay={setDay} onExit={() => setScreen("dashboard")} />;
    case "settings":
      return <SettingsScreen app={app} setApp={setApp as any} onExit={() => setScreen("home")} onResetTodayAdhkar={resetTodayAdhkar} />;
    default:
      return null;
  }
}
