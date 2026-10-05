/**
 * British -> US spelling sweep over the copy in src/. Touches text only:
 * JSON string values (not keys, not src/url/slug/href values) and the text
 * between tags in .astro templates. Hrefs, slugs, class names, imports and
 * identifiers are never changed.  `node scripts/us-spelling.mjs [--check]`
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';

const PAIRS = [
  ['colour', 'color'], ['favourite', 'favorite'], ['favourable', 'favorable'], ['favour', 'favor'],
  ['behaviour', 'behavior'], ['honour', 'honor'], ['humour', 'humor'], ['labour', 'labor'],
  ['neighbour', 'neighbor'], ['flavour', 'flavor'], ['armour', 'armor'], ['vapour', 'vapor'],
  ['centred', 'centered'], ['centring', 'centering'], ['centerd', 'centered'], ['centre', 'center'], ['fibre', 'fiber'], ['metre', 'meter'], ['litre', 'liter'], ['millimetre', 'millimeter'], ['centimetre', 'centimeter'],
  ['mould', 'mold'], ['catalogue', 'catalog'], ['programme', 'program'], ['whilst', 'while'], ['amongst', 'among'],
  ['grey', 'gray'], ['kerb', 'curb'], ['tyre', 'tire'], ['cheque', 'check'], ['licence', 'license'], ['defence', 'defense'],
  ['aluminium', 'aluminum'], ['jewellery', 'jewelry'], ['storey', 'story'], ['enquir', 'inquir'], ['fulfil', 'fulfill'], ['fulfillled', 'fulfilled'],
  ['labelled', 'labeled'], ['labelling', 'labeling'], ['travelled', 'traveled'], ['travelling', 'traveling'], ['modelled', 'modeled'], ['modelling', 'modeling'],
  ['cancelled', 'canceled'], ['cancelling', 'canceling'], ['levelled', 'leveled'], ['signalling', 'signaling'],
  ['practise', 'practice'], ['analyse', 'analyze'], ['analysing', 'analyzing'], ['paralyse', 'paralyze'],
  ['artefact', 'artifact'], ['draught', 'draft'], ['plough', 'plow'], ['sceptic', 'skeptic'], ['pyjama', 'pajama'],
  ['towards', 'toward'], ['afterwards', 'afterward'], ['learnt', 'learned'], ['spelt', 'spelled'], ['smelt', 'smelled'],
];
// -ise verbs that are -ize in US English (deliberately not 'advertise',
// 'compromise', 'exercise', 'surprise', 'promise', 'precise', 'concise', 'rise', 'wise', 'franchise', 'supervise', 'revise', 'devise', 'advise', 'arise', 'disguise', 'expertise', 'merchandise', 'premise', 'enterprise', 'otherwise', 'likewise', 'clockwise', 'noise', 'raise', 'praise', 'cruise', 'bruise').
const ISE = ['organis', 'customis', 'recognis', 'minimis', 'maximis', 'optimis', 'personalis', 'specialis', 'standardis', 'utilis', 'realis', 'summaris', 'categoris', 'prioritis', 'emphasis', 'finalis', 'formalis', 'visualis', 'stabilis', 'neutralis', 'capitalis', 'characteris', 'criticis', 'itemis', 'legalis', 'localis', 'materialis', 'memoris', 'mobilis', 'modernis', 'normalis', 'popularis', 'publicis', 'rationalis', 'sanitis', 'serialis', 'sterilis', 'symbolis', 'theoris', 'apologis', 'authoris', 'civilis', 'colonis', 'economis', 'energis', 'equalis', 'fantasis', 'generalis', 'harmonis', 'hypothesis_', 'idealis', 'immunis', 'industrialis', 'internalis', 'jeopardis', 'magnetis', 'maximis', 'mechanis', 'monetis', 'oxidis', 'patronis', 'penalis', 'polaris', 'pressuris', 'privatis', 'pulveris', 'randomis', 'scrutinis', 'sensitis', 'socialis', 'specialis', 'subsidis', 'synchronis', 'systematis', 'tenderis', 'terroris', 'traumatis', 'vandalis', 'vaporis', 'victimis', 'vocalis', 'westernis', 'galvanis', 'homogenis', 'digitis', 'familiaris', 'fertilis', 'humanis', 'legitimis', 'liberalis', 'marginalis', 'naturalis', 'operationalis', 'politicis', 'romanticis', 'secularis', 'sexualis', 'solemnis', 'temporis', 'trivialis', 'urbanis', 'vulcanis'];
// Words that look British but are not (or must stay): emphasis/hypothesis are nouns.
const KEEP = /^(emphasis|hypothesis|specialist|specialism|artwork|realistic|realistically|realism)$/i;

const cap = (from, to) => (from[0] === from[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to);
function convertText(t) {
  for (const [b, u] of PAIRS) {
    t = t.replace(new RegExp(`\\b(${b})(\\w*)`, 'gi'), (m, w, rest) => {
      if (KEEP.test(m)) return m;
      // 'metre' must not touch 'metres' inside 'parameter' etc.: \b guards the start; 'meter' words already US are not matched because they do not contain 'metre'.
      return cap(w, u) + rest;
    });
  }
  for (const stem of ISE) {
    if (stem.endsWith('_')) continue;
    t = t.replace(new RegExp(`\\b(${stem})(e|es|ed|ing|ation|ations|er|ers|able)\\b`, 'gi'), (m, w, suf) => {
      if (KEEP.test(m)) return m;
      return cap(w, stem.slice(0, -1) + 'z') + suf;
    });
  }
  return t;
}
// Only text nodes inside HTML-ish strings: skip tags and their attributes.
function convertHtml(s) {
  return s.split(/(<[^>]*>)/g).map((part) => (part.startsWith('<') ? part : convertText(part))).join('');
}
const SKIP_KEYS = new Set(['src', 'url', 'slug', 'href', 'image', 'origUrl', 'category', 'related', 'products', 'logo', 'id', 'key']);
function convertJson(v, key = '') {
  if (typeof v === 'string') return SKIP_KEYS.has(key) ? v : convertHtml(v);
  if (key === 'image' && v && typeof v === 'object') { const o = {}; for (const [k, x] of Object.entries(v)) o[k] = k === 'src' || k === 'origUrl' ? x : convertJson(x, k); return o; }
  if (Array.isArray(v)) return v.map((x) => convertJson(x, key));
  if (v && typeof v === 'object') { const o = {}; for (const [k, x] of Object.entries(v)) o[k] = SKIP_KEYS.has(k) && k !== 'image' ? x : convertJson(x, k); return o; }
  return v;
}
// .astro: frontmatter strings and template text, leaving hrefs/imports/class names alone.
function convertAstro(s) {
  const [, fm = '', body = s] = s.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) || [];
  const fm2 = fm.split('\n').map((l) => (/^\s*import\b|from '|@|href|src:|url|slug|class/.test(l) ? l : l.replace(/(['"`])((?:\\.|(?!\1)[^\\])*)\1/g, (m, q, inner) => q + convertHtml(inner) + q))).join('\n');
  // template: text between tags only; attributes untouched except alt/title/placeholder/aria-label/heading/label/note/lead
  const body2 = body.split(/(<[^>]*>)/g).map((part) => {
    if (!part.startsWith('<')) return part.includes('{') ? part.replace(/\{([^}]*)\}/g, (m, inner) => '{' + inner.replace(/(['"`])((?:\\.|(?!\1)[^\\])*)\1/g, (mm, q, i2) => q + convertText(i2) + q) + '}') .replace(/^([^{]*)/, (x) => convertText(x)).replace(/\}([^{]*)$/, (x) => '}' + convertText(x.slice(1))) : convertText(part);
    return part.replace(/\b(alt|title|placeholder|aria-label|heading|label|note|lead|description|help|legend)=(["'])((?:\\.|(?!\2)[^\\])*)\2/g, (m, a, q, v) => `${a}=${q}${convertText(v)}${q}`)
               .replace(/\b(alt|title|placeholder|aria-label|heading|label|note|lead|description|help|legend)=\{`([^`]*)`\}/g, (m, a, v) => `${a}={\`${convertText(v)}\`}`);
  }).join('');
  return fm ? `---\n${fm2}\n---\n${body2}` : body2;
}

const check = process.argv.includes('--check');
let changed = 0;
async function walk(d) { for (const e of await fs.readdir(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) await walk(p); else if (/\.(json|astro)$/.test(p) && !/gmc-items|menus\.json|site\.json|refund_returns|terms-conditions|privacy-policy|shipping-information/.test(p)) {
  const s = await fs.readFile(p, 'utf8');
  let out;
  if (p.endsWith('.json')) { const v = convertJson(JSON.parse(s)); out = JSON.stringify(v, null, 1) + '\n'; if (JSON.stringify(JSON.parse(s)) === JSON.stringify(v)) out = s; }
  else out = convertAstro(s);
  if (out !== s) { changed++; console.log((check ? 'would change ' : 'changed ') + p); if (!check) await fs.writeFile(p, out); }
} } }
await walk('src');
console.log(`${changed} files ${check ? 'need changes' : 'changed'}`);
