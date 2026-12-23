import { useSyncExternalStore } from 'react';

/** Ocarina of Time pages that tell what comes next. */
export const SPOILER_PAGES: ReadonlySet<string> = new Set(['todo', 'walkthrough', 'secrets']);

/** Story chapters without what is still ahead: only stages done or under way, and no chapter without one. */
export function reachedChapters<C extends { stages: { done: boolean; started: boolean }[] }>(chapters: C[]): C[] {
  return chapters.map(c => ({ ...c, stages: c.stages.filter(s => s.done || s.started) })).filter(c => c.stages.length > 0);
}

/**
 * "No spoilers": one choice for the whole Ocarina of Time journal. Its pages show only what the player has
 * already found, and the pages about what comes next (SPOILER_PAGES) leave the menu. Remembered in this
 * browser, like the other view choices.
 */
const key = 'hyrule-tracker.noSpoilers';
// Before 2.0.8 the switch lived on the map only.
const mapKey = 'hyrule-tracker.map.noSpoilers';
const listeners = new Set<() => void>();

function read() {
  try {
    const raw = localStorage.getItem(key) ?? localStorage.getItem(mapKey);
    return raw ? JSON.parse(raw) === true : false;
  } catch { return false; }
}

let current = read();

export function setNoSpoilers(next: boolean) {
  current = next;
  try {
    localStorage.setItem(key, JSON.stringify(next));
    localStorage.removeItem(mapKey);
  } catch { /* storage may be unavailable */ }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another window of the app (the browser second screen in another tab) changed it.
  const storage = (e: StorageEvent) => { if (e.key === key) { current = read(); listener(); } };
  addEventListener('storage', storage);
  return () => { listeners.delete(listener); removeEventListener('storage', storage); };
}

export function useNoSpoilers() {
  return useSyncExternalStore(subscribe, () => current, () => false);
}
