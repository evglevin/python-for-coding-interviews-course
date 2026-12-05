import type { Lesson, Section } from '../types/course';
import { LESSON_SEO } from '../data/lessonSeo';

export const SITE_URL = 'https://python.evgenylevin.com';
export const SITE_NAME = 'Python for Coding Interviews';
export const LESSON_TITLE_SUFFIX = 'Python Crash Course';
export const DEFAULT_TITLE = 'Python for Coding Interviews — 44 Free Interactive Lessons';
export const DEFAULT_DESCRIPTION =
  'Master Python for coding interviews with 44 free interactive lessons: sorting, lists, dicts, heaps, and classes. Run code & unit tests right in your browser.';
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;
export const OG_IMAGE_ALT =
  'Python for Coding Interviews — Free interactive course with 44 hands-on lessons covering essential Python syntax, data structures, and idioms in the browser';

export function homeTitle(lessonCount: number): string {
  return `Python for Coding Interviews — ${lessonCount} Free Interactive Lessons`;
}

export function homeDescription(lessonCount: number): string {
  return `Master Python for coding interviews with ${lessonCount} free interactive lessons: sorting, lists, dicts, heaps, and classes. Run code & unit tests right in your browser.`;
}

export function homeImageAlt(lessonCount: number): string {
  return `Python for Coding Interviews — Free interactive course with ${lessonCount} hands-on lessons covering essential Python syntax, data structures, and idioms in the browser`;
}

/** Strips lightweight inline markdown (`code`, **bold**, *italic*) for plain-text metadata. */
export function stripInlineMarkdown(text: string): string {
  return text
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateAtWord(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const sliced = text.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const base = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${base.replace(/[,;:\-—\s]+$/, '')}…`;
}

export function lessonTitle(lesson: Pick<Lesson, 'title'>): string {
  return `${lesson.title} — ${LESSON_TITLE_SUFFIX}`;
}

export function lessonCanonicalUrl(lessonId: string): string {
  return `${SITE_URL}/lessons/${encodeURIComponent(lessonId)}`;
}

/** Returns the hand-crafted CTR-focused meta description, with a clean fallback for unmapped lessons. */
export function lessonDescription(lesson: Lesson, section: Section): string {
  const custom = LESSON_SEO[lesson.id]?.description;
  if (custom) return custom;

  const paragraphs = lesson.blocks
    .filter((b): b is { type: 'paragraph'; text: string } => b.type === 'paragraph')
    .map((b) => stripInlineMarkdown(b.text))
    .filter(Boolean);

  const first = paragraphs[0] ?? '';
  const suffix = ` Interactive Python lesson in ${section.shortTitle} with in-browser editor and unit tests.`;

  if (!first) {
    return truncateAtWord(
      `Learn ${lesson.title} in Python for coding interviews.${suffix}`,
      155
    );
  }
  if (first.length >= 115) {
    return truncateAtWord(first, 155);
  }
  const combined = `${first}${suffix}`;
  if (combined.length <= 160) return combined;
  if (paragraphs[1]) {
    return truncateAtWord(`${first} ${paragraphs[1]}`, 155);
  }
  return truncateAtWord(combined, 155);
}

export function buildLessonJsonLd(lesson: Lesson, section: Section, dateModified?: string) {
  const title = lessonTitle(lesson);
  const description = lessonDescription(lesson, section);
  const canonical = lessonCanonicalUrl(lesson.id);
  const keywords = LESSON_SEO[lesson.id]?.keywords;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LearningResource',
        name: lesson.title,
        headline: title,
        description,
        url: canonical,
        image: OG_IMAGE_URL,
        inLanguage: 'en',
        isAccessibleForFree: true,
        educationalLevel: 'Beginner to Intermediate',
        learningResourceType: 'Interactive programming lesson',
        educationalUse: 'Coding interview preparation',
        teaches: [lesson.title, section.shortTitle],
        ...(keywords && keywords.length > 0 ? { keywords: keywords.join(', ') } : {}),
        ...(dateModified ? { dateModified } : {}),
        position: lesson.index + 1,
        isPartOf: {
          '@type': 'Course',
          name: SITE_NAME,
          url: `${SITE_URL}/`,
        },
        author: {
          '@type': 'Person',
          name: 'Evgeny Levin',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: SITE_NAME,
            item: `${SITE_URL}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: lesson.title,
            item: canonical,
          },
        ],
      },
    ],
  };
}

export const PLAYGROUND_TITLE = 'Python Playground — Run Python Online in Your Browser';
export const PLAYGROUND_DESCRIPTION =
  'Free online Python playground: write and run Python 3 code instantly in your browser. No install, no sign-up — just a blank editor and console output.';

export function playgroundCanonicalUrl(): string {
  return `${SITE_URL}/playground`;
}

export function buildPlaygroundJsonLd() {
  const url = playgroundCanonicalUrl();
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'Python Playground',
        headline: PLAYGROUND_TITLE,
        description: PLAYGROUND_DESCRIPTION,
        url,
        image: OG_IMAGE_URL,
        inLanguage: 'en',
        isAccessibleForFree: true,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Any (Web Browser)',
        offers: {
          '@type': 'Offer',
          price: 0,
          priceCurrency: 'USD',
        },
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_NAME,
          url: `${SITE_URL}/`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: SITE_NAME,
            item: `${SITE_URL}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Python Playground',
            item: url,
          },
        ],
      },
    ],
  };
}

function setMetaContent(selector: string, content: string): void {
  document.querySelector<HTMLMetaElement>(selector)?.setAttribute('content', content);
}

/** Keeps document title, description, canonical, social tags, and JSON-LD synced during SPA navigation. */
function applyDocumentSeo(page: {
  title: string;
  description: string;
  url: string;
  ogType: string;
  jsonLd: unknown;
}): void {
  if (typeof document === 'undefined') return;
  const { title, description, url } = page;

  document.title = title;
  setMetaContent('meta[name="description"]', description);
  setMetaContent('meta[property="og:type"]', page.ogType);
  setMetaContent('meta[property="og:title"]', title);
  setMetaContent('meta[property="og:description"]', description);
  setMetaContent('meta[property="og:url"]', url);
  setMetaContent('meta[name="twitter:title"]', title);
  setMetaContent('meta[name="twitter:description"]', description);
  document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute('href', url);

  let ldScript = document.querySelector<HTMLScriptElement>('script[type="application/ld+json"]');
  if (!ldScript) {
    ldScript = document.createElement('script');
    ldScript.type = 'application/ld+json';
    document.head.appendChild(ldScript);
  }
  ldScript.textContent = JSON.stringify(page.jsonLd);
}

export function updateDocumentSeo(lesson: Lesson, section: Section): void {
  applyDocumentSeo({
    title: lessonTitle(lesson),
    description: lessonDescription(lesson, section),
    url: lessonCanonicalUrl(lesson.id),
    ogType: 'article',
    jsonLd: buildLessonJsonLd(lesson, section),
  });
}

export function updatePlaygroundSeo(): void {
  applyDocumentSeo({
    title: PLAYGROUND_TITLE,
    description: PLAYGROUND_DESCRIPTION,
    url: playgroundCanonicalUrl(),
    ogType: 'website',
    jsonLd: buildPlaygroundJsonLd(),
  });
}
