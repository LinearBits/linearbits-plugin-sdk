function plainText(value) {
  return String(value ?? '')
    .replace(/\[\[[a-z]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/==([^=]+)==/g, '$1')
    .replace(/_([^_\n]+)_/g, '$1')
    .trim();
}

function slug(value) {
  return (
    String(value ?? '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'term'
  );
}

function normalizeQuizQuestion(raw, index, ownerId, topicId, topicTitle) {
  const choices = (raw.choices ?? []).map((choice, pos) => {
    const label = typeof choice === 'string' ? choice : (choice.label ?? '');
    const correct =
      typeof choice === 'object' && choice !== null && 'correct' in choice
        ? Boolean(choice.correct)
        : pos === raw.answerIndex;
    return { label, correct };
  });
  return {
    id: raw.id ?? `${ownerId}-q${index + 1}`,
    ownerId,
    topicId,
    topicTitle,
    prompt: raw.prompt ?? '',
    choices,
    explanation: raw.explain ?? raw.explanation ?? '',
  };
}

export function compileNormalizedStudyData({
  courseId,
  courseTitle,
  courseSummary,
  units,
  memoryCards = {},
  toolkit = null,
}) {
  const flashcards = [];
  const glossaryMap = new Map();
  const cheatSections = [];
  const bugDrills = [];
  const examBank = [];
  const labsCatalog = [];
  const roadmap = [];
  const searchIndex = [];
  const orderedItems = [];

  for (const unit of units) {
    const unitLessons = unit.lessons ?? [];
    const unitProblems = unit.problems ?? [];
    const unitCheckpoints = unit.checkpoints ?? [];
    const unitDefinitions = [];
    const unitRules = [];
    let estimatedMinutes = 0;

    searchIndex.push({
      id: unit.id,
      kind: 'topic',
      title: unit.title,
      summary: plainText(unit.summary || unit.description || ''),
      href: unit.href,
      topicTitle: unit.title,
    });

    for (const lesson of unitLessons) {
      const minutes = Number.isFinite(lesson.estimatedMinutes) ? lesson.estimatedMinutes : 8;
      estimatedMinutes += minutes;
      const href = `items/${lesson.id}.html`;
      orderedItems.push({
        id: lesson.id,
        title: lesson.title,
        kind: 'lesson',
        topicId: unit.id,
        topicTitle: unit.title,
        href,
        minutes,
        prereqs: lesson.prereqs ?? [],
      });

      const book = lesson.book ?? {};
      const notebook = lesson.notebookContent ?? {};
      const definition = book.definition ?? notebook.definition;
      const anatomy = book.anatomy ?? notebook.anatomy;
      const comic = book.comic ?? lesson.notebookComic ?? notebook.comic;
      const quizQuestions = book.quiz ?? notebook.quiz?.questions ?? [];
      const keyPoints = (lesson.blocks ?? [])
        .filter((b) => b.kind === 'keyPoints')
        .flatMap((b) => b.points ?? []);
      const labBlock = (lesson.blocks ?? []).find((b) => b.kind === 'code' && b.run);

      searchIndex.push({
        id: lesson.id,
        kind: 'lesson',
        title: lesson.title,
        summary: plainText(lesson.summary || definition?.keyword || ''),
        keywords: [
          definition?.keyword ?? '',
          ...(lesson.tags ?? []),
          ...keyPoints.map(plainText),
        ]
          .filter(Boolean)
          .join(' '),
        href,
        topicTitle: unit.title,
      });

      if (definition?.keyword) {
        const key = definition.keyword.trim().toLowerCase();
        const entry = {
          id: slug(definition.keyword),
          term: definition.keyword.trim(),
          summary: plainText(lesson.summary || anatomy?.caption || lesson.title),
          examples: [...(definition.examples ?? [])],
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          topicId: unit.id,
          topicTitle: unit.title,
          href,
        };
        if (!glossaryMap.has(key)) glossaryMap.set(key, entry);
        unitDefinitions.push(entry);

        flashcards.push({
          id: `fc-def-${lesson.id}`,
          category: 'Definition',
          topicId: unit.id,
          topicTitle: unit.title,
          front: `Define "${definition.keyword}" in the context of ${unit.title} and give an example.`,
          back: `${plainText(lesson.summary || lesson.title)}\nExamples: ${(definition.examples ?? []).join(' · ')}`,
          hint: lesson.title,
          href,
        });
      }

      if (anatomy?.lines?.length) {
        const annotated = anatomy.lines.filter((line) => line.note);
        if (annotated.length > 0) {
          flashcards.push({
            id: `fc-anat-${lesson.id}`,
            category: 'Code Anatomy',
            topicId: unit.id,
            topicTitle: unit.title,
            front: `What role does \`${annotated[0].code.trim()}\` play in "${lesson.title}"?`,
            back: `${plainText(annotated[0].note)}${anatomy.caption ? ` — ${plainText(anatomy.caption)}` : ''}`,
            hint: anatomy.title || unit.title,
            href,
          });
        }
      }

      if (comic?.panels?.length === 2) {
        const [bad, good] = comic.panels;
        bugDrills.push({
          id: `bug-${lesson.id}`,
          title: comic.title || lesson.title,
          topicId: unit.id,
          topicTitle: unit.title,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          href,
          buggyBubble: plainText(bad.bubble),
          buggyCode: bad.code,
          buggyOutput: bad.output,
          fixedBubble: plainText(good.bubble),
          fixedCode: good.code,
          fixedOutput: good.output,
        });
        flashcards.push({
          id: `fc-bug-${lesson.id}`,
          category: 'Mistake & Fix',
          topicId: unit.id,
          topicTitle: unit.title,
          front: `Spot the pitfall (${comic.title}):\n${bad.code}\nOutput: ${bad.output}`,
          back: `${plainText(good.bubble)}\nFix:\n${good.code}\nOutput: ${good.output}`,
          hint: plainText(bad.bubble),
          href,
        });
      }

      for (const point of keyPoints) {
        unitRules.push({ text: plainText(point), lessonTitle: lesson.title, href });
      }

      quizQuestions.forEach((q, idx) => {
        const normalized = normalizeQuizQuestion(q, idx, lesson.id, unit.id, unit.title);
        examBank.push({ ...normalized, sourceKind: 'lesson-quiz', href });
      });

      if (labBlock) {
        labsCatalog.push({
          id: labBlock.id ?? `${lesson.id}-lab`,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          topicId: unit.id,
          topicTitle: unit.title,
          href,
          lang: labBlock.lang ?? 'text',
          caption: plainText(labBlock.caption ?? lesson.title),
          code: labBlock.code,
          stdin: labBlock.run.stdin ?? '',
          expectedStdout: labBlock.run.expectedStdout ?? '',
          challenge: plainText(labBlock.run.challenge ?? ''),
        });
      }
    }

    for (const problem of unitProblems) {
      const minutes = Number.isFinite(problem.estimatedMinutes) ? problem.estimatedMinutes : 15;
      estimatedMinutes += minutes;
      const href = problem.ownedPage === false ? problem.externalHref : `items/${problem.id}.html`;
      orderedItems.push({
        id: problem.id,
        title: problem.title,
        kind: 'problem',
        topicId: unit.id,
        topicTitle: unit.title,
        href,
        minutes,
        prereqs: problem.prereqs ?? [],
      });
      searchIndex.push({
        id: problem.id,
        kind: 'problem',
        title: problem.title,
        summary: plainText(problem.summary || problem.gist || ''),
        keywords: `${problem.difficulty ?? ''} ${(problem.tags ?? []).join(' ')}`,
        href,
        topicTitle: unit.title,
      });

      const card = problem.memoryCard ?? memoryCards[problem.memoryCardId] ?? memoryCards[problem.id];
      if (card?.recognitionCue && card?.invariant) {
        flashcards.push({
          id: `fc-mc-${problem.id}`,
          category: 'Pattern Recall',
          topicId: unit.id,
          topicTitle: unit.title,
          front: `${problem.title} — Recognition cue:\n${plainText(card.recognitionCue)}`,
          back: `Invariant: ${plainText(card.invariant)}\nMoves: ${(card.moves ?? []).map(plainText).join(' → ')}${card.pitfall ? `\nPitfall: ${plainText(card.pitfall)}` : ''}`,
          hint: card.anchor ? plainText(card.anchor) : unit.title,
          href,
        });
      }
    }

    for (const checkpoint of unitCheckpoints) {
      const minutes = Number.isFinite(checkpoint.estimatedMinutes) ? checkpoint.estimatedMinutes : 10;
      estimatedMinutes += minutes;
      const href = `items/${checkpoint.id}.html`;
      orderedItems.push({
        id: checkpoint.id,
        title: checkpoint.title,
        kind: 'checkpoint',
        topicId: unit.id,
        topicTitle: unit.title,
        href,
        minutes,
        prereqs: checkpoint.prereqs ?? [],
      });
      searchIndex.push({
        id: checkpoint.id,
        kind: 'checkpoint',
        title: checkpoint.title,
        summary: plainText(checkpoint.summary || `${checkpoint.questions?.length ?? 0} graded questions`),
        href,
        topicTitle: unit.title,
      });
      (checkpoint.questions ?? []).forEach((q, idx) => {
        const normalized = normalizeQuizQuestion(q, idx, checkpoint.id, unit.id, unit.title);
        examBank.push({
          ...normalized,
          sourceKind: checkpoint.drawCount ? 'quest' : 'checkpoint',
          passPct: checkpoint.passPct ?? 100,
          href,
        });
      });
    }

    if (unitDefinitions.length > 0 || unitRules.length > 0) {
      cheatSections.push({
        topicId: unit.id,
        topicTitle: unit.title,
        topicHref: unit.href,
        summary: plainText(unit.summary || unit.description || ''),
        definitions: unitDefinitions,
        rules: unitRules.slice(0, 18),
      });
    }

    roadmap.push({
      id: unit.id,
      title: unit.title,
      summary: plainText(unit.summary || unit.description || ''),
      href: unit.href,
      lessonCount: unitLessons.length,
      problemCount: unitProblems.length,
      checkpointCount: unitCheckpoints.length,
      labCount: unitLessons.filter((l) => (l.blocks ?? []).some((b) => b.kind === 'code' && b.run)).length,
      estimatedMinutes,
      itemIds: [
        ...unitLessons.map((l) => l.id),
        ...unitProblems.map((p) => p.id),
        ...unitCheckpoints.map((c) => c.id),
      ],
    });
  }

  if (toolkit) {
    for (const deck of toolkit.referenceDecks ?? []) {
      for (const card of deck.cards ?? []) {
        const key = card.title.trim().toLowerCase();
        if (!glossaryMap.has(key)) {
          glossaryMap.set(key, {
            id: slug(card.id || card.title),
            term: card.title,
            summary: card.rules?.[0] ?? deck.summary,
            examples: [card.signature, card.complexity].filter(Boolean),
            lessonId: card.itemId ?? '',
            lessonTitle: deck.title,
            topicId: deck.id,
            topicTitle: card.category || deck.title,
            href: card.itemId ? `items/${card.itemId}.html` : 'workbench.html#reference',
          });
        }
        flashcards.push({
          id: `fc-ref-${card.id}`,
          category: 'Domain Reference',
          topicId: deck.id,
          topicTitle: card.category || deck.title,
          front: `${card.title}${card.signature ? ` (${card.signature})` : ''} — key invariant & complexity?`,
          back: `${(card.rules ?? []).join(' · ')}${card.complexity ? `\nComplexity: ${card.complexity}` : ''}${card.gotcha ? `\nGotcha: ${card.gotcha}` : ''}`,
          hint: card.category || deck.title,
          href: 'workbench.html#reference',
        });
      }
    }
    searchIndex.push({
      id: `${courseId}-workbench`,
      kind: 'tool',
      title: `${toolkit.title} (Interactive Workbench)`,
      summary: toolkit.subtitle,
      keywords: [
        toolkit.decisionTree?.title,
        ...(toolkit.calculators ?? []).map((c) => c.title),
        ...(toolkit.comparisonMatrices ?? []).map((m) => m.title),
        ...(toolkit.idiomTranslators ?? []).map((t) => t.title),
        ...(toolkit.memoryInspectors ?? []).map((m) => m.title),
        ...(toolkit.refactorClinics ?? []).map((r) => r.title),
      ]
        .filter(Boolean)
        .join(' '),
      href: 'workbench.html',
      topicTitle: 'Workbench',
    });
  }

  const glossary = [...glossaryMap.values()].sort((a, b) => a.term.localeCompare(b.term));
  const totalMinutes = roadmap.reduce((acc, r) => acc + r.estimatedMinutes, 0);

  return {
    schema: 1,
    courseId,
    courseTitle,
    courseSummary: plainText(courseSummary),
    stats: {
      topics: roadmap.length,
      lessons: roadmap.reduce((a, r) => a + r.lessonCount, 0),
      problems: roadmap.reduce((a, r) => a + r.problemCount, 0),
      checkpoints: roadmap.reduce((a, r) => a + r.checkpointCount, 0),
      labs: labsCatalog.length,
      flashcards: flashcards.length,
      glossaryTerms: glossary.length,
      bugDrills: bugDrills.length,
      examQuestions: examBank.length,
      estimatedMinutes: totalMinutes,
      toolkitTools: toolkit
        ? 1 +
          (toolkit.calculators?.length ?? 0) +
          (toolkit.comparisonMatrices?.length ?? 0) +
          (toolkit.idiomTranslators?.length ?? 0) +
          (toolkit.memoryInspectors?.length ?? 0) +
          (toolkit.refactorClinics?.length ?? 0) +
          (toolkit.referenceDecks?.length ?? 0) +
          ((toolkit.realWorldScenarios?.length ?? 0) > 0 ? 1 : 0)
        : 0,
    },
    flashcards,
    glossary,
    cheatsheet: {
      courseId,
      courseTitle,
      sections: cheatSections,
      referenceDecks: toolkit?.referenceDecks ?? [],
    },
    bugDrills,
    examBank,
    labsCatalog,
    roadmap,
    orderedItems,
    searchIndex,
    toolkit,
  };
}

export function compilePackStudySuite({
  course,
  chapters,
  pack,
  practice = [],
  toolkit = null,
}) {
  const practicesById = new Map(practice.map((ex) => [ex.meta.id, ex]));
  const problemsById = new Map((pack.problems ?? []).map((p) => [p.meta.id, p]));
  const units = chapters.map((chapter) => ({
    id: chapter.id,
    title: chapter.title,
    summary: chapter.summary,
    description: chapter.description,
    href: `chapters/${chapter.id}.html`,
    lessons: chapter.lessons ?? [],
    problems: (chapter.problems ?? []).map((problem) => {
      const ex = practicesById.get(problem.id);
      const reg = problemsById.get(problem.id);
      return {
        ...problem,
        summary: ex?.meta?.summary ?? reg?.meta?.summary ?? problem.narrative ?? '',
        difficulty: ex?.meta?.difficulty ?? reg?.meta?.difficulty ?? '',
      };
    }),
    checkpoints: chapter.checkpoints ?? [],
  }));
  return compileNormalizedStudyData({
    courseId: course.id,
    courseTitle: course.title,
    courseSummary: course.summary ?? '',
    units,
    toolkit,
  });
}

export function formatCheatSheetMarkdown(studyData) {
  const lines = [
    `# ${studyData.courseTitle} — Master Cheat Sheet`,
    '',
    studyData.courseSummary ? `> ${studyData.courseSummary}\n` : '',
    `Topics: ${studyData.stats.topics} | Lessons: ${studyData.stats.lessons} | Practice: ${studyData.stats.problems} | Flashcards: ${studyData.stats.flashcards} | Glossary: ${studyData.stats.glossaryTerms}`,
    '',
  ];
  for (const section of studyData.cheatsheet.sections) {
    lines.push(`## ${section.topicTitle}`);
    if (section.summary) lines.push('', section.summary);
    if (section.definitions.length > 0) {
      lines.push('', '### Core Definitions');
      for (const def of section.definitions) {
        const ex = def.examples.length ? ` (e.g., \`${def.examples.join('`, `')}\`)` : '';
        lines.push(`- **${def.term}**: ${def.summary}${ex}`);
      }
    }
    if (section.rules.length > 0) {
      lines.push('', '### Key Invariants & Rules of Thumb');
      for (const rule of section.rules) {
        lines.push(`- ${rule.text}`);
      }
    }
    lines.push('');
  }
  for (const deck of studyData.cheatsheet.referenceDecks ?? []) {
    lines.push(`## ${deck.title}`, '', deck.summary, '');
    for (const card of deck.cards ?? []) {
      lines.push(`### ${card.title}${card.complexity ? ` — ${card.complexity}` : ''}`);
      if (card.signature) lines.push(`\`${card.signature}\``);
      for (const rule of card.rules ?? []) lines.push(`- ${rule}`);
      if (card.gotcha) lines.push(`- **Gotcha:** ${card.gotcha}`);
      lines.push('');
    }
  }
  return `${lines.filter((line, i, arr) => !(line === '' && arr[i - 1] === '')).join('\n').trim()}\n`;
}

export function formatGlossaryMarkdown(studyData) {
  const lines = [`# ${studyData.courseTitle} — A–Z Glossary (${studyData.glossary.length} terms)`, ''];
  for (const entry of studyData.glossary) {
    const ex = entry.examples?.length ? ` — Examples: \`${entry.examples.join('`, `')}\`` : '';
    lines.push(`- **${entry.term}** (*${entry.topicTitle}*): ${entry.summary}${ex}`);
  }
  return `${lines.join('\n')}\n`;
}

export function formatAnkiTsv(studyData) {
  const clean = (text) =>
    String(text ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('\t', '  ')
      .replace(/\r\n?|\n/g, '<br>');
  const rows = [
    '#separator:tab',
    '#html:true',
    `#deck:${String(studyData.courseTitle ?? '').replace(/\s+/g, ' ').trim()}`,
    ...studyData.flashcards.map((card) =>
      [
        clean(card.front),
        clean(card.back),
        clean(`${studyData.courseId} ${card.category.toLowerCase().replace(/\s+/g, '-')} ${card.topicId}`),
      ].join('\t'),
    ),
  ];
  return `${rows.join('\n')}\n`;
}
