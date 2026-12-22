import { build } from 'esbuild';
import fs from 'fs';
const r = await build({ entryPoints: ['src2d/main2d.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = fs.readFileSync('src2d/template.html', 'utf8').replace('/*BUNDLE*/', () => js);
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/map2d.html', html);
console.log('dist/map2d.html', (html.length / 1024).toFixed(0) + ' KB');
