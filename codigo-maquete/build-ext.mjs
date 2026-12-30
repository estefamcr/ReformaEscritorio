import { build } from 'esbuild'; import { readFileSync, writeFileSync } from 'node:fs';
const r = await build({ entryPoints: ['src/ext-main.js'], bundle: true, minify: true, format: 'esm', write: false, target: 'es2022', loader: { '.json': 'json' }, legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const h = readFileSync('src/ext.html', 'utf8').split('/*APP*/'); writeFileSync(process.argv[2], h[0] + js + h[1]);
console.log((js.length / 1e6).toFixed(2), 'MB');
