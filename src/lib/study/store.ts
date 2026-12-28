"use client";

// ── Study storage ────────────────────────────────────────────────────────────
// Values kept in this browser only (localStorage), read by React and in step with
// other open tabs. When a write fails (storage full or blocked) the value still
// lives until the page closes, and useSaveFailed() lets the panel say so.

import { useSyncExternalStore } from "react";

const PREFIX = "study:";
const cache = new Map<string, unknown>();
const listeners = new Set<() => void>();
let failed = false;

const notify = () => listeners.forEach((l) => l());

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onOtherTab);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("storage", onOtherTab);
      // Nobody hears other tabs from here on, so read again next time (unsaved values stay)
      if (!failed) cache.clear();
    }
  };
}

function onOtherTab(e: StorageEvent) {
  if (e.key !== null && !e.key.startsWith(PREFIX)) return;
  if (e.key === null) cache.clear();
  else cache.delete(e.key.slice(PREFIX.length));
  notify();
}

/** `parse` gets the stored JSON, or null, and must accept anything. */
export function readStored<T>(key: string, parse: (v: unknown) => T): T {
  if (!cache.has(key)) {
    let v: unknown = null;
    try { v = JSON.parse(localStorage.getItem(PREFIX + key) ?? "null"); } catch { /* blocked or damaged: as if empty */ }
    cache.set(key, parse(v));
  }
  return cache.get(key) as T;
}

/** Stores a value; null removes it. */
export function writeStored(key: string, value: unknown) {
  if (value === null) cache.delete(key);
  else cache.set(key, value);
  try {
    if (value === null) localStorage.removeItem(PREFIX + key);
    else localStorage.setItem(PREFIX + key, JSON.stringify(value));
    failed = false;
  } catch {
    failed = true;
  }
  notify();
}

/** Keys that start with `start`, stored or still only in memory. */
export function storedKeys(start: string): string[] {
  const keys = new Set([...cache.keys()].filter((k) => k.startsWith(start)));
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (k.startsWith(PREFIX + start)) keys.add(k.slice(PREFIX.length));
    }
  } catch { /* storage blocked */ }
  return [...keys];
}

/** A stored value; `initial` is what the server renders. */
export function useStored<T>(key: string, parse: (v: unknown) => T, initial: T): T {
  return useSyncExternalStore(subscribe, () => readStored(key, parse), () => initial);
}

export function useSaveFailed(): boolean {
  return useSyncExternalStore(subscribe, () => failed, () => false);
}
