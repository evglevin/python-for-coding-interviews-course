import { StrictMode } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { getLessonById } from './data';
import { isPlaygroundUrl, lessonIdFromUrl, showPathInUrl, viewPath } from './lib/lessonUrl';
import { decodeProgress, takeProgressFromUrl, type IncomingProgress } from './lib/progressLink';
import { mountPythonHighlighting } from './lib/pythonHighlighting';
import {
  loadActiveLessonId,
  loadLastView,
  loadTheme,
  saveActiveLessonId,
  saveLastView,
} from './lib/storage';
import type { AppView } from './types/course';

// Read before anything else rewrites the URL; the payload is stripped so a reload doesn't ask again.
const progressData = takeProgressFromUrl();

// iOS Safari zooms in when focusing text under 16px, like the code editor. maximum-scale stops
// that there while still allowing pinch zoom (Android would block pinch zoom, so it's iOS only).
if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
  document
    .querySelector('meta[name="viewport"]')
    ?.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0');
}

const initialTheme = loadTheme();
document.documentElement.classList.toggle('dark', initialTheme === 'dark');
mountPythonHighlighting(document);

// A lesson or playground link in the URL wins over the place last opened on this device.
const urlLessonId = lessonIdFromUrl();
const urlPlayground = isPlaygroundUrl();
const initialLessonId = urlLessonId ?? getLessonById(loadActiveLessonId() ?? '').id;
const initialView: AppView = urlLessonId ? 'lesson' : urlPlayground ? 'playground' : loadLastView();
saveActiveLessonId(initialLessonId);
saveLastView(initialView);
showPathInUrl(viewPath(initialView, initialLessonId));

function render(incomingProgress: IncomingProgress | null) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App
        initialTheme={initialTheme}
        initialLessonId={initialLessonId}
        initialView={initialView}
        enteredViaPageUrl={urlLessonId !== null || urlPlayground}
        incomingProgress={incomingProgress}
      />
      <Analytics />
    </StrictMode>
  );
}

if (progressData === null) render(null);
else void decodeProgress(progressData).then(render);
