import { describe, expect, it } from 'vitest';
import { buildAuthoredCourseCurriculum, buildCurriculumNavigation } from './courseAuthoring.js';
import { withCourseLessonStudy } from './course-practice.js';
import type { PackCurriculum } from './packCurriculum.js';

const curriculum: PackCurriculum = {
  packId: 'demo',
  version: '1.0.0',
  courses: [
    {
      id: 'demo-course',
      title: 'Demo',
      topics: [
        {
          id: 'demo-topic',
          title: 'Topic',
          problems: [],
          lessons: [
            {
              id: 'demo-lesson',
              title: 'Lesson',
              contentVersion: '1',
              blocks: [{ kind: 'prose', text: 'Text' }],
              book: { similar: ['other'] },
            },
          ],
        },
      ],
    },
  ],
};

describe('withCourseLessonStudy', () => {
  it('adds Animate and Games to the named lesson and keeps its book', () => {
    const out = withCourseLessonStudy(curriculum, { 'demo-lesson': { game: 'heap' } });
    expect(out.courses[0]?.topics[0]?.lessons?.[0]?.book).toEqual({
      similar: ['other'],
      game: 'heap',
    });
  });

  it('refuses study for a lesson the course does not have', () => {
    expect(() => withCourseLessonStudy(curriculum, { missing: { game: 'heap' } })).toThrow(
      /missing/,
    );
  });

  it('populates unified PackLessonBook fields and curriculum navigation from authored notebooks', () => {
    const built = buildAuthoredCourseCurriculum({
      packId: 'demo',
      version: '1.0.0',
      course: {
        id: 'demo-course',
        title: 'Demo',
        topics: [
          {
            id: 'demo-topic',
            title: 'Topic',
            items: [
              { id: 'demo-lesson', kind: 'reading', contentVersion: '1.0.0' },
              { id: 'demo-check', kind: 'quiz' },
            ],
          },
        ],
      },
      lessons: [
        {
          id: 'demo-lesson',
          title: 'Lesson',
          blocks: [{ kind: 'prose', text: 'Text' }],
        },
      ],
      checkpoint: {
        id: 'demo-check',
        courseId: 'demo-course',
        title: 'Check',
        passPct: 100,
        contentVersion: '1.0.0',
        questions: [
          {
            id: 'q1',
            prompt: 'Q?',
            choices: [{ label: 'A', correct: true }, { label: 'B' }],
          },
        ],
      },
      notebooks: {
        'demo-lesson': {
          definition: { keyword: 'Demo', examples: ['a := 1'] },
          anatomy: {
            title: 'Shape',
            lines: [{ code: 'a := 1', note: 'assign', tone: 'blue' }],
            caption: 'One assignment',
          },
          comic: {
            title: 'Trap',
            panels: [
              { speaker: 'a', mood: 'worried', code: 'x', output: 'err', bubble: 'Wait' },
              { speaker: 'b', mood: 'happy', code: 'y', output: 'ok', bubble: 'Fixed' },
            ],
          },
          quiz: {
            questions: [
              {
                prompt: 'P?',
                choices: ['1', '2'],
                answerIndex: 0,
                explanation: 'Because 1',
              },
            ],
          },
        },
      },
    });
    const lesson = built.courses[0]?.topics[0]?.lessons[0];
    expect(lesson?.book?.definition).toEqual({ keyword: 'Demo', examples: ['a := 1'] });
    expect(lesson?.book?.anatomy?.title).toBe('Shape');
    expect(lesson?.book?.comic?.title).toBe('Trap');
    expect(lesson?.book?.quiz).toHaveLength(1);

    const nav = buildCurriculumNavigation(built.courses[0]!, {
      summary: 'Demo course',
      accent: { c1: '#112233', c2: '#445566' },
      chapters: { 'demo-topic': { description: 'First topic' } },
    });
    expect(nav.chapters).toHaveLength(1);
    expect(nav.chapters[0]?.id).toBe('demo-topic');
  });

  it("keeps a lesson's own book in courseTrackPages without duplicating games", async () => {
    const { courseTrackPages } = await import('../course-track-review.mjs');
    const render = (lessonGames: Record<string, string>) =>
      courseTrackPages({
        track: {
          id: 'demo-track',
          title: 'Demo Track',
          summary: 'Summary',
          categoryIds: ['cat-1'],
        },
        categories: [
          { id: 'cat-1', title: 'Cat 1', summary: 'Cat', sources: [{ courseId: 'c1' }] },
        ],
        courses: [
          {
            id: 'c1',
            title: 'Course 1',
            topics: [
              {
                id: 't1',
                title: 'Topic 1',
                summary: 'Topic',
                items: [{ id: 'demo-lesson', kind: 'reading', title: 'Demo Lesson' }],
              },
            ],
          },
        ],
        lessons: [
          {
            id: 'demo-lesson',
            title: 'Demo Lesson',
            summary: 'Summary',
            blocks: [{ kind: 'prose', text: 'Opening paragraph.' }],
            book: { game: 'own-game', similar: ['demo-lesson'] },
          },
        ],
        checkpoints: [],
        lessonGames,
      }).get('items/demo-lesson.html');

    const ownOnly = render({});
    expect(ownOnly).toContain('<h2>Practice game</h2>');
    expect(ownOnly).toContain('<h2>Similar</h2>');

    const withGame = render({ 'demo-lesson': 'read-write' });
    expect(withGame).not.toContain('<h2>Practice game</h2>');
    expect(withGame).toContain('/learn/dojo#g/read-write');
  });

  it('renders lessonStudy animation and doodles in standalone courseTrackPages', async () => {
    const { courseTrackPages } = await import('../course-track-review.mjs');
    const pages = courseTrackPages({
      track: { id: 'demo-track', title: 'Demo Track', summary: 'Summary', categoryIds: ['cat-1'] },
      categories: [{ id: 'cat-1', title: 'Cat 1', summary: 'Cat', sources: [{ courseId: 'c1' }] }],
      courses: [
        {
          id: 'c1',
          title: 'Course 1',
          topics: [
            {
              id: 't1',
              title: 'Topic 1',
              summary: 'Topic',
              items: [{ id: 'demo-lesson', kind: 'reading', title: 'Demo Lesson' }],
            },
          ],
        },
      ],
      lessons: [
        {
          id: 'demo-lesson',
          title: 'Demo Lesson',
          summary: 'Summary',
          blocks: [
            { kind: 'prose', text: 'Opening paragraph.' },
            { kind: 'code', lang: 'go', code: 'x := 1' },
          ],
        },
      ],
      checkpoints: [],
      lessonGames: { 'demo-lesson': 'read-write' },
      lessonStudy: {
        'demo-lesson': {
          animation: {
            id: 'scan',
            label: 'Scan',
            title: 'Step across slots',
            tone: 'blue',
            body: ['Advance one slot at a time.'],
            scene: {
              kind: 'array',
              rows: [{ label: 'arr', values: [1, 2] }],
              frames: [{ hint: 'Start at index 0' }, { hint: 'Advance to index 1' }],
            },
          },
          doodles: {
            title: 'Demo Lesson Walkthrough',
            kicker: 'Trace from idea to code.',
            steps: [
              {
                id: 'code',
                label: 'Code',
                title: 'Read the snippet',
                tone: 'green',
                body: ['Match the assignment.'],
                scene: {
                  kind: 'code',
                  code: 'x := 1',
                  notes: [],
                  cost: { time: 'O(1)', space: 'O(1)' },
                },
              },
            ],
          },
        },
      },
    });
    const html = pages.get('items/demo-lesson.html');
    expect(html).toContain('<h2>Animation</h2>');
    expect(html).toContain('data-scene=');
    expect(html).toContain('<h2>Demo Lesson Walkthrough</h2>');
    expect(html).toContain('/learn/dojo#g/read-write');
  });
});
