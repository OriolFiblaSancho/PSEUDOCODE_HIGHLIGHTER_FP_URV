// Tokenizes ejemplo.psc with the real VS Code engine and asserts key scopes.
// Run: npm i --no-save vscode-textmate vscode-oniguruma markdown-it && node check.mjs [--dump]
import fs from 'fs';
import { createRequire } from 'module';
import vsctm from 'vscode-textmate';
import onig from 'vscode-oniguruma';
const require = createRequire(import.meta.url);
await onig.loadWASM(fs.readFileSync(require.resolve('vscode-oniguruma/release/onig.wasm')).buffer);
const reg = new vsctm.Registry({
  onigLib: Promise.resolve({ createOnigScanner: (p) => new onig.OnigScanner(p), createOnigString: (s) => new onig.OnigString(s) }),
  loadGrammar: async () => vsctm.parseRawGrammar(fs.readFileSync('syntaxes/pseudocodi.tmLanguage.json', 'utf8'), 'g.json'),
});
const g = await reg.loadGrammar('source.pseudocodi');
const toks = []; let st = vsctm.INITIAL;
for (const line of fs.readFileSync('ejemplo.psc', 'utf8').split('\n')) {
  const r = g.tokenizeLine(line, st); st = r.ruleStack;
  for (const t of r.tokens) toks.push([line.slice(t.startIndex, t.endIndex), t.scopes.at(-1), line]);
}
if (process.argv.includes('--dump')) for (const [s, sc] of toks) if (s.trim()) console.log(JSON.stringify(s), sc);
const scopeOf = (text, lineHas) => toks.find(([s, , l]) => s.trim() === text.trim() && l.includes(lineHas))?.[1] ?? 'NOT FOUND';
const expect = [
  ['algorisme', 'algorisme programa', 'keyword.other.declaration'],
  ['programa_exemple', 'algorisme programa', 'entity.name.function'],
  ['←', 'PREU_HORA ←', 'keyword.operator.assignment'],
  ['<-', 'cost_final <-', 'keyword.operator.assignment'],
  ['PREU_HORA', 'cost_final <-', 'variable.other.constant'],
  ['enters', 'n_hores, cost_final', 'storage.type'],
  ['enters', 'd’enters', 'storage.type'],
  ['booleà', 'trobat, iguals', 'storage.type'],
  ['$ Només s\'admetran hores senceres', 'senceres', 'comment.line'],
  ['El preu per hora és ', 'preu per hora', 'string.quoted.double'],
  ["'a'", "lletra ← 'a'", 'string.quoted.single'],
  ['fals', 'trobat := fals', 'constant.language.boolean'],
  ['mod', 'n mod 2', 'keyword.operator.arithmetic'],
  ['i', '(n ≠ 3)', 'keyword.operator.logical'],
  ['≠', '(n ≠ 3)', 'keyword.operator.comparison'],
  ['llavors', '(n ≠ 3)', 'keyword.control'],
  ['sinó', 'sinó', 'keyword.control'],
  ['no', 'no trobat i i', 'keyword.operator.logical'],
  ['fmentre', 'fmentre', 'keyword.control'],
  ['fins', 'per i ← 0', 'keyword.control'],
  ['altre cas', 'altre cas', 'keyword.control'],
  ['escriure', 'Dilluns', 'support.function.builtin'],
  ['obrir_fitxer', 'obrir_fitxer', 'support.function.builtin'],
  ['data_t', 'data_t: registre', 'entity.name.type'],
  ['val_abs', 'funció val_abs', 'entity.name.function'],
  ['retorna', 'retorna enter', 'keyword.other.declaration'],
  ['dia', 'd->dia', 'variable.other.member'],
  ['mes', 'd.mes', 'variable.other.member'],
];
let fail = 0;
for (const [text, line, want] of expect) {
  const got = scopeOf(text, line);
  if (!got.startsWith(want)) { fail++; console.log(`FAIL ${JSON.stringify(text)} in "${line}": ${got} (want ${want})`); }
}
// 'i' as loop variable must NOT be an operator
const badI = toks.filter(([s, sc, l]) => s === 'i' && sc.includes('logical') && /per i|i ← |i < n|dades\[i\]/.test(l) && !l.includes('no trobat i i'));
const secondI = toks.filter(([s, sc, l]) => l.includes('no trobat i i') && s.trim() === 'i' && sc.includes('logical'));
if (badI.length || secondI.length !== 1) { fail++; console.log('FAIL loop variable i highlighted as operator', badI.length, secondI.length); }
// Markdown preview: same scopes as the real engine on every line, and the fence renders with highlight classes
const { tokenizeLine, extendMarkdownIt } = require('./extension.js');
const perChar = (tokens) => tokens.flatMap(([s, sc]) => [...s].map((c) => c + (sc ?? '')));
for (const line of fs.readFileSync('ejemplo.psc', 'utf8').split('\n')) {
  const real = g.tokenizeLine(line, vsctm.INITIAL).tokens.map((t) => {
    const sc = t.scopes.find((x) => x.startsWith('string.')) ?? t.scopes.at(-1);
    return [line.slice(t.startIndex, t.endIndex), sc === 'source.pseudocodi' ? '' : sc];
  });
  if (perChar(real).join('|') !== perChar(tokenizeLine(line)).join('|')) { fail++; console.log('FAIL preview differs:', line); }
}
const md = extendMarkdownIt(require('markdown-it')({ highlight: () => 'ORIGINAL' }));
for (const tag of ['pseudocodi', 'pseudocodigo', 'Pseudocode', 'psc', 'alg']) {
  const html = md.render('```' + tag + '\nsi (a < 1) llavors $ <b>\n```');
  if (!html.includes('<span class="hljs-keyword">si</span>') || !html.includes('(a &lt; ') || html.includes('<b>')) { fail++; console.log('FAIL preview', tag, html); }
}
if (!md.render('```js\nx\n```').includes('ORIGINAL')) { fail++; console.log('FAIL other languages must keep their highlighter'); }
console.log(fail ? `${fail} failures` : 'OK');
process.exit(fail ? 1 : 0);
