import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { createCourseReviewManifest } from './course-review-manifest.mjs';
import { chapterLink, reviewPages } from './course-review-site.mjs';
import { compilePackStudySuite } from './course-study-compiler.mjs';

const START = '<!-- generated-syllabus:start -->';
const END = '<!-- generated-syllabus:end -->';

function markdownCell(value) {
  return value.replaceAll('|', '\\|').replace(/[\r\n]+/g, ' ');
}

export function prepareCoursePages({
  root,
  pack,
  curriculum,
  navigation,
  practice = [],
  references = {},
  toolkit = null,
  math,
  mathAssets = {},
  appOrigin = process.env.LINEAR_COURSE_APP_ORIGIN || 'https://linearbits.com',
  mode = 'build',
}) {
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const reviewFile = manifest.exports?.['./review'];
  if (
    pack.version !== manifest.version ||
    curriculum.version !== pack.version ||
    curriculum.packId !== pack.id ||
    curriculum.courses.length !== 1 ||
    curriculum.courses[0].id !== navigation.courseId
  ) {
    throw new Error('Package, course, and navigation must describe the same release.');
  }
  const course = curriculum.courses[0];
  const chaptersById = new Map(navigation.chapters.map((chapter) => [chapter.id, chapter]));
  const problemsById = new Map((pack.problems ?? []).map(({ meta }) => [meta.id, meta.title]));
  const chapters = course.topics.map((topic) => ({
    id: topic.id,
    title: chaptersById.get(topic.id)?.title ?? topic.title,
    summary: chaptersById.get(topic.id)?.summary ?? topic.summary ?? '',
    description: chaptersById.get(topic.id)?.description,
    lessons: topic.lessons ?? [],
    problems: topic.problems.map((problem) => ({
      ...problem,
      title: problemsById.get(problem.id) ?? problem.id,
    })),
    checkpoints: topic.checkpoints ?? [],
    labs: (topic.lessons ?? []).filter((lesson) =>
      lesson.blocks.some((block) => block.kind === 'code' && block.run),
    ).length,
  }));
  const totals = chapters.reduce(
    (sum, chapter) => ({
      lessons: sum.lessons + chapter.lessons.length,
      labs: sum.labs + chapter.labs,
      problems: sum.problems + chapter.problems.length,
      checkpoints: sum.checkpoints + chapter.checkpoints.length,
    }),
    { lessons: 0, labs: 0, problems: 0, checkpoints: 0 },
  );

  if (mode === 'build') {
    writeFileSync(
      join(root, 'dist', 'navigation.js'),
      `export default ${JSON.stringify(navigation)};\n`,
    );
    writeFileSync(
      join(root, 'dist', 'navigation.d.ts'),
      "import type { CoursePackNavigation } from '@linearbits/plugin-sdk/course-authoring';\n" +
        'declare const navigation: CoursePackNavigation;\nexport default navigation;\n',
    );
    if (reviewFile === './dist/course-review.json') {
      writeFileSync(
        join(root, reviewFile),
        `${JSON.stringify(createCourseReviewManifest({ pack, curriculum, practice, references }), null, 2)}\n`,
      );
    }
    const studyData = compilePackStudySuite({ course, chapters, pack, practice, toolkit });
    const optionalJsonExports = [
      ['./cheatsheet', studyData.cheatsheet],
      ['./flashcards', studyData.flashcards],
      ['./glossary', studyData.glossary],
      ...(toolkit ? [['./toolkit-manifest', toolkit]] : []),
    ];
    for (const [exportKey, payload] of optionalJsonExports) {
      const relOut = manifest.exports?.[exportKey];
      if (typeof relOut === 'string' && relOut.startsWith('./dist/') && relOut.endsWith('.json')) {
        writeFileSync(join(root, relOut), `${JSON.stringify(payload, null, 2)}\n`);
      }
    }
    return;
  }

  const stats = `${totals.lessons} lessons · ${totals.labs} runnable labs · ${totals.problems} practice problems · ${totals.checkpoints} graded checkpoint${totals.checkpoints === 1 ? '' : 's'}`;
  if (mode === 'docs' || mode === 'check') {
    const file = join(root, 'README.md');
    const readme = readFileSync(file, 'utf8');
    const start = readme.indexOf(START);
    const end = readme.indexOf(END, start + START.length);
    if (start < 0 || end < 0) throw new Error('README syllabus markers are missing.');
    const rows = chapters.map(
      (chapter) =>
        `| [${markdownCell(chapter.title)}](${chapterLink('https://linearbits.com', course.id, chapter.id)}) | ${chapter.lessons.length} | ${chapter.labs} | ${chapter.problems.length} | ${chapter.checkpoints.length} |`,
    );
    const generated = [
      START,
      '',
      '## Syllabus',
      '',
      `v${pack.version} · ${stats}`,
      '',
      '| Chapter | Lessons | Labs | Practice problems | Checkpoints |',
      '| --- | ---: | ---: | ---: | ---: |',
      ...rows,
      '',
      END,
    ].join('\n');
    const next = readme.slice(0, start) + generated + readme.slice(end + END.length);
    if (mode === 'docs') {
      writeFileSync(file, next);
      return;
    }
    if (next !== readme) throw new Error('README syllabus is stale. Run npm run docs:build.');
    if (reviewFile === './dist/course-review.json') {
      const actual = JSON.parse(readFileSync(join(root, reviewFile), 'utf8'));
      const expected = createCourseReviewManifest({ pack, curriculum, practice, references });
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        throw new Error('Course review is stale. Run npm run build.');
      }
    }
  }

  if (!['preview', 'site', 'check'].includes(mode))
    throw new Error(`Unknown course page mode: ${mode}`);
  const pages = reviewPages({
    course,
    chapters,
    navigation,
    appOrigin,
    pack,
    practice,
    references,
    toolkit,
    stats,
    math,
    mathAssets,
  });
  if (mode === 'check') return;

  const previewDir = join(root, 'preview');
  for (const [path, content] of pages) {
    const target = join(previewDir, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  if (mode === 'site') {
    console.log(`Course pages: ${join(previewDir, 'index.html')}`);
    return;
  }
  const port = Number(process.env.LINEAR_COURSE_PREVIEW_PORT || '4173');
  if (!Number.isInteger(port) || port < 1024 || port > 65535)
    throw new Error('Invalid preview port.');
  const server = createServer((request, response) => {
    const path = request.url.split('?')[0].slice(1) || 'index.html';
    const content = pages.get(path);
    if (!content) {
      response.writeHead(404).end('Page not found');
      return;
    }
    response
      .writeHead(200, {
        'Content-Type': mediaTypes[extname(path)] ?? 'application/octet-stream',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      })
      .end(content);
  });
  server.listen(port, '127.0.0.1', () => console.log(`Course syllabus: http://127.0.0.1:${port}`));
}

const mediaTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};
