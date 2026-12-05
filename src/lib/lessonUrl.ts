import { LESSONS } from '../data';
import type { AppView } from '../types/course';

/** Lessons live at `<base>lessons/<lesson-id>`, e.g. `/lessons/sort-ascending`. */
const LESSON_PATH_PREFIX = `${import.meta.env.BASE_URL}lessons/`;

/** The playground: a blank editor with no lesson attached. */
export const PLAYGROUND_PATH = `${import.meta.env.BASE_URL}playground`;

/** The lesson named by the current URL path, or null if the path names no lesson. */
export function lessonIdFromUrl(): string | null {
  const { pathname } = window.location;
  if (!pathname.startsWith(LESSON_PATH_PREFIX)) return null;
  let id: string;
  try {
    id = decodeURIComponent(pathname.slice(LESSON_PATH_PREFIX.length)).replace(/\/$/, '');
  } catch {
    return null;
  }
  return LESSONS.some((l) => l.id === id) ? id : null;
}

export function isPlaygroundUrl(): boolean {
  return window.location.pathname.replace(/\/$/, '') === PLAYGROUND_PATH;
}

export function lessonPath(lessonId: string): string {
  return LESSON_PATH_PREFIX + encodeURIComponent(lessonId);
}

/** The URL path of a view: the playground, or the given lesson. */
export function viewPath(view: AppView, lessonId: string): string {
  return view === 'playground' ? PLAYGROUND_PATH : lessonPath(lessonId);
}

/** True for an unmodified primary click that should be handled in-app instead of opening a new tab. */
export function isPlainLeftClick(e: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

/** Points the current history entry at a path, without adding a new entry. */
export function showPathInUrl(path: string): void {
  if (window.location.pathname !== path) {
    window.history.replaceState(window.history.state, '', path);
  }
}

/** Adds a history entry for a path, so the browser's Back button returns to the previous page. */
export function pushPathUrl(path: string): void {
  if (window.location.pathname !== path) {
    window.history.pushState(null, '', path);
  }
}
