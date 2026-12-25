"use client";

import { useSyncExternalStore } from "react";

/** A tiny localStorage-backed store that is safe to use during server rendering. */
export function createPersistentStore<T>(key: string, initial: T, isValid: (v: unknown) => boolean) {
  let value = initial;
  let loaded = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  function read() {
    try {
      const raw = localStorage.getItem(key);
      const parsed: unknown = raw ? JSON.parse(raw) : undefined;
      value = parsed !== undefined && isValid(parsed) ? (parsed as T) : initial;
    } catch {
      value = initial;
    }
  }
  function flush() {
    if (!timer) return;
    clearTimeout(timer);
    timer = undefined;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage is full or blocked: keep working in memory */
    }
  }
  function get() {
    if (!loaded && typeof window !== "undefined") {
      loaded = true;
      read();
      window.addEventListener("storage", (e) => {
        if (e.key === key || e.key === null) {
          read();
          emit();
        }
      });
      window.addEventListener("pagehide", flush);
    }
    return value;
  }
  function set(next: T | ((current: T) => T)) {
    value = next instanceof Function ? next(get()) : next;
    timer ??= setTimeout(flush, 150); // streaming updates arrive many times a second
    emit();
  }
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  };
  const useStore = () => useSyncExternalStore(subscribe, get, () => initial);

  return { get, set, useStore };
}
