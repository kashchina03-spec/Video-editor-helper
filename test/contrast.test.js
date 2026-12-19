const fs = require('fs');
const assert = require('assert');
const html = fs.readFileSync('index.html', 'utf8');
const m = html.match(/\/\*MATH_START\*\/([\s\S]*?)\/\*MATH_END\*\//);
if (!m) { console.error('FAIL: maths block not found in index.html'); process.exit(1); }
const M = new Function(m[1] + ';return{NEUT,hexToRgb,toHex,ratio,verdict,fmt,extract,bestPairs};')();
let failed = 0;
function t(name, fn) {
  try { fn(); console.log('PASS  ' + name); } catch (e) { failed++; console.log('FAIL  ' + name + '  -> ' + e.message); }
}
const near = (a, b, e) => assert(Math.abs(a - b) <= e, a + ' is not near ' + b);
t('black on white = 21:1', () => { near(M.ratio('#000000', '#FFFFFF'), 21, 1e-6); assert.strictEqual(M.fmt(M.ratio('#000000', '#FFFFFF')), '21.00'); assert.strictEqual(M.verdict(21), 'Excellent'); });
t('white on black = 21:1 (order does not matter)', () => near(M.ratio('#FFFFFF', '#000000'), 21, 1e-6));
t('yellow on white is Bad', () => { const r = M.ratio('#FFFF00', '#FFFFFF'); assert(r < 1.2); assert.strictEqual(M.verdict(r), 'Bad'); });
t('#767676 on white = 4.54 and Good', () => { const r = M.ratio('#767676', '#FFFFFF'); near(r, 4.54, 0.01); assert.strictEqual(M.verdict(r), 'Good'); });
t('#777777 on white = 4.48 and Bad', () => { const r = M.ratio('#777777', '#FFFFFF'); near(r, 4.48, 0.01); assert.strictEqual(M.verdict(r), 'Bad'); });
t('same colour = 1:1', () => near(M.ratio('#123456', '#123456'), 1, 1e-9));
t('verdict limits: 7 Excellent, 6.99 Good, 4.5 Good, 4.49 Bad', () => {
  assert.strictEqual(M.verdict(7), 'Excellent'); assert.strictEqual(M.verdict(6.99), 'Good');
  assert.strictEqual(M.verdict(4.5), 'Good'); assert.strictEqual(M.verdict(4.49), 'Bad');
});
t('display never rounds a Bad value up to 4.50', () => assert.strictEqual(M.fmt(4.499), '4.49'));
t('hex parsing', () => { assert.deepStrictEqual(M.hexToRgb('#fff'), [255, 255, 255]); assert.strictEqual(M.hexToRgb('#12'), null); assert.strictEqual(M.toHex(255, 0, 128), '#FF0080'); });
t('app own colours pass: ink on cream, white on teal (7:1 or more)', () => { assert(M.ratio('#14201F', '#FAF7F0') >= 7); assert(M.ratio('#FFFFFF', '#0B4F4A') >= 7); assert(M.ratio('#FFFFFF', '#1F5F2E') >= 4.5); assert(M.ratio('#FFFFFF', '#8A1C1C') >= 4.5); });
t('extract: flat red image gives one colour', () => { const d = new Uint8ClampedArray(400); for (let i = 0; i < 400; i += 4) { d[i] = 255; d[i + 3] = 255; } assert.deepStrictEqual(M.extract(d, 8), ['#FF0000']); });
t('extract: never more than 8 colours', () => { const d = new Uint8ClampedArray(4 * 256); for (let i = 0; i < 256; i++) { d.set([i, 255 - i, (i * 7) % 256, 255], i * 4); } const o = M.extract(d, 8); assert(o.length >= 1 && o.length <= 8); });
t('bestPairs: max 12, best first, no Bad pair labelled Good, no neutral-only pair', () => {
  const p = M.bestPairs(['#FFFF00', '#1E3A8A', '#C0392B', '#2ECC71', '#E67E22', '#8E44AD', '#16A085', '#7F8C8D'], 12);
  assert(p.length <= 12 && p.length > 0);
  for (let i = 1; i < p.length; i++) assert(p[i - 1].r >= p[i].r);
  p.forEach(x => { if (x.r < 4.5) assert.strictEqual(M.verdict(x.r), 'Bad'); assert(!(M.NEUT.includes(x.t) && M.NEUT.includes(x.b))); });
});
console.log(failed ? '\n' + failed + ' test(s) FAILED' : '\nAll tests passed');
process.exit(failed ? 1 : 0);
