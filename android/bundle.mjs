import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const out = process.argv[2];
if (out !== resolve('android/app/build/generated/siteAssets/www')) throw Error('Invalid asset directory');
const run = (tool, args) => execFileSync(resolve('node_modules/.bin', tool), args, {
  stdio: 'inherit',
  env: { ...process.env, PUBLIC_YANYUAN_ANDROID: '1' },
});
run('astro', ['build', '--outDir', out]);
run('pagefind', ['--site', out]);
for (const file of ['index.html', 'notes/index.html', 'practice/index.html', 'sync/index.html', 'english/index.html', 'politics/index.html', 'math1/index.html','pagefind/pagefind.js']) {
  if (!existsSync(resolve(out, file))) throw Error('Missing lesson asset ' + file);
}
