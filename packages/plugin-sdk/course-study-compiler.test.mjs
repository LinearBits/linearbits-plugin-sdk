import { expect, test } from 'vitest';
import { formatAnkiTsv } from './course-study-compiler.mjs';

test('Anki keeps code syntax literal when importing flashcards as HTML', () => {
  const tsv = formatAnkiTsv({
    courseId: 'java',
    courseTitle: 'Java & Data',
    flashcards: [{
      front: 'List<Integer>\tkeys',
      back: 'left < right\r\nleft && right > 0',
      category: 'Code Anatomy',
      topicId: 'collections',
    }],
  });
  expect(tsv).toBe(
    '#separator:tab\n#html:true\n#deck:Java & Data\n' +
      'List&lt;Integer&gt;  keys\tleft &lt; right<br>left &amp;&amp; right &gt; 0\tjava code-anatomy collections\n',
  );
});
