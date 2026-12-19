// Usage: node test/check.js file | syntax
const fs = require('fs');
const vm = require('vm');
function fail(msg) { console.error('FAIL: ' + msg); process.exit(1); }
let html = '';
try { html = fs.readFileSync('index.html', 'utf8'); } catch (e) { fail('index.html is missing.'); }
const mode = process.argv[2];
if (mode === 'file') {
  if (html.trim().length < 1000) fail('index.html is empty or too small.');
  if (!/<title>[^<]+<\/title>/.test(html)) fail('index.html has no title.');
  console.log('PASS: index.html exists and has content (' + html.length + ' bytes).');
} else if (mode === 'syntax') {
  const m = html.match(/<script>([\s\S]*?)<\/script>/);
  if (!m) fail('No inline script found in index.html.');
  try { new vm.Script(m[1]); } catch (e) { fail('JavaScript error: ' + e.message); }
  if (/<(script|link)[^>]+(src|href)=["']?https?:/i.test(html)) fail('External file found. Keep the app fully offline.');
  console.log('PASS: JavaScript syntax is correct. No external files.');
} else { fail('Use: node test/check.js file|syntax'); }
