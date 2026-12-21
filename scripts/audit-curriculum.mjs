import { createServer } from 'vite';

const vite = await createServer({
  server: { middlewareMode: true, ws: false },
  appType: 'custom',
});

try {
  const { PATTERNS_BY_GRADE } = await vite.ssrLoadModule(
    '/src/types/calculation-patterns.ts'
  );
  const { getLearningStages } = await vite.ssrLoadModule(
    '/src/config/learning-paths.ts'
  );
  const { CATEGORY_CONFIG, getPatternDifficulty } = await vite.ssrLoadModule(
    '/src/config/pattern-categories.ts'
  );
  const { buildPatternCatalog } = await vite.ssrLoadModule(
    '/src/config/pattern-catalog.ts'
  );

  const counts = (levels) =>
    [1, 2, 3]
      .map((d) => levels.filter((level) => level === d).length)
      .join('/');
  const summary = [];
  const categories = [];
  for (const [key, patterns] of Object.entries(PATTERNS_BY_GRADE)) {
    const grade = Number(key);
    const route = (course) =>
      getLearningStages(grade, course)
        .flatMap((s) => s.patterns)
        .map(getPatternDifficulty);
    const row = { 学年: grade };
    const school = [];
    for (const { category, entries } of buildPatternCatalog(patterns, grade)) {
      if (category === 'entrance' || category === 'singapore') continue;
      const levels = entries
        .filter((e) => e.patterns.ja || e.patterns.all)
        .map((e) => e.difficulty);
      if (!levels.length) continue;
      row[CATEGORY_CONFIG[category].label] = counts(levels);
      school.push(...levels);
    }
    categories.push(row);
    summary.push({
      学年: grade,
      学校の道すじ: counts(route('school')),
      うちレベルチェック: counts(route('check')),
      学校の教材一覧: counts(school),
      中学受験の道すじ: counts(route('entrance')),
    });
  }
  console.log(
    '教材数（やさしい／ふつう／チャレンジ）。学校の道すじには採用した Singapore Math も含みます。'
  );
  console.table(summary);
  console.log('学校の教材一覧の内訳（日本語・言語共通、空欄は配当なし）');
  console.table(categories);
} finally {
  await vite.close();
}
