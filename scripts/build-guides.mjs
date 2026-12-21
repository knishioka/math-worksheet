import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createServer, loadEnv } from 'vite';

const base =
  loadEnv('production', process.cwd(), 'VITE_').VITE_BASE_PATH || '/';
const vite = await createServer({
  configFile: false,
  mode: 'production',
  base,
  esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
});
try {
  const { renderHome, renderGuides } = await vite.ssrLoadModule(
    '/src/guides/render.tsx'
  );
  const home = await readFile('dist/index.html', 'utf8');
  const css = home.match(/<link rel="stylesheet"[^>]*href="([^"]+)"/)?.[1];
  if (!css) throw new Error('Missing production stylesheet');
  const files = renderGuides(css);
  files.set('index.html', renderHome(home));
  for (const [path, body] of files) {
    const output = join('dist', path);
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, body);
  }
  console.log(
    'Built',
    files.size - 3,
    'guides, home, sitemap.xml and llms.txt'
  );
} finally {
  await vite.close();
}
