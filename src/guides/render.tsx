import { renderToStaticMarkup as html } from 'react-dom/server';
import { Discovery } from '../components/Discovery';
import { Header } from '../components/Layout/Header';
import { Container } from '../components/Layout/Container';
import { guidePages, type Guide } from './content';

const base = import.meta.env.BASE_URL;
const site = new URL(base, 'https://knishioka.github.io').href;
const home = 'まいにち算数';
function metadata(title: string, description: string, guide?: Guide): string {
  const url = site + (guide?.path ?? '');
  const info = {
    '@context': 'https://schema.org',
    '@type': guide
      ? guide.school || guide.grade !== undefined
        ? 'LearningResource'
        : 'CollectionPage'
      : 'WebSite',
    url,
    name: guide?.title ?? home,
    description,
    inLanguage: 'ja',
    ...(guide
      ? { isPartOf: { '@type': 'WebSite', name: home, url: site } }
      : {}),
    ...(guide?.grade !== undefined
      ? {
          educationalLevel: guide.grade
            ? '小学' + guide.grade + '年生'
            : '幼児',
          learningResourceType: '算数プリント',
        }
      : {}),
  };
  return html(
    <>
      <link rel="canonical" href={url} />
      <link rel="sitemap" type="application/xml" href={site + 'sitemap.xml'} />
      <meta property="og:title" content={title} />
      <meta property="og:url" content={url} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="ja_JP" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(info).replace(/</g, '\\u003c'),
        }}
      />
    </>
  );
}

function renderGuide(g: Guide, stylesheet: string): string {
  const title = g.title + ' | ' + home;
  return (
    '<!doctype html>' +
    html(
      <html lang="ja">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>{title}</title>
          <meta name="description" content={g.summary} />
          <link rel="icon" href={base + 'favicon.svg'} />
          <link rel="stylesheet" href={stylesheet} />
        </head>
        <body className="bg-stone-50 text-slate-800">
          <header className="app-header">
            <nav className="max-w-4xl mx-auto px-4 flex justify-between items-center py-5 text-teal-800 font-semibold">
              <a href={base}>まいにち算数</a>
              <a href={base + '#catalog'}>教材一覧 →</a>
            </nav>
          </header>
          <main className="material-guide max-w-4xl mx-auto px-4 py-6">
            <nav className="flex gap-4 flex-wrap" aria-label="教材ガイド">
              <a href={base}>プリント作成</a>
              {g.path !== 'learn/' && (
                <a href={base + 'learn/'}>学年・目的別ガイド</a>
              )}
              {g.school && (
                <a href={base + 'learn/entrance/#schools'}>志望校別演習</a>
              )}
            </nav>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight my-4">
              {g.title}
            </h1>
            <p>{g.summary}</p>
            {g.content}
            <section>
              <h2>プリントの使い方</h2>
              <p>
                ガイドから教材を選ぶとプリント作成画面が開きます。問題を作るにはJavaScriptが必要です。解答を印刷する場合は「解答表示」をオンにし、印刷設定はA4・倍率100%でヘッダーとフッターをオフにしてください。
              </p>
              <a href={base}>別のプリントを探す →</a>
            </section>
          </main>
        </body>
      </html>
    ).replace('</head>', () => metadata(title, g.summary, g) + '</head>')
  );
}

export function renderGuides(stylesheet: string): Map<string, string> {
  const pages = guidePages();
  const files = new Map(
    pages.map((p) => [p.path + 'index.html', renderGuide(p, stylesheet)])
  );
  const urls = [site, ...pages.map((p) => site + p.path)];
  files.set(
    'sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.map((url) => `<url><loc>${url}</loc></url>`).join('\n') +
      '\n</urlset>\n'
  );
  files.set(
    'llms.txt',
    `# ${home}

> ${pages[0].summary}

## 算数の教材ガイド

${pages.map((p) => `- [${p.title}](${site}${p.path}): ${p.summary}`).join('\n')}

学校別演習は独自問題です。公式過去問や合格判定の模試ではありません。
`
  );
  return files;
}

export function renderHome(template: string): string {
  const title = template.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = template.match(
    /name="description"\s+content="([^"]+)"/
  )?.[1];
  const root = '<div id="root"></div>';
  if (!title || !description || !template.includes(root))
    throw new Error('Missing home page template');
  const initial = html(
    <>
      <Header />
      <main id="main" className="py-5 md:py-7">
        <Container>
          <Discovery />
        </Container>
      </main>
    </>
  );
  return template
    .replace('</head>', () => metadata(title, description) + '</head>')
    .replace(root, () => `<div id="root">${initial}</div>`);
}
