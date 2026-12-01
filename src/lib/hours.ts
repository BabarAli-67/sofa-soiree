"use client";

import { useSyncExternalStore } from "react";
import { BUSINESS } from "./business";

/** Minutes since midnight in Lahore (Asia/Karachi), independent of the visitor's timezone. */
export function lahoreMinutes(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: BUSINESS.timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
}

export type ShowroomStatus =
  | { kind: "unknown" }
  | { kind: "open"; minutesLeft: number }
  | { kind: "closed" }
  | { kind: "morning" };

/**
 * Closing time (11 PM) is confirmed; opening time is not published, so the
 * morning is worded as "call ahead" rather than claiming the doors are open.
 */
export function statusAt(minutes: number): ShowroomStatus {
  if (minutes < 0) return { kind: "unknown" };
  const close = BUSINESS.closingHour * 60;
  if (minutes >= 12 * 60 && minutes < close) return { kind: "open", minutesLeft: close - minutes };
  if (minutes >= close || minutes < 6 * 60) return { kind: "closed" };
  return { kind: "morning" };
}

function subscribe(cb: () => void) {
  const id = window.setInterval(cb, 20_000);
  return () => window.clearInterval(id);
}

/** Live showroom status. Renders "unknown" on the server and the first client pass — no hydration mismatch. */
export function useShowroomStatus(): ShowroomStatus {
  const minutes = useSyncExternalStore(subscribe, () => lahoreMinutes(), () => -1);
  return statusAt(minutes);
}

export function statusCopy(s: ShowroomStatus) {
  switch (s.kind) {
    case "open": {
      const h = Math.floor(s.minutesLeft / 60);
      const m = s.minutesLeft % 60;
      return { tone: "open" as const, title: "Open now", detail: `Closes 11 PM · ${h ? `${h}h ` : ""}${m}m left` };
    }
    case "closed":
      return { tone: "closed" as const, title: "Closed for tonight", detail: "Doors open again tomorrow · concierge online 24/7" };
    case "morning":
      return { tone: "soon" as const, title: "Open daily till 11 PM", detail: "Call ahead for a morning visit" };
    default:
      return { tone: "soon" as const, title: "Open daily", detail: "Until 11:00 PM, every day" };
  }
}
