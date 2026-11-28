// Usage (from the project root): node tools/m3ui-mcp/content/material-web/gen-tokens.mjs [sha]
// Generates tools/m3ui-mcp/content/material-web/tokens.json from the Material Web clone (tokens/versions/latest/sass
// and v0_192) and the installed M3UI theme (src/styles/theme.css, palettes-contrast.css, src/composables/motion.ts).
// Deterministic: sorted keys, no timestamps except the ones passed in.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// This file lives in tools/m3ui-mcp/content/material-web/; the project root is four levels up
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../..');
const MW = path.join(ROOT, 'tools/m3ui-mcp/.cache/material-web');
const LATEST = path.join(MW, 'tokens/versions/latest/sass');
const V0 = path.join(MW, 'tokens/versions/v0_192');
const M3UI = path.join(ROOT, 'node_modules/@m3ui-vue/m3ui-vue');
const OUT = path.join(ROOT, 'tools/m3ui-mcp/content/material-web/tokens.json');
// The pinned commit (SOURCE.md); pass another SHA as the first argument after a refresh
const SHA = process.argv[2] ?? '875a8b6b8827de2efdd51fc0c387c90b9954404a';
const SHA7 = SHA.slice(0, 7);
const SRC = (f) => `material-web@${SHA7}:${f}`;

// ---------- Material Web (latest) ----------
function sassVars(file) {
  const out = {};
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\$([a-z0-9-]+):\s*(.+);\s*$/);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}
const palette = sassVars(path.join(LATEST, '_md-ref-palette.scss'));
const hex = (v) => {
  const m = v.match(/^md-ref-palette\.\$([a-z0-9-]+)$/);
  if (!m) return v;
  let h = palette[m[1]];
  if (/^#[0-9a-f]{3}$/i.test(h)) h = '#' + [...h.slice(1)].map((c) => c + c).join('');
  return { ref: `md.ref.palette.${m[1]}`, hex: h.toLowerCase() };
};
function colors(file) {
  const raw = sassVars(path.join(LATEST, file));
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    if (k === 'surface-tint-color') continue;
    if (v.startsWith('$')) out[k] = { alias: v.slice(1) };
    else out[k] = hex(v);
  }
  for (const [k, v] of Object.entries(out)) if (v.alias) out[k] = { ...out[v.alias], alias: `md.sys.color.${v.alias}` };
  return out;
}
const mwColor = {
  light: colors('_md-sys-color.scss'),
  dark: colors('_md-sys-color__dark.scss'),
  'light-medium-contrast': colors('_md-sys-color__medium-contrast.scss'),
  'light-high-contrast': colors('_md-sys-color__high-contrast.scss'),
  'dark-medium-contrast': colors('_md-sys-color__dark__medium-contrast.scss'),
  'dark-high-contrast': colors('_md-sys-color__dark__high-contrast.scss'),
};

// v0_192 (what the stable md-* components use): light tones per role
const v0src = fs.readFileSync(path.join(V0, '_md-sys-color.scss'), 'utf8');
const v0light = {};
const lightBlock = v0src.slice(v0src.indexOf('@function values-light'));
for (const m of lightBlock.matchAll(/'([a-z-]+)':\s*map\.get\(\$deps, 'md-ref-palette', '([a-z0-9-]+)'\)/g)) {
  if (!(m[1] in v0light)) v0light[m[1]] = m[2];
}

// ---------- M3UI ----------
const themeCss = fs.readFileSync(path.join(M3UI, 'src/styles/theme.css'), 'utf8');
function cssVars(block) {
  const out = {};
  for (const m of block.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}
const themeBlock = themeCss.slice(themeCss.indexOf('@theme {'), themeCss.indexOf('\n}\n', themeCss.indexOf('@theme {')));
const darkBlock = themeCss.slice(themeCss.indexOf('.dark {'), themeCss.indexOf('\n}\n', themeCss.indexOf('.dark {')));
const m3Light = cssVars(themeBlock);
const m3Dark = { ...m3Light, ...cssVars(darkBlock) };
const contrastCss = fs.readFileSync(path.join(M3UI, 'src/styles/palettes-contrast.css'), 'utf8');
function contrastBlock(sel) {
  const i = contrastCss.indexOf(sel + ' {');
  if (i < 0) return {};
  return cssVars(contrastCss.slice(i, contrastCss.indexOf('}', i)));
}
const m3ColorSets = {
  light: m3Light,
  dark: m3Dark,
  'light-medium-contrast': contrastBlock("html:not([data-palette])[data-contrast='medium']:not(.dark)"),
  'light-high-contrast': contrastBlock("html:not([data-palette])[data-contrast='high']:not(.dark)"),
  'dark-medium-contrast': contrastBlock("html:not([data-palette])[data-contrast='medium'].dark"),
  'dark-high-contrast': contrastBlock("html:not([data-palette])[data-contrast='high'].dark"),
};
const m3Sources = {
  light: 'node_modules/@m3ui-vue/m3ui-vue/src/styles/theme.css (@theme)',
  dark: 'node_modules/@m3ui-vue/m3ui-vue/src/styles/theme.css (.dark)',
  'light-medium-contrast': "node_modules/@m3ui-vue/m3ui-vue/src/styles/palettes-contrast.css (html:not([data-palette])[data-contrast='medium']:not(.dark))",
  'light-high-contrast': "node_modules/@m3ui-vue/m3ui-vue/src/styles/palettes-contrast.css (html:not([data-palette])[data-contrast='high']:not(.dark))",
  'dark-medium-contrast': "node_modules/@m3ui-vue/m3ui-vue/src/styles/palettes-contrast.css (html:not([data-palette])[data-contrast='medium'].dark)",
  'dark-high-contrast': "node_modules/@m3ui-vue/m3ui-vue/src/styles/palettes-contrast.css (html:not([data-palette])[data-contrast='high'].dark)",
};
const api = JSON.parse(fs.readFileSync(path.join(M3UI, 'dist/api.json'), 'utf8'));
const themeKeys = api.theme;

const norm = (v) => (v ?? '').toString().trim().toLowerCase();
const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));

// ---------- color ----------
const colorRoles = [...new Set(Object.values(mwColor).flatMap((s) => Object.keys(s)))].sort();
const color = {};
for (const role of colorRoles) {
  const inM3 = themeKeys.colors.includes(role);
  const values = {};
  const diffs = [];
  for (const scheme of Object.keys(mwColor)) {
    const mw = mwColor[scheme][role];
    const m3 = inM3 ? m3ColorSets[scheme][`color-${role}`] ?? null : null;
    values[scheme] = { mw: mw?.hex ?? null, mwRef: mw?.ref ?? null, m3ui: m3 ? norm(m3) : null };
    if (inM3 && mw && m3 && norm(m3) !== mw.hex) diffs.push(scheme);
  }
  const entry = {
    mw: `md.sys.color.${role}`,
    mwCssVar: `--md-sys-color-${role}`,
    m3ui: inM3 ? { cssVar: `--color-${role}`, tailwind: [`bg-${role}`, `text-${role}`, `border-${role}`] } : null,
    status: !inM3 ? 'missing-in-m3ui' : diffs.length ? 'value-differs' : 'equal',
    differsIn: diffs,
    values,
  };
  if (v0light[role]) entry.v0_192Light = `md.ref.palette.${v0light[role]}`;
  color[role] = entry;
}
const m3OnlyColors = themeKeys.colors.filter((c) => !colorRoles.includes(c));

// ---------- typescale ----------
const ts = sassVars(path.join(LATEST, '_md-sys-typescale.scss'));
const tse = sassVars(path.join(LATEST, '_md-sys-typescale-emphasized.scss'));
const face = sassVars(path.join(LATEST, '_md-ref-typeface.scss'));
const resolveFace = (v) => (v?.startsWith('md-ref-typeface.$') ? face[v.split('$')[1]] : v);
const roles = ['display', 'headline', 'title', 'body', 'label'].flatMap((r) => ['large', 'medium', 'small'].map((s) => `${r}-${s}`));
const remNum = (v) => (v == null ? null : parseFloat(v));
const typescale = {};
for (const [set, src, suffix] of [['baseline', ts, ''], ['emphasized', tse, '-emphasized']]) {
  for (const r of roles) {
    const mw = {
      font: resolveFace(src[`${r}-font`] ?? ts[`${r}-font`]),
      size: src[`${r}-size`],
      lineHeight: src[`${r}-line-height`],
      weight: Number(resolveFace(src[`${r}-weight`])),
      tracking: src[`${r}-tracking`],
    };
    const key = `${r}${suffix}`;
    const inM3 = themeKeys.text.includes(key);
    const m3 = inM3 ? {
      size: m3Light[`text-${key}`] ?? null,
      lineHeight: m3Light[`text-${key}--line-height`] ?? null,
      weight: m3Light[`text-${key}--font-weight`] ? Number(m3Light[`text-${key}--font-weight`]) : null,
      tracking: m3Light[`text-${key}--letter-spacing`] ?? null,
    } : null;
    const diffs = [];
    if (m3) {
      if (remNum(m3.size) !== remNum(mw.size)) diffs.push('size');
      if (remNum(m3.lineHeight) !== remNum(mw.lineHeight)) diffs.push('lineHeight');
      if (m3.weight == null) diffs.push('weight: not set by the M3UI class (inherits)');
      else if (m3.weight !== mw.weight) diffs.push('weight');
      if (m3.tracking == null) diffs.push('tracking: not set by the M3UI class (inherits)');
      else if (Math.abs(remNum(m3.tracking) - remNum(mw.tracking)) > 0.0001) diffs.push('tracking');
      else if (remNum(m3.tracking) !== remNum(mw.tracking)) diffs.push('tracking: rounded (< 0.0001rem)');
    }
    typescale[key] = {
      mw: set === 'emphasized' ? `md.sys.typescale.emphasized.${r}` : `md.sys.typescale.${r}`,
      mwSource: set === 'emphasized' ? '_md-sys-typescale-emphasized.scss' : '_md-sys-typescale.scss',
      m3ui: inM3 ? { tailwind: `text-${key}`, cssVar: `--text-${key}` } : null,
      status: !inM3 ? 'missing-in-m3ui' : diffs.length ? 'value-differs' : 'equal',
      differences: diffs,
      values: { mw, m3ui: m3 },
    };
  }
}

// ---------- shape ----------
const shp = sassVars(path.join(LATEST, '_md-sys-shape.scss'));
const shapeMap = {
  'corner-none': 'rounded-none (Tailwind default, 0)',
  'corner-extra-small': 'rounded-xs',
  'corner-extra-small-top': 'rounded-t-xs',
  'corner-small': 'rounded-sm',
  'corner-medium': 'rounded-md',
  'corner-large': 'rounded-lg',
  'corner-large-top': 'rounded-t-lg',
  'corner-large-start': 'rounded-s-lg (logical start)',
  'corner-large-end': 'rounded-e-lg (logical end)',
  'corner-large-increased': 'rounded-lg-increased',
  'corner-extra-large': 'rounded-xl',
  'corner-extra-large-top': 'rounded-t-xl',
  'corner-extra-large-increased': 'rounded-xl-increased',
  'corner-extra-extra-large': 'rounded-xxl',
  'corner-full': 'rounded-full (Tailwind default)',
};
const radiusVar = {
  'corner-extra-small': 'xs', 'corner-small': 'sm', 'corner-medium': 'md', 'corner-large': 'lg',
  'corner-large-increased': 'lg-increased', 'corner-extra-large': 'xl', 'corner-extra-large-increased': 'xl-increased',
  'corner-extra-extra-large': 'xxl',
};
const shape = {};
for (const k of Object.keys(shp).filter((k) => !k.startsWith('corner-value-')).sort()) {
  const rv = radiusVar[k];
  const m3v = rv ? m3Light[`radius-${rv}`] : null;
  let status = 'equal';
  if (rv && norm(m3v) !== norm(shp[k])) status = 'value-differs';
  if (!rv) status = 'composed-from-tailwind';
  shape[k] = {
    mw: `md.sys.shape.${k}`,
    mwCssVar: `--md-sys-shape-${k}`,
    values: { mw: shp[k], m3ui: m3v ?? null },
    m3ui: { tailwind: shapeMap[k] ?? null, cssVar: rv ? `--radius-${rv}` : null },
    status,
  };
}
shape['corner-full'].notes = 'MW stable: 9999px; MW labs gb (md-shape-tokens.scss) sets --md-sys-shape-corner-full: 50cqmin. M3UI uses the Tailwind rounded-full utility.';

// ---------- elevation ----------
const elev = sassVars(path.join(LATEST, '_md-sys-elevation.scss'));
const elevation = {};
for (let i = 0; i <= 5; i++) {
  elevation[`level${i}`] = {
    mw: `md.sys.elevation.level${i}`,
    values: { mwDp: elev[`level${i}`], m3ui: i ? m3Light[`shadow-elevation-${i}`] : null },
    m3ui: i ? { tailwind: `shadow-elevation-${i}`, cssVar: `--shadow-elevation-${i}` } : { tailwind: 'shadow-none (Tailwind default)', cssVar: null },
    status: i ? 'equal-shadow-geometry' : 'no-m3ui-token',
    notes: i
      ? 'Same two-layer shadow geometry as MW labs gb md-elevation-tokens.scss (--md-sys-elevation-shadow-N); M3UI hard-codes rgb(0 0 0 / …) instead of the md.sys.color.shadow role. Stable md-elevation computes the same shadows from --md-elevation-level.'
      : 'Level 0 = no shadow.',
  };
}

// ---------- motion ----------
const mot = sassVars(path.join(LATEST, '_md-sys-motion.scss'));
const motion = { duration: {}, easing: {}, spring: {} };
for (const [k, v] of Object.entries(mot)) {
  let m;
  if ((m = k.match(/^duration-(short|medium|long|extra-long)(\d)$/))) {
    const m3k = `duration-${m[1]}-${m[2]}`;
    const m3v = m3Light[m3k];
    motion.duration[k] = { mw: `md.sys.motion.${k}`, values: { mw: v, m3ui: m3v ?? null }, m3ui: { cssVar: `--${m3k}`, tailwind: `duration-(--${m3k})` }, status: norm(m3v) === norm(v) ? 'equal' : 'value-differs' };
  } else if ((m = k.match(/^easing-(.+)$/))) {
    const val = v.startsWith('$') ? mot[v.slice(1)] : v;
    const m3v = m3Light[`ease-${m[1]}`];
    motion.easing[k] = {
      mw: `md.sys.motion.${k}`,
      values: { mw: val, mwAlias: v.startsWith('$') ? `md.sys.motion.${v.slice(1)}` : null, m3ui: m3v ?? null },
      m3ui: m3v ? { tailwind: `ease-${m[1]}`, cssVar: `--ease-${m[1]}` } : (m[1] === 'linear' ? { tailwind: 'ease-linear (Tailwind default)', cssVar: null, js: 'motionEasings.linear' } : null),
      status: m3v ? (norm(m3v).replace(/\s/g, '') === norm(val).replace(/\s/g, '') ? 'equal' : 'value-differs') : (m[1] === 'linear' ? 'tailwind-default' : 'missing-in-m3ui'),
    };
  } else if ((m = k.match(/^spring-(fast|default|slow)-(spatial|effects)-(damping|stiffness)$/))) {
    const id = `spring-${m[1]}-${m[2]}`;
    motion.spring[id] ??= { mw: `md.sys.motion.${id}`, values: { mw: {} }, m3ui: { js: `motionSprings.standard.${m[1]}${m[2][0].toUpperCase()}${m[2].slice(1)}` } };
    motion.spring[id].values.mw[m[3] === 'damping' ? 'dampingRatio' : 'stiffness'] = Number(v);
  }
}
// M3UI springs from motion.ts
const motionTs = fs.readFileSync(path.join(M3UI, 'src/composables/motion.ts'), 'utf8');
const std = motionTs.slice(motionTs.indexOf('standard: {'), motionTs.indexOf('expressive: {'));
for (const s of Object.values(motion.spring)) {
  const name = s.m3ui.js.split('.').pop();
  const m = std.match(new RegExp(`${name}: \\{ dampingRatio: ([\\d.]+), stiffness: (\\d+) \\}`));
  s.values.m3ui = m ? { dampingRatio: Number(m[1]), stiffness: Number(m[2]) } : null;
  s.status = m && Number(m[1]) === s.values.mw.dampingRatio && Number(m[2]) === s.values.mw.stiffness ? 'equal' : 'value-differs';
}
motion.notes = [
  'MW latest exports only the standard spring scheme (damping 0.9 spatial / 1 effects). M3UI also has motionSprings.expressive (bouncier spatial springs), which has no MW token.',
  'MW stable docs: "MWC does not currently support --md-sys-motion tokens" (docs/theming/README.md); labs gb md-motion-tokens-easing.scss emits easing + duration custom properties only.',
  'md.sys.motion.easing-emphasized is an alias of easing-standard in latest (cubic-bezier(0.2, 0, 0, 1)); M3UI --ease-emphasized has the same value.',
];

// ---------- state ----------
const st = sassVars(path.join(LATEST, '_md-sys-state.scss'));
const fi = sassVars(path.join(LATEST, '_md-sys-state-focus-indicator.scss'));
const state = {
  'hover-state-layer-opacity': { mw: st['hover-state-layer-opacity'], v0_192: '0.08', m3ui: '0.08 (.m3-state-layer / v-state-layer; MButton enabled:hover:before:opacity-[0.08])', status: 'equal' },
  'focus-state-layer-opacity': { mw: st['focus-state-layer-opacity'], v0_192: '0.12', m3ui: '0.1 (v-state-layer :focus-visible); MSwitch/MRadio peer-focus-visible:opacity-[0.08]', status: 'partly-differs' },
  'pressed-state-layer-opacity': { mw: st['pressed-state-layer-opacity'], v0_192: '0.12', m3ui: '0.1 (v-state-layer :active); MButton/MSwitch/MRadio use 0.12 (active:opacity-[0.12])', status: 'partly-differs' },
  'dragged-state-layer-opacity': { mw: st['dragged-state-layer-opacity'], v0_192: '0.16', m3ui: "0.16 ([data-m3-state-layer='dragged'])", status: 'equal' },
  'disabled-state-layer-opacity': { mw: st['disabled-state-layer-opacity'], v0_192: null, m3ui: 'content at 38% (text-on-surface/38), containers at 10% (bg-on-surface/10) in MButton', status: 'equal-by-usage' },
  'focus-indicator-thickness': { mw: fi.thickness, m3ui: 'outline: 3px ([data-m3-focus-ring], v-focus-ring)', status: 'equal' },
  'focus-indicator-outer-offset': { mw: fi['outer-offset'], m3ui: '--m3-focus-ring-offset: 2px', status: 'equal' },
  'focus-indicator-inner-offset': { mw: fi['inner-offset'], m3ui: "v-focus-ring { inset: true } sets --m3-focus-ring-offset: -3px", status: 'equal' },
};

const out = {
  schemaVersion: 1,
  $comment: 'Generated from Material Web tokens (Apache-2.0, Google LLC) and the installed M3UI theme. Do not edit by hand; regenerate with the script described in tokens.md.',
  source: {
    repo: 'https://github.com/material-components/material-web',
    sha: SHA,
    version: '2.5.0',
    license: 'Apache-2.0',
    files: [
      SRC('tokens/versions/latest/sass/_md-ref-palette.scss'),
      SRC('tokens/versions/latest/sass/_md-ref-typeface.scss'),
      SRC('tokens/versions/latest/sass/_md-sys-color.scss'),
      SRC('tokens/versions/latest/sass/_md-sys-color__dark.scss'),
      SRC('tokens/versions/latest/sass/_md-sys-color__medium-contrast.scss'),
      SRC('tokens/versions/latest/sass/_md-sys-color__high-contrast.scss'),
      SRC('tokens/versions/latest/sass/_md-sys-color__dark__medium-contrast.scss'),
      SRC('tokens/versions/latest/sass/_md-sys-color__dark__high-contrast.scss'),
      SRC('tokens/versions/latest/sass/_md-sys-typescale.scss'),
      SRC('tokens/versions/latest/sass/_md-sys-typescale-emphasized.scss'),
      SRC('tokens/versions/latest/sass/_md-sys-shape.scss'),
      SRC('tokens/versions/latest/sass/_md-sys-elevation.scss'),
      SRC('tokens/versions/latest/sass/_md-sys-motion.scss'),
      SRC('tokens/versions/latest/sass/_md-sys-state.scss'),
      SRC('tokens/versions/latest/sass/_md-sys-state-focus-indicator.scss'),
      SRC('tokens/versions/v0_192/_md-sys-color.scss'),
      SRC('tokens/versions/v0_192/_md-sys-state.scss'),
    ],
    designSystemVersion: (fs.readFileSync(path.join(LATEST, '_index.scss'), 'utf8').match(/Version: ([\d.]+)/) ?? [])[1] ?? null,
  },
  m3ui: {
    package: '@m3ui-vue/m3ui-vue',
    version: api.version,
    files: [
      'node_modules/@m3ui-vue/m3ui-vue/dist/api.json (theme)',
      ...new Set(Object.values(m3Sources)),
      'node_modules/@m3ui-vue/m3ui-vue/src/composables/motion.ts',
    ],
    colorSchemeSources: m3Sources,
  },
  color: sorted(color),
  m3uiOnlyColors: m3OnlyColors,
  typescale,
  shape,
  elevation,
  motion,
  state,
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');

// summary for the author
const sum = (o) => Object.entries(o).reduce((a, [k, v]) => ((a[v.status] = (a[v.status] ?? 0) + 1), a), {});
console.log('color', sum(color), 'm3uiOnly', m3OnlyColors);
for (const [k, v] of Object.entries(color)) if (v.status !== 'equal') console.log('  ', k, v.status, v.differsIn.join(','), JSON.stringify(v.values.light));
console.log('typescale', sum(typescale));
for (const [k, v] of Object.entries(typescale)) if (v.status !== 'equal') console.log('  ', k, v.differences.join('; '));
console.log('shape', sum(shape));
console.log('motion dur', sum(motion.duration), 'ease', sum(motion.easing), 'spring', sum(motion.spring));
for (const [k, v] of Object.entries(motion.easing)) if (v.status !== 'equal') console.log('  ', k, v.status);
