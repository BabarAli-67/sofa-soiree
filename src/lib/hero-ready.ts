"use client";

/** Resolves once the hero photograph has decoded (or after a safety timeout). */
let resolveFn: (() => void) | null = null;
let done = false;
const promise = new Promise<void>((r) => {
  resolveFn = r;
});

export const heroReady = {
  mark() {
    if (done) return;
    done = true;
    resolveFn?.();
  },
  wait(timeout = 4500) {
    return Promise.race([promise, new Promise<void>((r) => setTimeout(r, timeout))]);
  },
};
