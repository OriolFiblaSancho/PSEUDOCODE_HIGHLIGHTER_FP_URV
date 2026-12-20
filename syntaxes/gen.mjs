// Generates pseudocodi.tmLanguage.json. Run: node syntaxes/gen.mjs
// ponytail: JSON grammars can't hold comments or reuse fragments; this script exists only for that.
import fs from 'fs';
const L = '(?<![\\p{L}\\p{N}_])', R = '(?![\\p{L}\\p{N}_])';
const w = (alts) => `${L}(?:${alts})${R}`;

const grammar = {
  $schema: 'https://raw.githubusercontent.com/martinring/tmlanguage/master/tmlanguage.json',
  name: 'Pseudocodi FPI',
  scopeName: 'source.pseudocodi',
  patterns: [
    { include: '#comment' }, { include: '#string' }, { include: '#char' },
    { include: '#declaration' }, { include: '#keyword' }, { include: '#type' },
    { include: '#constant' }, { include: '#number' }, { include: '#operator' },
    { include: '#builtin' }, { include: '#call' }, { include: '#field' },
  ],
  repository: {
    comment: { name: 'comment.line.dollar.pseudocodi', match: '\\$.*$' },
    string: { patterns: [
      { name: 'string.quoted.double.pseudocodi', begin: '"', end: '"|$', patterns: [{ name: 'constant.character.escape.pseudocodi', match: '\\\\.' }] },
      { name: 'string.quoted.double.pseudocodi', begin: '“', end: '[”"]|$' },
    ] },
    // single char only, so d'enters / d’enters are not taken as char literals
    char: { name: 'string.quoted.single.pseudocodi', match: "['‘](?:\\\\.|[^'’\\\\])['’]" },
    declaration: { patterns: [
      { match: `${w('algorisme|acció|accio|funció|funcio')}\\s+([\\p{L}_][\\p{L}\\p{N}_]*)`,
        captures: { 0: { name: 'keyword.other.declaration.pseudocodi' }, 1: { name: 'entity.name.function.pseudocodi' } } },
      { match: `^\\s*([\\p{L}_][\\p{L}\\p{N}_]*)\\s*:\\s*${w('registre')}`,
        captures: { 1: { name: 'entity.name.type.pseudocodi' }, 0: { name: 'keyword.other.declaration.pseudocodi' } } },
    ] },
    keyword: { patterns: [
      { name: 'keyword.other.declaration.pseudocodi',
        match: w('f?algorisme|f?acció|f?accio|f?funció|f?funcio|inici|f?const|f?var|f?tipus|f?registre|retorna') },
      { name: 'keyword.control.pseudocodi', match: `${L}altre\\s+cas${R}` },
      { name: 'keyword.control.pseudocodi',
        match: w('f?si|llavors|sino|sinó|f?mentre|fer|f?per|fins|pas|f?opció|f?opcio') },
      { name: 'keyword.other.pseudocodi', match: w('taula|de|d(?=[’\'])') },
    ] },
    type: { patterns: [
      { name: 'storage.type.pseudocodi', match: w('enters?|reals?|booleà|booleans?|boolea|caràcters?|caracters?|cadena|fitxers?') },
      { name: 'storage.type.pseudocodi', match: `(?<=d[’'])(?:enters|reals|caràcters|caracters|booleans)${R}` },
      { name: 'entity.name.type.pseudocodi', match: `${L}[\\p{Ll}_][\\p{L}\\p{N}_]*_t${R}` },
    ] },
    constant: { patterns: [
      { name: 'constant.language.boolean.pseudocodi', match: w('cert|fals') },
      { name: 'variable.other.constant.pseudocodi', match: `${L}[\\p{Lu}_][\\p{Lu}\\p{N}_]*\\p{Lu}[\\p{Lu}\\p{N}_]*${R}|${L}\\p{Lu}${R}` },
    ] },
    number: { name: 'constant.numeric.pseudocodi', match: `${L}\\d+(?:\\.\\d+)?${R}` },
    operator: { patterns: [
      { name: 'keyword.operator.assignment.pseudocodi', match: '←|<-|:=' },
      { name: 'punctuation.accessor.pseudocodi', match: '->|\\.(?=[\\p{L}_])' },
      { name: 'keyword.operator.comparison.pseudocodi', match: '≠|≤|≥|<=|>=|<>|!=|<|>|=' },
      { name: 'keyword.operator.arithmetic.pseudocodi', match: `[+\\-*/·]|${w('div|mod')}` },
      { name: 'keyword.operator.logical.pseudocodi', match: w('no') },
      // ponytail: 'i'/'o' are also common variable names (per i ← 0 ...). Heuristic: operator only when
      // it sits between operands, i.e. NOT followed by an operator/closing bracket/assignment.
      // Ceiling: 'escriure(x i y)'-style edge cases may misfire; upgrade path = a real parser (LSP).
      { name: 'keyword.operator.logical.pseudocodi',
        match: `(?<=[\\s)])(?:i|o)(?=\\s+(?![←<>=≠≤≥+\\-*/:,;)\\]]|${w('mod|div|fins|fer|llavors|pas')}))` },
    ] },
    builtin: { name: 'support.function.builtin.pseudocodi',
      match: `${w('escriure|llegir|obrir_fitxer|tancar_fitxer|llegir_fitxer|escriure_fitxer|final_fitxer')}(?=\\s*\\()` },
    call: { name: 'entity.name.function.call.pseudocodi', match: `${L}[\\p{L}_][\\p{L}\\p{N}_]*(?=\\s*\\()` },
    field: { name: 'variable.other.member.pseudocodi', match: `(?<=\\.|->)[\\p{L}_][\\p{L}\\p{N}_]*` },
  },
};
fs.writeFileSync(new URL('./pseudocodi.tmLanguage.json', import.meta.url), JSON.stringify(grammar, null, 2) + '\n');
