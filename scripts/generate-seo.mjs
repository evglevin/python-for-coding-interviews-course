import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  throw new Error('[generate-seo] dist/index.html not found. Run vite build first.');
}

// Transpile TypeScript course data + SEO helpers using esbuild (bundled with Vite).
const esbuildPath = path.join(rootDir, 'node_modules', 'esbuild', 'lib', 'main.js');
const esbuild = await import(esbuildPath);
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'py-course-seo-'));

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(text) {
  return escapeHtml(text).replace(/'/g, '&#39;');
}

function escapeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function renderInlineHtml(text) {
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let result = '';
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      result += escapeHtml(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`')) {
      result += `<code>${escapeHtml(token.slice(1, -1))}</code>`;
    } else if (token.startsWith('**')) {
      result += `<strong>${escapeHtml(token.slice(2, -2))}</strong>`;
    } else if (token.startsWith('*')) {
      result += `<em>${escapeHtml(token.slice(1, -1))}</em>`;
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    result += escapeHtml(text.slice(lastIndex));
  }
  return result;
}

function replaceExactlyOnce(html, regex, replacement, label) {
  const flags = regex.flags.includes('g') ? regex.flags : `${regex.flags}g`;
  const globalRegex = new RegExp(regex.source, flags);
  let count = 0;
  const next = html.replace(globalRegex, () => {
    count++;
    return replacement;
  });
  if (count !== 1) {
    throw new Error(`[generate-seo] Expected 1 match for ${label}, got ${count}`);
  }
  return next;
}

function renderCurriculumNav(sections, lessons) {
  const bySection = new Map();
  for (const l of lessons) {
    const list = bySection.get(l.sectionId) ?? [];
    list.push(l);
    bySection.set(l.sectionId, list);
  }
  return sections
    .map((sec) => {
      const items = (bySection.get(sec.id) ?? [])
        .map(
          (l) =>
            `<li><a href="/lessons/${encodeURIComponent(l.id)}" style="color:#82b2ff;text-decoration:none">${l.index}. ${escapeHtml(l.title)}</a></li>`
        )
        .join('');
      return `<section style="margin-bottom:16px"><h3 style="margin:0 0 6px;font-size:15px;color:#f4f4f5">${sec.number}. ${escapeHtml(sec.shortTitle)}</h3><ul style="margin:0;padding-left:20px;line-height:1.8">${items}</ul></section>`;
    })
    .join('');
}

function renderHomeFallback(sections, lessons, title, description) {
  return `<main data-prerender style="height:100%;overflow-y:auto;padding:32px 24px;max-width:860px;margin:0 auto;color:#c4c4cc;font-family:system-ui,-apple-system,sans-serif;line-height:1.65">
  <h1 style="margin:0 0 12px;font-size:28px;color:#f4f4f5">${escapeHtml(title)}</h1>
  <p style="margin:0 0 24px">${escapeHtml(description)}</p>
  <nav aria-label="Course Curriculum">
    <h2 style="margin:0 0 16px;font-size:20px;color:#f4f4f5">Curriculum (${lessons.length} Lessons across ${sections.length} Sections)</h2>
    ${renderCurriculumNav(sections, lessons)}
  </nav>
</main>`;
}

function renderLessonFallback(lesson, section, prevLesson, nextLesson, sections, lessons) {
  const blocksHtml = lesson.blocks
    .map((block) => {
      if (block.type === 'paragraph') {
        return `<p>${renderInlineHtml(block.text)}</p>`;
      }
      if (block.type === 'heading') {
        return `<h2 style="margin-top:20px;color:#f4f4f5">${escapeHtml(block.text)}</h2>`;
      }
      if (block.type === 'code') {
        const caption = block.caption ? `<figcaption style="font-size:12px;color:#8b8b96;margin-bottom:4px">${escapeHtml(block.caption)}</figcaption>` : '';
        return `<figure style="margin:14px 0">${caption}<pre style="background:#18181b;border:1px solid #2e2e34;border-radius:8px;padding:12px;overflow-x:auto"><code>${escapeHtml(block.code)}</code></pre></figure>`;
      }
      if (block.type === 'list') {
        return `<ul>${block.items.map((item) => `<li>${renderInlineHtml(item)}</li>`).join('')}</ul>`;
      }
      if (block.type === 'note') {
        const heading = block.title ? `<strong>${escapeHtml(block.title)}:</strong> ` : '';
        return `<aside style="background:#27272c;border:1px solid #2e2e34;border-radius:8px;padding:12px;margin:14px 0">${heading}${renderInlineHtml(block.text)}</aside>`;
      }
      return '';
    })
    .join('\n');

  const challengeFns = lesson.challenge.functions
    .map((fn) => `<li><code>${escapeHtml(fn.signature)}</code> — ${renderInlineHtml(fn.description)}</li>`)
    .join('');

  const challengeNotes =
    lesson.challenge.notes && lesson.challenge.notes.length > 0
      ? lesson.challenge.notes.map((n) => `<p>${renderInlineHtml(n)}</p>`).join('')
      : '';

  const prevLink = prevLesson
    ? `<a href="/lessons/${encodeURIComponent(prevLesson.id)}" style="color:#82b2ff">&larr; Previous: ${escapeHtml(prevLesson.title)}</a>`
    : '<span></span>';
  const nextLink = nextLesson
    ? `<a href="/lessons/${encodeURIComponent(nextLesson.id)}" style="color:#82b2ff">Next: ${escapeHtml(nextLesson.title)} &rarr;</a>`
    : '<span></span>';

  return `<main data-prerender style="height:100%;overflow-y:auto;padding:32px 24px;max-width:860px;margin:0 auto;color:#c4c4cc;font-family:system-ui,-apple-system,sans-serif;line-height:1.65">
  <nav aria-label="Breadcrumb" data-nosnippet style="font-size:13px;color:#8b8b96;margin-bottom:12px">
    <a href="/" style="color:#82b2ff;text-decoration:none">Python for Coding Interviews</a> &rsaquo;
    <span>Section ${section.number}: ${escapeHtml(section.shortTitle)}</span> &rsaquo;
    <span>${escapeHtml(lesson.title)}</span>
  </nav>
  <article>
    <h1 style="margin:0 0 16px;font-size:28px;color:#f4f4f5">${escapeHtml(lesson.title)}</h1>
    ${blocksHtml}
    <section style="margin-top:24px">
      <h2 style="color:#f4f4f5">Challenge</h2>
      <p>${renderInlineHtml(lesson.challenge.intro)}</p>
      <ul>${challengeFns}</ul>
      ${challengeNotes}
    </section>
    <section style="margin-top:24px">
      <h2 style="color:#f4f4f5">Time and Space Complexity</h2>
      <ul>
        <li><strong>Time:</strong> ${renderInlineHtml(lesson.complexity.time)}</li>
        <li><strong>Space:</strong> ${renderInlineHtml(lesson.complexity.space)}</li>
      </ul>
      ${lesson.complexity.note ? `<p><em>Note:</em> ${renderInlineHtml(lesson.complexity.note)}</p>` : ''}
    </section>
  </article>
  <nav aria-label="Lesson Navigation" data-nosnippet style="display:flex;justify-content:space-between;margin:28px 0;padding-top:16px;border-top:1px solid #2e2e34">
    ${prevLink}
    ${nextLink}
  </nav>
  <nav aria-label="All Course Lessons" data-nosnippet style="margin-top:32px;padding-top:20px;border-top:1px solid #2e2e34">
    <h2 style="margin:0 0 16px;font-size:18px;color:#f4f4f5">All Lessons</h2>
    ${renderCurriculumNav(sections, lessons)}
  </nav>
</main>`;
}

try {
  await esbuild.build({
    entryPoints: {
      course: path.join(rootDir, 'src', 'data', 'index.ts'),
      lessonSeo: path.join(rootDir, 'src', 'data', 'lessonSeo.ts'),
      seo: path.join(rootDir, 'src', 'lib', 'seo.ts'),
    },
    bundle: true,
    format: 'esm',
    outdir: tmpDir,
    outExtension: { '.js': '.mjs' },
  });

  const { LESSONS, SECTIONS, getSectionById } = await import(path.join(tmpDir, 'course.mjs'));
  const { LESSON_SEO } = await import(path.join(tmpDir, 'lessonSeo.mjs'));
  const {
    SITE_URL,
    SITE_NAME,
    OG_IMAGE_URL,
    homeTitle,
    homeDescription,
    homeImageAlt,
    lessonTitle,
    lessonDescription,
    lessonCanonicalUrl,
    buildLessonJsonLd,
  } = await import(path.join(tmpDir, 'seo.mjs'));

  const buildDate = new Date().toISOString().slice(0, 10);
  const resolvedHomeTitle = homeTitle(LESSONS.length);
  const resolvedHomeDescription = homeDescription(LESSONS.length);
  const resolvedHomeImageAlt = homeImageAlt(LESSONS.length);

  // Verify every lesson has explicit CTR-optimized metadata within SERP length budgets.
  const seoIssues = [];
  for (const lesson of LESSONS) {
    const entry = LESSON_SEO[lesson.id];
    const title = lessonTitle(lesson);
    if (!entry) {
      seoIssues.push(`${lesson.id}: missing LESSON_SEO entry`);
      continue;
    }
    if (title.length > 62) {
      seoIssues.push(`${lesson.id}: title length ${title.length} exceeds 62 chars ("${title}")`);
    }
    if (entry.description.length < 120 || entry.description.length > 160) {
      seoIssues.push(`${lesson.id}: description length ${entry.description.length} outside 120–160 chars`);
    }
    if (entry.description.endsWith('…') || entry.description.endsWith('...')) {
      seoIssues.push(`${lesson.id}: description ends with ellipsis`);
    }
  }
  if (seoIssues.length > 0) {
    throw new Error(`[generate-seo] Metadata validation failed:\n  - ${seoIssues.join('\n  - ')}`);
  }

  const baseTemplate = fs.readFileSync(templatePath, 'utf8');

  // 1. Enhance dist/index.html with WebSite + Course + WebApplication JSON-LD, synced metadata, and crawlable curriculum links.
  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: SITE_NAME,
        alternateName: 'python.evgenylevin.com',
        url: `${SITE_URL}/`,
      },
      {
        '@type': 'Course',
        name: SITE_NAME,
        description: resolvedHomeDescription,
        url: `${SITE_URL}/`,
        image: OG_IMAGE_URL,
        inLanguage: 'en',
        isAccessibleForFree: true,
        educationalLevel: 'Beginner to Intermediate',
        dateModified: buildDate,
        teaches: SECTIONS.map((s) => s.shortTitle),
        author: {
          '@type': 'Person',
          name: 'Evgeny Levin',
        },
        provider: {
          '@type': 'Person',
          name: 'Evgeny Levin',
          url: SITE_URL,
        },
        hasCourseInstance: {
          '@type': 'CourseInstance',
          courseMode: 'online',
          courseWorkload: 'PT6H',
        },
        numberOfCredits: 0,
        offers: {
          '@type': 'Offer',
          price: 0,
          priceCurrency: 'USD',
          category: 'Free',
        },
      },
      {
        '@type': 'WebApplication',
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Any (Web Browser)',
        offers: {
          '@type': 'Offer',
          price: 0,
          priceCurrency: 'USD',
        },
      },
    ],
  };

  let homeHtml = baseTemplate;
  homeHtml = replaceExactlyOnce(
    homeHtml,
    /<title>[^<]*<\/title>/,
    `<title>${escapeHtml(resolvedHomeTitle)}</title>`,
    'home title'
  );
  homeHtml = replaceExactlyOnce(
    homeHtml,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeAttr(resolvedHomeDescription)}" />`,
    'home description'
  );
  homeHtml = replaceExactlyOnce(
    homeHtml,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeAttr(resolvedHomeTitle)}" />`,
    'home og:title'
  );
  homeHtml = replaceExactlyOnce(
    homeHtml,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeAttr(resolvedHomeDescription)}" />`,
    'home og:description'
  );
  homeHtml = replaceExactlyOnce(
    homeHtml,
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:image:alt" content="${escapeAttr(resolvedHomeImageAlt)}" />`,
    'home og:image:alt'
  );
  homeHtml = replaceExactlyOnce(
    homeHtml,
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapeAttr(resolvedHomeTitle)}" />`,
    'home twitter:title'
  );
  homeHtml = replaceExactlyOnce(
    homeHtml,
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escapeAttr(resolvedHomeDescription)}" />`,
    'home twitter:description'
  );
  homeHtml = replaceExactlyOnce(
    homeHtml,
    /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:image:alt" content="${escapeAttr(resolvedHomeImageAlt)}" />`,
    'home twitter:image:alt'
  );
  homeHtml = replaceExactlyOnce(
    homeHtml,
    /<\/head>/,
    `    <script type="application/ld+json">${escapeJsonLd(homeJsonLd)}</script>\n  </head>`,
    'home </head>'
  );
  homeHtml = replaceExactlyOnce(
    homeHtml,
    /<div id="root"><\/div>/,
    `<div id="root">${renderHomeFallback(SECTIONS, LESSONS, resolvedHomeTitle, resolvedHomeDescription)}</div>`,
    'home #root'
  );
  fs.writeFileSync(templatePath, homeHtml, 'utf8');

  // 2. Pre-render dist/lessons/<id>.html for every lesson.
  const lessonsOutDir = path.join(distDir, 'lessons');
  fs.mkdirSync(lessonsOutDir, { recursive: true });

  for (let i = 0; i < LESSONS.length; i++) {
    const lesson = LESSONS[i];
    const section = getSectionById(lesson.sectionId);
    const prevLesson = i > 0 ? LESSONS[i - 1] : null;
    const nextLesson = i < LESSONS.length - 1 ? LESSONS[i + 1] : null;

    const title = lessonTitle(lesson);
    const description = lessonDescription(lesson, section);
    const canonical = lessonCanonicalUrl(lesson.id);
    const lessonJsonLd = buildLessonJsonLd(lesson, section, buildDate);

    let pageHtml = baseTemplate;
    pageHtml = replaceExactlyOnce(
      pageHtml,
      /<title>[^<]*<\/title>/,
      `<title>${escapeHtml(title)}</title>`,
      `title (${lesson.id})`
    );
    pageHtml = replaceExactlyOnce(
      pageHtml,
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeAttr(description)}" />`,
      `description (${lesson.id})`
    );
    pageHtml = replaceExactlyOnce(
      pageHtml,
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${escapeAttr(canonical)}" />`,
      `canonical (${lesson.id})`
    );
    pageHtml = replaceExactlyOnce(
      pageHtml,
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:type" content="article" />`,
      `og:type (${lesson.id})`
    );
    pageHtml = replaceExactlyOnce(
      pageHtml,
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${escapeAttr(title)}" />`,
      `og:title (${lesson.id})`
    );
    pageHtml = replaceExactlyOnce(
      pageHtml,
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${escapeAttr(description)}" />`,
      `og:description (${lesson.id})`
    );
    pageHtml = replaceExactlyOnce(
      pageHtml,
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${escapeAttr(canonical)}" />`,
      `og:url (${lesson.id})`
    );
    pageHtml = replaceExactlyOnce(
      pageHtml,
      /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:image:alt" content="${escapeAttr(resolvedHomeImageAlt)}" />`,
      `og:image:alt (${lesson.id})`
    );
    pageHtml = replaceExactlyOnce(
      pageHtml,
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${escapeAttr(title)}" />`,
      `twitter:title (${lesson.id})`
    );
    pageHtml = replaceExactlyOnce(
      pageHtml,
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${escapeAttr(description)}" />`,
      `twitter:description (${lesson.id})`
    );
    pageHtml = replaceExactlyOnce(
      pageHtml,
      /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:image:alt" content="${escapeAttr(resolvedHomeImageAlt)}" />`,
      `twitter:image:alt (${lesson.id})`
    );
    pageHtml = replaceExactlyOnce(
      pageHtml,
      /<\/head>/,
      `    <script type="application/ld+json">${escapeJsonLd(lessonJsonLd)}</script>\n  </head>`,
      `json-ld (${lesson.id})`
    );
    pageHtml = replaceExactlyOnce(
      pageHtml,
      /<div id="root"><\/div>/,
      `<div id="root">${renderLessonFallback(lesson, section, prevLesson, nextLesson, SECTIONS, LESSONS)}</div>`,
      `#root (${lesson.id})`
    );

    fs.writeFileSync(path.join(lessonsOutDir, `${lesson.id}.html`), pageHtml, 'utf8');
  }

  // 3. Generate dist/sitemap.xml covering `/` and all lesson pages.
  const urlEntries = [
    { loc: `${SITE_URL}/`, lastmod: buildDate, changefreq: 'weekly', priority: '1.0' },
    ...LESSONS.map((lesson) => ({
      loc: lessonCanonicalUrl(lesson.id),
      lastmod: buildDate,
      changefreq: 'monthly',
      priority: '0.8',
    })),
  ];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries
  .map(
    (entry) => `  <url>
    <loc>${escapeHtml(entry.loc)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(
    `[generate-seo] Pre-rendered index.html + ${LESSONS.length} lesson pages and generated sitemap.xml (${urlEntries.length} URLs).`
  );
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
