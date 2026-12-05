import { LESSONS } from '../data';
import type { AppView, SolutionTab } from '../types/course';

const STORAGE_KEYS = {
  SOLVED: 'py_interviews_solved_v1',
  TABS: 'py_interviews_tabs_v1',
  PLAYGROUND_TABS: 'py_interviews_playground_v1',
  ACTIVE_LESSON: 'py_interviews_active_lesson_v1',
  LAST_VIEW: 'py_interviews_last_view_v1',
  THEME: 'py_interviews_theme_v1',
  FONT_SIZE: 'py_interviews_font_size_v1',
  SIDEBAR_OPEN: 'py_interviews_sidebar_open_v1',
  COLLAPSED_SECTIONS: 'py_interviews_collapsed_sections_v1',
  WELCOME_SEEN: 'py_interviews_welcome_seen_v1',
} as const;

export const FONT_SIZE_MIN = 12;
export const FONT_SIZE_MAX = 22;
const FONT_SIZE_DEFAULT = 14;

/** Debounce window for persisting editor code, which changes on every keystroke. */
const TABS_WRITE_DELAY_MS = 400;

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Returns false when storage refuses the write (quota exceeded, privacy mode). */
function write(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function remove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

function readJson(key: string): unknown {
  const raw = read(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function loadSolvedIds(): Set<string> {
  const arr = readJson(STORAGE_KEYS.SOLVED);
  const savedIds = new Set(Array.isArray(arr) ? arr : []);
  const lessonIds = LESSONS.map((lesson) => lesson.id);
  return new Set(lessonIds.filter((id) => savedIds.has(id)));
}

export function saveSolvedIds(solved: Set<string>): void {
  write(STORAGE_KEYS.SOLVED, JSON.stringify([...solved]));
}

// ---------------------------------------------------------------------------
// Per-lesson solution tabs
//
// All lessons' tabs live under one key. The map is parsed once and kept in
// memory; writes are debounced and flushed when the page is hidden, so a
// keystroke costs one in-memory assignment instead of a full parse/serialize.
// ---------------------------------------------------------------------------

let tabsCache: Record<string, SolutionTab[]> | null = null;
let tabsWriteTimer: ReturnType<typeof setTimeout> | null = null;
/** The in-memory tabs differ from what storage holds. */
let tabsDirty = false;

function getTabsMap(): Record<string, SolutionTab[]> {
  if (!tabsCache) {
    const parsed = readJson(STORAGE_KEYS.TABS);
    tabsCache =
      parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, SolutionTab[]>)
        : {};
  }
  return tabsCache;
}

function flushTabs(): void {
  if (tabsWriteTimer !== null) {
    clearTimeout(tabsWriteTimer);
    tabsWriteTimer = null;
  }
  // A refused write leaves the tabs dirty, so the next edit or page hide retries it.
  if (tabsDirty && write(STORAGE_KEYS.TABS, JSON.stringify(getTabsMap()))) {
    tabsDirty = false;
  }
}

// ---------------------------------------------------------------------------
// Playground tabs
//
// Kept under their own key, apart from course progress: Reset Progress and
// progress links leave them alone. Writes are debounced like lesson tabs.
// ---------------------------------------------------------------------------

/** Playground tabs not yet written to storage. */
let pendingPlaygroundTabs: SolutionTab[] | null = null;
let playgroundWriteTimer: ReturnType<typeof setTimeout> | null = null;

function flushPlaygroundTabs(): void {
  if (playgroundWriteTimer !== null) {
    clearTimeout(playgroundWriteTimer);
    playgroundWriteTimer = null;
  }
  // A refused write keeps the tabs pending, so the next edit or page hide retries it.
  if (
    pendingPlaygroundTabs &&
    write(STORAGE_KEYS.PLAYGROUND_TABS, JSON.stringify(pendingPlaygroundTabs))
  ) {
    pendingPlaygroundTabs = null;
  }
}

export function defaultPlaygroundTabs(): SolutionTab[] {
  return [{ id: 'tab-1', name: 'Scratch 1', code: '' }];
}

export function loadPlaygroundTabs(): SolutionTab[] {
  if (pendingPlaygroundTabs) return pendingPlaygroundTabs;
  const saved = readJson(STORAGE_KEYS.PLAYGROUND_TABS);
  return Array.isArray(saved) && saved.length > 0
    ? (saved as SolutionTab[])
    : defaultPlaygroundTabs();
}

export function savePlaygroundTabs(tabs: SolutionTab[]): void {
  pendingPlaygroundTabs = tabs;
  if (playgroundWriteTimer === null) {
    playgroundWriteTimer = setTimeout(flushPlaygroundTabs, TABS_WRITE_DELAY_MS);
  }
}

if (typeof window !== 'undefined') {
  const flushAll = () => {
    flushTabs();
    flushPlaygroundTabs();
  };
  window.addEventListener('pagehide', flushAll);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushAll();
  });
}

export function defaultTabs(starterCode: string): SolutionTab[] {
  return [{ id: 'tab-1', name: 'Solution 1', code: starterCode }];
}

export function loadLessonTabs(lessonId: string, starterCode: string): SolutionTab[] {
  const saved = getTabsMap()[lessonId];
  return Array.isArray(saved) && saved.length > 0 ? saved : defaultTabs(starterCode);
}

export function saveLessonTabs(lessonId: string, tabs: SolutionTab[]): void {
  getTabsMap()[lessonId] = tabs;
  tabsDirty = true;
  if (tabsWriteTimer === null) {
    tabsWriteTimer = setTimeout(flushTabs, TABS_WRITE_DELAY_MS);
  }
}

export function loadActiveLessonId(): string | null {
  return read(STORAGE_KEYS.ACTIVE_LESSON);
}

export function saveActiveLessonId(lessonId: string): void {
  write(STORAGE_KEYS.ACTIVE_LESSON, lessonId);
}

/** Whether the learner was last on a lesson or the playground; the site root reopens it. */
export function loadLastView(): AppView {
  return read(STORAGE_KEYS.LAST_VIEW) === 'playground' ? 'playground' : 'lesson';
}

export function saveLastView(view: AppView): void {
  write(STORAGE_KEYS.LAST_VIEW, view);
}

export function loadTheme(): 'dark' | 'light' {
  return read(STORAGE_KEYS.THEME) === 'light' ? 'light' : 'dark';
}

export function saveTheme(theme: 'dark' | 'light'): void {
  write(STORAGE_KEYS.THEME, theme);
}

export function loadFontSize(): number {
  const parsed = Number(read(STORAGE_KEYS.FONT_SIZE) ?? FONT_SIZE_DEFAULT);
  return Number.isFinite(parsed) && parsed >= FONT_SIZE_MIN && parsed <= FONT_SIZE_MAX
    ? parsed
    : FONT_SIZE_DEFAULT;
}

export function saveFontSize(size: number): void {
  write(STORAGE_KEYS.FONT_SIZE, String(size));
}

export function loadSidebarOpen(): boolean {
  const val = read(STORAGE_KEYS.SIDEBAR_OPEN);
  return val === null || val === 'true';
}

export function saveSidebarOpen(open: boolean): void {
  write(STORAGE_KEYS.SIDEBAR_OPEN, String(open));
}

export function loadCollapsedSections(): Set<string> {
  const ids = readJson(STORAGE_KEYS.COLLAPSED_SECTIONS);
  return new Set(Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : []);
}

export function saveCollapsedSections(ids: ReadonlySet<string>): void {
  write(STORAGE_KEYS.COLLAPSED_SECTIONS, JSON.stringify([...ids]));
}

export function loadWelcomeSeen(): boolean {
  return read(STORAGE_KEYS.WELCOME_SEEN) === 'true';
}

export function saveWelcomeSeen(): void {
  write(STORAGE_KEYS.WELCOME_SEEN, 'true');
}

/** A learner's progress: the lessons they solved and the editor tabs they wrote. */
export interface ProgressSnapshot {
  solved: string[];
  tabs: Record<string, SolutionTab[]>;
}

export function loadProgress(): ProgressSnapshot {
  return { solved: [...loadSolvedIds()], tabs: { ...getTabsMap() } };
}

/**
 * Replaces the progress saved in this browser with `progress`, all or nothing:
 * - `saved`: both parts were written.
 * - `unchanged`: storage refused the new progress, and the old progress is intact.
 * - `partial`: storage refused the solved list and then refused restoring the old code,
 *   so storage holds the new code with the old solved list. Saving again fixes it.
 */
export function replaceProgress(progress: ProgressSnapshot): 'saved' | 'unchanged' | 'partial' {
  // Persist pending edits first, so a refused write below can't lose them.
  flushTabs();
  const previousTabs = read(STORAGE_KEYS.TABS);
  // Overwrite rather than remove-then-write: a refused setItem keeps the old value.
  if (!write(STORAGE_KEYS.TABS, JSON.stringify(progress.tabs))) return 'unchanged';
  if (!write(STORAGE_KEYS.SOLVED, JSON.stringify([...new Set(progress.solved)]))) {
    // Put the old code back, so new code never pairs with the old solved list. It fit
    // before, so this only fails if another tab took the freed space in the meantime.
    if (previousTabs === null) remove(STORAGE_KEYS.TABS);
    else if (!write(STORAGE_KEYS.TABS, previousTabs)) return 'partial';
    return 'unchanged';
  }
  // The imported tabs replace any edits that were still waiting to be saved.
  tabsCache = { ...progress.tabs };
  tabsDirty = false;
  return 'saved';
}

export function clearAllProgress(): void {
  if (tabsWriteTimer !== null) {
    clearTimeout(tabsWriteTimer);
    tabsWriteTimer = null;
  }
  tabsCache = {};
  tabsDirty = false;
  remove(STORAGE_KEYS.SOLVED);
  remove(STORAGE_KEYS.TABS);
}
