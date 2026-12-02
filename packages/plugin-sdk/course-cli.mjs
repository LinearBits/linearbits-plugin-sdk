import {
  formatAnkiTsv,
  formatCheatSheetMarkdown,
  formatGlossaryMarkdown,
} from './course-study-compiler.mjs';

export function runCourseCli(studyData, argv = process.argv.slice(2)) {
  const [command = 'stats', ...rest] = argv;
  const flag = (name, fallback = '') => {
    const idx = rest.indexOf(`--${name}`);
    return idx >= 0 && rest[idx + 1] ? rest[idx + 1] : fallback;
  };

  switch (command) {
    case 'stats': {
      const s = studyData.stats;
      const summary = {
        courseId: studyData.courseId,
        title: studyData.courseTitle,
        ...s,
        estimatedHours: Number((s.estimatedMinutes / 60).toFixed(1)),
      };
      if (rest.includes('--json')) {
        console.log(JSON.stringify(summary, null, 2));
      } else {
        console.log(`${studyData.courseTitle} (${studyData.courseId})`);
        console.log(`  Topics / Chapters : ${s.topics}`);
        console.log(`  Lessons           : ${s.lessons}`);
        console.log(`  Runnable Labs     : ${s.labs}`);
        console.log(`  Practice Problems : ${s.problems}`);
        console.log(`  Checkpoints       : ${s.checkpoints}`);
        console.log(`  Exam Bank Items   : ${s.examQuestions}`);
        console.log(`  Flashcards        : ${s.flashcards}`);
        console.log(`  Glossary Terms    : ${s.glossaryTerms}`);
        console.log(`  Bug Drills        : ${s.bugDrills}`);
        console.log(`  Workbench Tools   : ${s.toolkitTools}`);
        console.log(`  Est. Study Time   : ${s.estimatedMinutes} min (~${summary.estimatedHours} hrs)`);
      }
      return 0;
    }

    case 'search': {
      const query = rest.filter((arg) => !arg.startsWith('--')).join(' ').trim().toLowerCase();
      if (!query) {
        console.error('Usage: npm run cli -- search <query> [--json]');
        return 1;
      }
      const hits = studyData.searchIndex.filter((entry) => {
        const hay = `${entry.title} ${entry.summary ?? ''} ${entry.keywords ?? ''} ${entry.topicTitle ?? ''}`.toLowerCase();
        return hay.includes(query);
      });
      if (rest.includes('--json')) {
        console.log(JSON.stringify(hits, null, 2));
      } else {
        console.log(`Found ${hits.length} matches for "${query}":`);
        for (const hit of hits.slice(0, 25)) {
          console.log(`  [${hit.kind}] ${hit.title} (${hit.topicTitle}) -> preview/${hit.href}`);
          if (hit.summary) console.log(`    ${hit.summary}`);
        }
      }
      return 0;
    }

    case 'flashcards':
    case 'anki': {
      const format = command === 'anki' ? 'tsv' : flag('format', 'tsv');
      if (format === 'json') {
        console.log(JSON.stringify(studyData.flashcards, null, 2));
      } else {
        process.stdout.write(formatAnkiTsv(studyData));
      }
      return 0;
    }

    case 'cheatsheet': {
      const format = flag('format', 'md');
      if (format === 'json') {
        console.log(JSON.stringify(studyData.cheatsheet, null, 2));
      } else {
        process.stdout.write(formatCheatSheetMarkdown(studyData));
      }
      return 0;
    }

    case 'glossary': {
      const format = flag('format', 'md');
      if (format === 'json') {
        console.log(JSON.stringify(studyData.glossary, null, 2));
      } else {
        process.stdout.write(formatGlossaryMarkdown(studyData));
      }
      return 0;
    }

    case 'quiz': {
      const count = Math.max(1, Math.min(50, Number(flag('count', '10')) || 10));
      const topic = flag('topic', '');
      const pool = topic
        ? studyData.examBank.filter((q) => q.topicId === topic)
        : [...studyData.examBank];
      const limit = Math.min(Math.floor(count), pool.length);
      for (let index = 0; index < limit; index++) {
        const selectedIndex = index + Math.floor(Math.random() * (pool.length - index));
        [pool[index], pool[selectedIndex]] = [pool[selectedIndex], pool[index]];
      }
      const selected = pool.slice(0, limit);
      if (rest.includes('--json')) {
        console.log(JSON.stringify(selected, null, 2));
        return 0;
      }
      console.log(`# ${studyData.courseTitle} — Practice Quiz (${selected.length} questions)\n`);
      selected.forEach((q, idx) => {
        console.log(`${idx + 1}. [${q.topicTitle}] ${q.prompt}`);
        q.choices.forEach((c, ci) => {
          console.log(`   ${String.fromCharCode(65 + ci)}) ${c.label}`);
        });
        console.log('');
      });
      console.log('--- Answer Key ---');
      selected.forEach((q, idx) => {
        const rightIdx = q.choices.findIndex((c) => c.correct);
        const letter = rightIdx >= 0 ? String.fromCharCode(65 + rightIdx) : '?';
        console.log(`${idx + 1}: ${letter}${q.explanation ? ` — ${q.explanation}` : ''}`);
      });
      return 0;
    }

    case 'audit': {
      const issues = [];
      if (studyData.stats.lessons === 0) issues.push('Course has 0 lessons');
      if (studyData.stats.flashcards === 0) issues.push('Course generated 0 flashcards');
      if (studyData.stats.glossaryTerms === 0) issues.push('Course generated 0 glossary terms');
      if (studyData.stats.examQuestions === 0) issues.push('Course generated 0 exam questions');
      if (!studyData.toolkit) issues.push('Course has no bespoke workbench toolkit attached');
      if (issues.length > 0) {
        console.error(`Audit found ${issues.length} issue(s):\n  - ${issues.join('\n  - ')}`);
        return 1;
      }
      console.log(
        `✓ Audit passed for ${studyData.courseTitle}: ${studyData.stats.lessons} lessons, ${studyData.stats.flashcards} flashcards, ${studyData.stats.glossaryTerms} glossary terms, ${studyData.stats.toolkitTools} workbench tools.`,
      );
      return 0;
    }

    default:
      console.log(
        `Usage: npm run cli -- <stats|search|flashcards|anki|cheatsheet|glossary|quiz|audit> [--json|--format md|json|tsv]`,
      );
      return command === 'help' || command === '--help' ? 0 : 1;
  }
}
