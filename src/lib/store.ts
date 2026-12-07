"use client";

import { useSyncExternalStore } from "react";

/** A tiny external store — avoids context re-render cascades across the page. */
function createStore<T>(initial: T) {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set(next: T | ((prev: T) => T)) {
      state = typeof next === "function" ? (next as (p: T) => T)(state) : next;
      listeners.forEach((l) => l());
    },
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
}

/* Page reveal: flips to true the moment the preloader starts lifting. */
export const revealStore = createStore(false);
export function useRevealed() {
  return useSyncExternalStore(revealStore.subscribe, revealStore.get, () => false);
}

/* Concierge chat */
type ConciergeState = { open: boolean; draft: { text: string; autoSend: boolean; nonce: number } | null };
export const conciergeStore = createStore<ConciergeState>({ open: false, draft: null });
export function useConcierge() {
  return useSyncExternalStore(conciergeStore.subscribe, conciergeStore.get, () => conciergeStore.get());
}
export function openConcierge(text?: string, autoSend = false) {
  conciergeStore.set((s) => ({
    open: true,
    draft: text ? { text, autoSend, nonce: Date.now() } : s.draft,
  }));
}
export function closeConcierge() {
  conciergeStore.set((s) => ({ ...s, open: false }));
}

/* Configurator preselect (e.g. "Customize" on a showroom catalogue card). */
export const atelierStore = createStore<{ shape?: string; fabric?: string; nonce: number }>({ nonce: 0 });

/* Generic hooks */
const noopSubscribe = () => () => {};
export function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

export function useMediaQuery(query: string, serverFallback = false) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => serverFallback,
  );
}

export function usePrefersReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
