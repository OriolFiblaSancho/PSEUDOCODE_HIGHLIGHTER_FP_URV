// Highlights pseudocode fences in the Markdown preview, which uses highlight.js instead of TextMate grammars.
// ponytail: interprets only the subset of TextMate that our own grammar uses (match, and begin/end within
// one line). Upgrade path if the grammar ever needs multi-line rules: bundle vscode-textmate.
const grammar = require('./syntaxes/pseudocodi.tmLanguage.json');

const FENCE = /^(pseudocodi|pseudocodigo|pseudocode|psc|alg)$/i;
const CLASSES = [
  ['comment', 'comment'], ['string', 'string'], ['constant.numeric', 'number'], ['constant.language', 'literal'],
  ['keyword.operator.logical', 'keyword'], ['keyword.operator', ''], ['keyword', 'keyword'],
  ['storage.type', 'type'], ['entity.name.type', 'type'], ['entity.name.function', 'title'],
  ['support.function', 'built_in'], ['variable.other.constant', 'variable'], ['variable.other.member', 'attr'],
];
const classOf = (scope = '') => CLASSES.find(([prefix]) => scope.startsWith(prefix))?.[1] ?? '';

const flatten = (rule) => rule.include ? flatten(grammar.repository[rule.include.slice(1)])
  : rule.match || rule.begin ? [rule] : rule.patterns.flatMap(flatten);
const rules = grammar.patterns.flatMap(flatten).map((r) => ({
  // begin/end rules are strings: consume up to the closing quote or the end of the line
  re: new RegExp(r.match ?? `${r.begin}(?:${r.patterns ? '\\\\.|' : ''}.)*?(?:${r.end})`, 'dgu'),
  scope: r.name ?? r.captures[0].name,
  inner: r.captures?.[1].name,
}));

function tokenizeLine(line) {
  const tokens = [];
  const push = (from, to, scope) => { if (to > from) tokens.push([line.slice(from, to), scope]); };
  let pos = 0;
  while (pos < line.length) {
    let best, rule;
    for (const r of rules) {
      r.re.lastIndex = pos;
      const m = r.re.exec(line);
      if (m && (!best || m.index < best.index)) { best = m; rule = r; }
    }
    if (!best) break;
    const end = best.index + best[0].length;
    push(pos, best.index);
    if (rule.inner) {
      const [from, to] = best.indices[1];
      push(best.index, from, rule.scope);
      push(from, to, rule.inner);
      push(to, end, rule.scope);
    } else push(best.index, end, rule.scope);
    pos = end;
  }
  push(pos, line.length);
  return tokens;
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const highlight = (code) => code.split('\n').map((line) => tokenizeLine(line).map(([text, scope]) => {
  const cls = classOf(scope);
  return cls ? `<span class="hljs-${cls}">${escapeHtml(text)}</span>` : escapeHtml(text);
}).join('')).join('\n');

function extendMarkdownIt(md) {
  const original = md.options.highlight;
  md.options.highlight = (code, lang, attrs) =>
    FENCE.test(lang) ? highlight(code) : original ? original(code, lang, attrs) : '';
  return md;
}

module.exports = { activate: () => ({ extendMarkdownIt }), extendMarkdownIt, tokenizeLine };
