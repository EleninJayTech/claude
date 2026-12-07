#!/usr/bin/env node
// role-agents — 업무팀 분류 체계(references/teams.<lang>.md)에서 고른 역할로 서브에이전트 정의 파일을 만든다.
// 사용: node role-agents.mjs <plan|apply|check|remove|selftest> --root <프로젝트 폴더> --answers <답 JSON 파일>
// 원칙: 외부 패키지 없음(Node 18+) · plan·check는 아무것도 쓰지 않는다 · 있는 파일은 overwrite에 이름이 있을 때만
//       백업(.bak-role-agents)을 만든 뒤 덮는다 · 기록 파일이 점검·제거의 근거다 · git 명령을 실행하지 않는다.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

class Fail extends Error { constructor(msg, code = 2) { super(msg); this.code = code; } }
const fail = (msg, code = 2) => { throw new Fail(msg, code); };

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL = path.join(HERE, '..');
const REF = path.join(SKILL, 'references');
const TEMPLATES = path.join(SKILL, 'templates');

const readText = f => fs.readFileSync(f, 'utf8').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const isDir = p => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };
const exists = p => { try { fs.statSync(p); return true; } catch { return false; } };

// ---------- 공식 허용 값 (code.claude.com/docs/en/sub-agents, 2026-11-29) ----------
const MODELS = ['haiku', 'sonnet', 'opus'];            // 이 생성기가 쓰는 별칭(순서 = 높낮이)
const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'];
const COLORS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'cyan'];
const GROUPS = ['MGT', 'PLN', 'DSN', 'DEV', 'QA', 'OPS', 'GRW', 'SUP', 'RSC', 'PSY'];
const SAVER = ['절약', 'saver'];

const FIELD_KEYS = {
  ko: { '목적': 'purpose', '주요 업무': 'work', '입력': 'inputs', '산출물': 'outputs', '협업 팀': 'collab', '담당 아님': 'not', '참고': 'notes' },
  en: { 'Purpose': 'purpose', 'Main work': 'work', 'Inputs': 'inputs', 'Outputs': 'outputs', 'Works with': 'collab', 'Not responsible for': 'not', 'Note': 'notes' },
};
const WORDS = {
  ko: {
    none: '분류 체계에 정의 없음 — 지시로 받는다', notDefault: '1절 밖의 일', notePrefix: '참고',
    record: '역할-에이전트.md',
    inner: { roles: '역할', principles: '작업 원칙', flow: '진행 순서', format: '산출물 형식', fields: '분석 분야', risk: '적용 위험 표시' },
    receives: '받는 것', produces: '내는 것',
    innerDesc: (team, id, d, w) => `${team}(${id}) 팀의 ${d} — ${w}. 진행은 호출자가 맡는다(리드 계획 → 요청자 확인 → 병렬 작업 → 검증은 결과만 → 종합). 다음 역할을 직접 부르지 않는다.`,
    desc: (d, ids, p, w, n) => `${d}(${ids}) 담당 — ${p}. 맡기는 일: ${w}.` + (n ? ` 하지 않는 일: ${n}.` : ''),
  },
  en: {
    none: 'not defined — take from the request', notDefault: 'anything outside section 1', notePrefix: 'Note',
    record: 'role-agents.md',
    inner: { roles: 'Roles', principles: 'Working principles', flow: 'Order of work', format: 'Report format', fields: 'Analysis fields', risk: 'Application risk marking' },
    receives: 'Receives', produces: 'Produces',
    innerDesc: (team, id, d, w) => `${d} of the ${team} (${id}) team — ${w}. The caller drives the order (lead plan → requester confirms → parallel work → verifier sees results only → synthesizer). Does not call the next role itself.`,
    desc: (d, ids, p, w, n) => `${d} (${ids}) — ${p}. Use for: ${w}.` + (n ? ` Not for: ${n}.` : ''),
  },
};

// ---------- 참고 문서 읽기 ----------
const stripDot = s => s.replace(/[.。]\s*$/, '').trim();

// 괄호 안의 쉼표는 나누지 않는다
function splitTop(s) {
  const out = []; let depth = 0, cur = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === '（') depth++;
    if (c === ')' || c === '）') depth = Math.max(0, depth - 1);
    if (c === ',' && depth === 0) { if (cur.trim()) out.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

export function parseTeams(lang) {
  const file = path.join(REF, `teams.${lang}.md`);
  if (!exists(file)) fail(`missing ${file}`);
  const text = readText(file);
  const start = text.search(/^## 2\./m), end = text.search(/^## 3\./m);
  if (start < 0 || end < 0) fail(`teams.${lang}.md: section 2 not found`);
  const keys = FIELD_KEYS[lang];
  const teams = new Map();
  for (const block of text.slice(start, end).split(/^### /m).slice(1)) {
    const lines = block.split('\n');
    const m = lines[0].match(/^([A-Z]+-[A-Z]+)\s+(.+)$/);
    if (!m) fail(`teams.${lang}.md: bad heading "${lines[0]}"`);
    const t = { id: m[1], name: m[2].trim(), short: m[2].replace(/\s*\(.*\)\s*$/, '').trim() };
    for (const ln of lines.slice(1)) {
      const f = ln.match(/^- ([^:]+):\s*(.*)$/);
      if (!f) continue;
      const k = keys[f[1].trim()];
      if (!k) fail(`teams.${lang}.md ${t.id}: unknown field "${f[1]}"`);
      t[k] = f[2].trim();
    }
    if (!t.purpose || !t.work) fail(`teams.${lang}.md ${t.id}: purpose and main work are required`);
    t.workItems = splitTop(stripDot(t.work));
    teams.set(t.id, t);
  }
  return teams;
}

// §7 팀 내부 역할: ### ID 아래 #### 역할(표)·작업 원칙·진행 순서·산출물 형식
export function parseInner(lang) {
  const text = readText(path.join(REF, `teams.${lang}.md`));
  const out = new Map();
  const start = text.search(/^## 7\./m);
  if (start < 0) return out;
  const H = WORDS[lang].inner;
  for (const block of text.slice(start).split(/^### /m).slice(1)) {
    const id = block.match(/^([A-Z]+-[A-Z]+)\s/)?.[1] ?? fail(`teams.${lang}.md §7: bad heading "${block.split('\n')[0]}"`);
    const subs = {};
    for (const part of block.split(/^#### /m).slice(1)) {
      const nl = part.indexOf('\n');
      subs[part.slice(0, nl).trim()] = part.slice(nl + 1).trim();
    }
    const need = k => subs[H[k]] ?? fail(`teams.${lang}.md §7 ${id}: missing "#### ${H[k]}"`);
    const roles = new Map();
    for (const ln of need('roles').split('\n')) {
      if (!ln.startsWith('|')) continue;
      const c = ln.slice(1, -1).split('|').map(x => x.trim());
      if (c.length !== 5 || !/^[a-z]+$/.test(c[0])) continue;
      roles.set(c[0], { key: c[0], role: c[1], work: c[2], receives: c[3], produces: c[4] });
    }
    // 필수 넷 + 있으면 쓰는 절(분석 분야·적용 위험 표시) — 템플릿이 쓰는데 없으면 치환 잔여로 selftest가 잡는다
    const t = { id, roles, principles: need('principles'), flow: need('flow'), format: need('format') };
    for (const k of ['fields', 'risk']) if (subs[H[k]]) t[k] = subs[H[k]];
    out.set(id, t);
  }
  return out;
}

function tableRows(text, heading) {
  const i = text.indexOf(heading);
  if (i < 0) fail(`roles.md: "${heading}" not found`);
  const rows = [];
  let seenHead = false;
  for (const ln of text.slice(i + heading.length).split('\n')) {
    if (/^## /.test(ln)) break;
    if (!ln.startsWith('|')) { if (seenHead && rows.length) break; continue; }
    const cells = ln.slice(1, -1).split('|').map(c => c.trim());
    if (!seenHead) { seenHead = true; continue; }
    if (cells.every(c => /^-+$/.test(c))) continue;
    rows.push(cells);
  }
  return rows;
}

export function parseRoles() {
  const text = readText(path.join(REF, 'roles.md'));
  const roles = new Map();
  for (const [id, kind, model, effort, color, code, preload] of tableRows(text, '## 역할 기본값')) {
    roles.set(id, { id, kind, model, effort, color, code: code === 'yes',
      preload: preload === '—' ? [] : preload.split(',').map(s => s.trim()).filter(Boolean) });
  }
  const merges = tableRows(text, '## 규모별 합본').map(([name, ids, ko, en]) =>
    ({ name, ids: ids.split(',').map(s => s.trim()), display: { ko, en } }));
  const overlaps = tableRows(text, '## 02 로스터 겹침').map(([agent, ids, note]) =>
    ({ agent, ids: ids.split(',').map(s => s.trim()), note }));
  const inner = new Map(tableRows(text, '## 팀 내부 역할').map(([name, id, key, ko, en, model, effort, tools, saver]) =>
    [name, { name, id, key, display: { ko, en }, model, effort, tools: tools.split(',').map(x => x.trim()).filter(Boolean), keep: saver === '유지' }]));
  const innerMerges = tableRows(text, '## 팀 내부 합본').map(([name, id, keys, ko, en]) =>
    ({ name, id, keys: keys.split(',').map(x => x.trim()), display: { ko, en } }));
  return { roles, merges, overlaps, inner, innerMerges };
}

// 문장 안의 팀 참조(전체 ID 또는 대분류만)
function refsOf(s) {
  const out = [];
  for (const m of s.matchAll(/\b(MGT|PLN|DSN|DEV|QA|OPS|GRW|SUP|RSC|PSY)(-[A-Z]+)?\b/g)) out.push(m[0]);
  return out;
}
const groupOf = id => id.split('-')[0];

// ---------- 답 검증 ----------
export function normalize(raw, root) {
  const a = typeof raw === 'object' && raw ? raw : fail('answers must be a JSON object');
  const lang = a.lang ?? 'ko';
  if (!['ko', 'en'].includes(lang)) fail('lang must be ko or en');
  const scope = a.scope ?? 'project';
  if (!['project', 'user'].includes(scope)) fail('scope must be project or user');
  const home = a.home ? path.resolve(a.home) : os.homedir();
  if (scope === 'user' && !isDir(home)) fail('home folder not found');
  const size = a.size ?? 'mid';
  if (!['small', 'mid', 'large'].includes(size)) fail('size must be small, mid or large');
  const list = (k, re) => {
    const v = a[k] ?? [];
    if (!Array.isArray(v)) fail(`${k} must be an array`);
    for (const s of v) if (typeof s !== 'string' || !re.test(s)) fail(`${k}: bad value "${s}"`);
    return [...new Set(v)];
  };
  return {
    root, lang, scope, home, size,
    ids: list('ids', /^[A-Z]+-[A-Z]+$/),
    merge: a.merge !== false,
    profile: typeof a.profile === 'string' ? a.profile : '',
    preload: list('preload', /^[a-z0-9][a-z0-9-]*$/),
    overwrite: list('overwrite', /^[a-z][a-z0-9-]*$/),
    skip: list('skip', /^[a-z][a-z0-9-]*$/),
    remove: list('remove', /^[a-z][a-z0-9-]*$/),
  };
}

function readAnswers(file, root) {
  if (!file) fail('--answers <json file> is required');
  let raw;
  try { raw = JSON.parse(readText(path.resolve(file))); } catch (e) { fail(`cannot read answers: ${e.message}`); }
  return normalize(raw, root);
}

function guard(root) {
  if (!root) fail('--root <folder> is required');
  if (!isDir(root)) fail(`not a folder: ${root}`);
}

// ---------- 경로 ----------
const agentsDir = A => A.scope === 'project' ? path.join(A.root, '.claude', 'agents') : path.join(A.home, '.claude', 'agents');
const otherAgentsDir = A => A.scope === 'project' ? path.join(A.home, '.claude', 'agents') : path.join(A.root, '.claude', 'agents');
const recordFile = A => A.scope === 'project' ? path.join(A.root, 'docs', WORDS[A.lang].record) : path.join(A.home, '.claude', 'role-agents', 'record.md');
const relFile = (A, name) => A.scope === 'project' ? `.claude/agents/${name}.md` : `~/.claude/agents/${name}.md`;
const absFile = (A, rel) => rel.startsWith('~/') ? path.join(A.home, rel.slice(2)) : path.join(A.root, rel);

// 폴더 안 에이전트 이름 → 파일 (하위 폴더 포함, 식별은 name: 필드)
function agentNames(dir) {
  const out = new Map();
  if (!isDir(dir)) return out;
  const walk = d => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.md')) {
        const m = readText(p).match(/^---\n[\s\S]*?^name:\s*["']?([^"'\n]+?)["']?\s*$/m);
        if (m) out.set(m[1].trim(), p);
      }
    }
  };
  walk(dir);
  return out;
}

// ---------- 생성 ----------
const rank = (arr, v) => arr.indexOf(v);
const maxOf = (arr, vals) => vals.reduce((a, b) => rank(arr, b) > rank(arr, a) ? b : a);

// 고른 ID를 에이전트 단위로 묶는다(소규모면 합본)
export function units(A, teams, R) {
  const ids = A.ids.filter(id => teams.has(id));
  const unknown = A.ids.filter(id => !teams.has(id));
  if (unknown.length) fail(`unknown team ids: ${unknown.join(', ')}`);
  if (!ids.length) fail('no team ids selected');
  const used = new Set(), out = [];
  if (A.size === 'small' && A.merge) {
    for (const mg of R.merges) {
      const hit = mg.ids.filter(id => ids.includes(id));
      if (hit.length >= 2) { out.push({ name: mg.name, ids: hit, display: mg.display[A.lang] }); hit.forEach(id => used.add(id)); }
    }
  }
  for (const id of ids) {
    if (used.has(id)) continue;
    const roles = [...R.inner.values()].filter(r => r.id === id);
    if (roles.length) out.push(...innerUnits(A, id, roles, R));
    else out.push({ name: id.toLowerCase(), ids: [id], display: teams.get(id).short });
  }
  return out;
}

// 팀 내부 역할로 펼친다(소규모면 「팀 내부 합본」만 합친다 — 검증 역할은 그 표에 없다)
function innerUnits(A, id, roles, R) {
  const out = [], taken = new Set();
  if (A.size === 'small' && A.merge) {
    for (const mg of R.innerMerges.filter(m => m.id === id)) {
      out.push({ name: mg.name, ids: [id], keys: mg.keys, display: mg.display[A.lang] });
      mg.keys.forEach(k => taken.add(k));
    }
  }
  for (const r of roles) if (!taken.has(r.key)) out.push({ name: r.name, ids: [id], keys: [r.key], display: r.display[A.lang] });
  return out;
}

// 기록 행 → 생성 단위(점검용)
function unitOfRecord(r, A, teams, R) {
  const inner = R.inner.get(r.name);
  if (inner) return { name: r.name, ids: r.ids, keys: [inner.key], display: inner.display[A.lang] };
  const im = R.innerMerges.find(m => m.name === r.name);
  if (im) return { name: r.name, ids: r.ids, keys: im.keys, display: im.display[A.lang] };
  return { name: r.name, ids: r.ids, display: r.ids.length > 1 ? (R.merges.find(m => m.name === r.name)?.display[A.lang] ?? r.name) : teams.get(r.ids[0])?.short ?? r.name };
}

// 참조가 전부 합본 안을 가리키면 true
function internalOnly(text, members) {
  const refs = refsOf(text);
  if (!refs.length) return false;
  return refs.every(r => r.includes('-') ? members.includes(r) : allOfGroupIn(r, members));
}
let ALL_IDS = [];
const allOfGroupIn = (g, members) => ALL_IDS.filter(id => groupOf(id) === g).every(id => members.includes(id));

function fillTemplate(tpl, vars, code) {
  let s = tpl.replace(/\{\{#code\}\}([\s\S]*?)\{\{\/code\}\}/g, (_, b) => code ? b : '')
             .replace(/\{\{\^code\}\}([\s\S]*?)\{\{\/code\}\}/g, (_, b) => code ? '' : b);
  s = s.replace(/\{\{(\w+)\}\}/g, (m, k) => k in vars ? vars[k] : m);
  return s.replace(/\n{3,}/g, '\n\n');
}

export function build(A, unit, teams, R) {
  if (unit.keys) return buildInner(A, unit, teams, R);
  const W = WORDS[A.lang];
  const members = unit.ids.map(id => teams.get(id));
  const roles = unit.ids.map(id => R.roles.get(id) ?? fail(`roles.md has no row for ${id}`));
  const merged = members.length > 1;
  let model = maxOf(MODELS, roles.map(r => r.model));
  const effort = maxOf(EFFORTS, roles.map(r => r.effort));
  if (SAVER.includes(A.profile) && model === 'opus') model = 'sonnet';
  const code = roles.some(r => r.code);
  const color = roles[0].color;
  const skills = [...new Set(roles.flatMap(r => r.preload))].filter(s => A.preload.includes(s));
  const ids = unit.ids.join('·');
  const purpose = members.map(t => stripDot(t.purpose)).join(' / ');

  const workList = merged
    ? members.map(t => `- **${t.id}**: ${t.workItems.join(', ')}`).join('\n')
    : members[0].workItems.map(w => `- ${w}`).join('\n');
  const field = k => merged
    ? (members.some(t => t[k]) ? members.filter(t => t[k]).map(t => `${t.id}: ${stripDot(t[k])}`).join(' / ') : W.none)
    : (members[0][k] ? stripDot(members[0][k]) : W.none);
  const notes = members.filter(t => t.notes).map(t => `- ${W.notePrefix}${merged ? ` (${t.id})` : ''}: ${t.notes}`).join('\n');
  const nots = members.flatMap(t => t.not ? [stripDot(t.not)] : []).filter(n => !(merged && internalOnly(n, unit.ids)));
  let collab;
  if (merged) {
    const seen = new Set(), toks = [];
    for (const t of members) for (const tok of splitTop(stripDot(t.collab ?? ''))) {
      if (internalOnly(tok, unit.ids) || seen.has(tok)) continue;
      seen.add(tok); toks.push(tok);
    }
    collab = toks.length ? toks.join(', ') : W.none;
  } else collab = members[0].collab ? stripDot(members[0].collab) : W.none;

  const tpl = readText(path.join(TEMPLATES, A.lang, 'agent.md'));
  const body = fillTemplate(tpl, {
    display: unit.display, ids, purpose, name: unit.name, work_list: workList,
    inputs: field('inputs'), outputs: field('outputs'), notes,
    not_list: nots.length ? nots.map(n => `- ${n}`).join('\n') : `- ${W.notDefault}`, collab,
  }, code);

  const workShort = members.flatMap(t => t.workItems).join(', ');
  const description = W.desc(unit.display, ids, purpose, workShort, nots.join('; '));
  const fm = ['---', `name: ${unit.name}`, `description: ${JSON.stringify(description)}`, 'disallowedTools: Agent, NotebookEdit'];
  if (skills.length) { fm.push('skills:'); for (const s of skills) fm.push(`  - ${s}`); }
  fm.push(`model: ${model}`, `effort: ${effort}`, `color: ${color}`, '---', '');
  return { name: unit.name, ids: unit.ids, model, effort, color, skills, description, body, content: fm.join('\n') + body };
}

// 팀 내부 역할 에이전트 — templates/<언어>/team-<id>.md의 공통 부분 + 맡은 역할 블록
function buildInner(A, unit, teams, R) {
  const W = WORDS[A.lang];
  const id = unit.ids[0], team = teams.get(id);
  const T = parseInner(A.lang).get(id) ?? fail(`teams.${A.lang}.md §7 has no ${id}`);
  const specs = unit.keys.map(k => [...R.inner.values()].find(r => r.id === id && r.key === k) ?? fail(`roles.md has no internal role ${id}/${k}`));
  const defs = unit.keys.map(k => T.roles.get(k) ?? fail(`teams.${A.lang}.md §7 ${id}: no role "${k}"`));
  let model = maxOf(MODELS, specs.map(x => x.model));
  const effort = maxOf(EFFORTS, specs.map(x => x.effort));
  if (SAVER.includes(A.profile) && model === 'opus' && !specs.some(x => x.keep)) model = 'sonnet';
  const tools = [...new Set(specs.flatMap(x => x.tools))];
  const color = (R.roles.get(id) ?? fail(`roles.md has no row for ${id}`)).color;

  const tplFile = path.join(TEMPLATES, A.lang, `team-${id.toLowerCase()}.md`);
  if (!exists(tplFile)) fail(`missing template ${tplFile}`);
  const tpl = readText(tplFile).replace(/^<!--.*-->\n/, '');
  const [common, ...rest] = tpl.split(/^<!-- role: ([a-z]+) -->\n/m);
  const blocks = new Map();
  for (let i = 0; i < rest.length; i += 2) blocks.set(rest[i], rest[i + 1].trim());
  const vars = {
    team: team.short, ids: id, display: unit.display, purpose: stripDot(team.purpose), team_name: id.toLowerCase(),
    role_work: defs.map(d => `- **${d.role}**: ${stripDot(d.work)}\n  - ${W.receives}: ${d.receives}\n  - ${W.produces}: ${d.produces}`).join('\n'),
    principles: T.principles, flow: T.flow, fields: T.fields ?? '', risk: T.risk ?? '',
    report_format: T.format.split('\n').map(l => '  ' + l).join('\n'),
    not_list: team.not ? splitTop(stripDot(team.not)).map(n => `- ${n}`).join('\n') : `- ${W.notDefault}`,
    collab: team.collab ? stripDot(team.collab) : W.none,
  };
  vars.role_rules = fillTemplate(unit.keys.map(k => blocks.get(k) ?? fail(`team-${id.toLowerCase()}.md: no block for ${k}`)).join('\n\n'), vars, false);
  const body = fillTemplate(common, vars, false);
  const description = W.innerDesc(team.short, id, unit.display, defs.map(d => stripDot(d.work)).join(' / '));
  const fm = ['---', `name: ${unit.name}`, `description: ${JSON.stringify(description)}`, `tools: ${tools.join(', ')}`,
    `model: ${model}`, `effort: ${effort}`, `color: ${color}`, '---', ''];
  return { name: unit.name, ids: unit.ids, model, effort, color, skills: [], description, body, content: fm.join('\n') + body };
}

// ---------- 기록 ----------
function readRecord(A) {
  const f = recordFile(A);
  if (!exists(f)) return null;
  const rows = [];
  for (const ln of readText(f).split('\n')) {
    if (!ln.startsWith('|')) continue;
    const c = ln.slice(1, -1).split('|').map(s => s.trim());
    if (c.length !== 7 || /^-+$/.test(c[0]) || c[3] === 'model') continue;
    rows.push({ name: c[0], ids: c[1].split(',').map(s => s.trim()), file: c[2].replace(/`/g, ''), model: c[3], effort: c[4], backup: c[5] === '—' ? '' : c[5].replace(/`/g, ''), date: c[6] });
  }
  return { file: f, rows };
}

function writeRecord(A, rows) {
  const f = recordFile(A);
  const head = readText(path.join(TEMPLATES, A.lang, 'record.md')).replace(/\n+$/, '\n');
  const lines = rows.map(r => `| ${r.name} | ${r.ids.join(', ')} | \`${r.file}\` | ${r.model} | ${r.effort} | ${r.backup ? `\`${r.backup}\`` : '—'} | ${r.date} |`);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, head + (lines.length ? lines.join('\n') + '\n' : ''));
}

// ---------- 명령 ----------
function load(A) {
  const teams = parseTeams(A.lang);
  const R = parseRoles();
  ALL_IDS = [...teams.keys()];
  return { teams, R };
}

export function plan(A) {
  const { teams, R } = load(A);
  const here = agentNames(agentsDir(A)), there = agentNames(otherAgentsDir(A));
  const warnings = [];
  const agents = units(A, teams, R).map(u => {
    const g = build(A, u, teams, R);
    const rel = relFile(A, g.name), abs = absFile(A, rel);
    let status;
    if (A.skip.includes(g.name)) status = 'skip';
    else if (!exists(abs)) status = 'new';
    else if (readText(abs) === g.content) status = 'exists-same';
    else status = A.overwrite.includes(g.name) ? 'overwrite' : 'exists-diff';
    const sameName = here.get(g.name);
    if (sameName && path.resolve(sameName) !== path.resolve(abs)) warnings.push({ type: 'same-name-other-file', name: g.name, file: sameName });
    if (there.has(g.name)) warnings.push({ type: 'same-name-other-scope', name: g.name, file: there.get(g.name) });
    const a = { name: g.name, ids: g.ids, model: g.model, effort: g.effort, color: g.color, skills: g.skills, file: rel, status };
    if (status === 'exists-diff' || status === 'overwrite') a.content = g.content;
    return a;
  });
  const roster = new Set([...here.keys(), ...there.keys()]);
  for (const o of R.overlaps) {
    if (!roster.has(o.agent)) continue;
    const hit = agents.filter(a => a.ids.some(id => o.ids.includes(id))).map(a => a.name);
    if (hit.length) warnings.push({ type: 'roster-overlap', agent: o.agent, with: hit, note: o.note });
  }
  return { agents, record: recordFile(A), warnings };
}

export function apply(A) {
  const p = plan(A);
  const { teams, R } = load(A);
  const built = new Map(units(A, teams, R).map(u => [u.name, build(A, u, teams, R)]));
  const rec = readRecord(A);
  const rows = rec ? rec.rows : [];
  const done = [];
  fs.mkdirSync(agentsDir(A), { recursive: true });
  for (const a of p.agents) {
    const g = built.get(a.name), abs = absFile(A, a.file);
    let backup = '';
    if (a.status === 'new') fs.writeFileSync(abs, g.content, { flag: 'wx' });
    else if (a.status === 'overwrite') {
      backup = a.file + '.bak-role-agents';
      fs.copyFileSync(abs, absFile(A, backup), fs.constants.COPYFILE_EXCL);
      fs.writeFileSync(abs, g.content);
    } else if (a.status !== 'exists-same') { done.push({ name: a.name, status: a.status }); continue; }
    const old = rows.findIndex(r => r.name === a.name);
    const row = { name: a.name, ids: a.ids, file: a.file, model: a.model, effort: a.effort,
      backup: backup || (old >= 0 ? rows[old].backup : ''), date: old >= 0 && a.status === 'exists-same' ? rows[old].date : today() };
    if (old >= 0) rows[old] = row; else rows.push(row);
    done.push({ name: a.name, status: a.status === 'exists-same' ? 'unchanged' : a.status === 'new' ? 'created' : 'overwritten', file: a.file, backup });
  }
  if (done.some(d => ['created', 'overwritten', 'unchanged'].includes(d.status))) writeRecord(A, rows);
  return { done, record: recordFile(A), warnings: p.warnings };
}

export function check(A) {
  const rec = readRecord(A);
  if (!rec) return { record: recordFile(A), status: 'no-record', agents: [] };
  const { teams, R } = load(A);
  const agents = rec.rows.map(r => {
    const abs = absFile(A, r.file);
    if (!exists(abs)) return { name: r.name, status: 'missing', file: r.file };
    const text = readText(abs);
    const unit = unitOfRecord(r, A, teams, R);
    const g = build({ ...A, profile: '', preload: [] }, unit, teams, R);
    const fmEnd = text.indexOf('\n---\n', 4);
    const body = fmEnd > 0 ? text.slice(fmEnd + 5) : '';
    const fm = fmEnd > 0 ? text.slice(0, fmEnd) : '';
    const fmOk = new RegExp(`^name: ${r.name}$`, 'm').test(fm) && new RegExp(`^model: ${r.model}$`, 'm').test(fm) && new RegExp(`^effort: ${r.effort}$`, 'm').test(fm);
    return { name: r.name, status: fmOk && body === g.body ? 'match' : 'edited', file: r.file };
  });
  return { record: rec.file, status: 'ok', agents };
}

export function remove(A) {
  const rec = readRecord(A);
  if (!rec) fail('no record — nothing to remove');
  const unknown = A.remove.filter(n => !rec.rows.some(r => r.name === n));
  if (unknown.length) fail(`not in record: ${unknown.join(', ')}`);
  const done = [];
  for (const n of A.remove) {
    const r = rec.rows.find(x => x.name === n);
    const abs = absFile(A, r.file);
    if (exists(abs)) fs.rmSync(abs);
    let restored = false;
    if (r.backup && exists(absFile(A, r.backup))) { fs.renameSync(absFile(A, r.backup), abs); restored = true; }
    done.push({ name: n, removed: r.file, restored });
  }
  writeRecord(A, rec.rows.filter(r => !A.remove.includes(r.name)));
  return { done, record: rec.file };
}

// ---------- selftest: 임시 폴더에 만들고 지운다 ----------
export async function selftest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'role-agents-'));
  let n = 0;
  const ok = (cond, label) => { if (!cond) throw new Fail('selftest FAIL: ' + label, 1); n++; };
  const throws = (fn, label) => { let t = false; try { fn(); } catch (e) { t = e instanceof Fail; } ok(t, label); };
  const keysOf = s => new Set([...s.matchAll(/\{\{[#^/]?(\w+)\}\}/g)].map(m => m[1]));
  try {
    // ⓐ ko·en 파서: 27개, 같은 ID 순서, 같은 필드 유무
    const ko = parseTeams('ko'), en = parseTeams('en');
    ok(ko.size > 0 && ko.size === en.size, 'ko/en same team count');
    ok([...ko.keys()].join() === [...en.keys()].join(), 'ko/en same ids in same order');
    const pattern = t => ['inputs', 'outputs', 'collab', 'not', 'notes'].map(k => t[k] ? 1 : 0).join('');
    for (const id of ko.keys()) ok(pattern(ko.get(id)) === pattern(en.get(id)), `ko/en same fields: ${id}`);
    ok(new Set([...ko.keys()].map(groupOf)).size === GROUPS.length, 'all groups present');
    // ⓑ roles.md가 27개를 덮고 값이 허용 집합 안
    const R = parseRoles();
    ok([...ko.keys()].every(id => R.roles.has(id)) && R.roles.size === ko.size, 'roles.md covers every id');
    for (const r of R.roles.values()) {
      ok(MODELS.includes(r.model) && EFFORTS.includes(r.effort) && COLORS.includes(r.color), `allowed values: ${r.id}`);
    }
    ok(R.merges.length === 4 && R.merges.every(m => m.ids.every(id => ko.has(id))), 'merges reference real ids');
    ok(R.overlaps.every(o => o.ids.every(id => ko.has(id))), 'overlaps reference real ids');
    // ⓘ ko·en 템플릿 치환 키 집합이 같다
    const tk = keysOf(readText(path.join(TEMPLATES, 'ko', 'agent.md'))), te = keysOf(readText(path.join(TEMPLATES, 'en', 'agent.md')));
    ok([...tk].sort().join() === [...te].sort().join(), 'ko/en template keys match');
    for (const f of fs.readdirSync(path.join(TEMPLATES, 'ko')).filter(x => x.startsWith('team-'))) {
      const a = keysOf(readText(path.join(TEMPLATES, 'ko', f))), b = keysOf(readText(path.join(TEMPLATES, 'en', f)));
      ok([...a].sort().join() === [...b].sort().join(), `ko/en team template keys match: ${f}`);
    }
    // ⓙ 팀 내부 역할: ko·en §7 짝, roles.md 표와 일치, 합본에 검증 없음
    const ik = parseInner('ko'), ie = parseInner('en');
    ok([...ik.keys()].join() === [...ie.keys()].join(), 'ko/en §7 same teams');
    for (const [id, t] of ik) ok([...t.roles.keys()].join() === [...ie.get(id).roles.keys()].join(), `ko/en §7 same roles: ${id}`);
    for (const r of R.inner.values()) {
      ok(ko.has(r.id) && ik.get(r.id)?.roles.has(r.key), `internal role defined in §7: ${r.name}`);
      ok(MODELS.includes(r.model) && EFFORTS.includes(r.effort) && !r.tools.includes('Agent'), `internal role values: ${r.name}`);
    }
    for (const [id, t] of ik) {
      for (const k of t.roles.keys()) ok([...R.inner.values()].some(r => r.id === id && r.key === k), `roles.md row for §7 role: ${id}/${k}`);
      ok(exists(path.join(TEMPLATES, 'ko', `team-${id.toLowerCase()}.md`)) && exists(path.join(TEMPLATES, 'en', `team-${id.toLowerCase()}.md`)), `team template exists: ${id}`);
      ok(R.inner.get(`${id.toLowerCase()}-verifier`)?.keep === true, `verifier kept on saver: ${id}`);
    }
    ok(R.innerMerges.every(m => m.keys.every(k => R.inner.has(`${m.id.toLowerCase()}-${k}`)) && !m.keys.includes('verifier')), 'internal merges are real and never include verifier');

    const proj = path.join(tmp, 'proj'); fs.mkdirSync(proj);
    const home = path.join(tmp, 'home'); fs.mkdirSync(home);
    const A = (o = {}) => normalize({ lang: 'ko', scope: 'project', home, size: 'mid', ...o }, proj);
    throws(() => normalize({ lang: 'jp' }, proj), 'bad lang rejected');
    throws(() => plan(A({ ids: ['XXX-YYY'] })), 'unknown id rejected');
    throws(() => normalize({ ids: ['pln-ops'] }, proj), 'lowercase id rejected');

    // ⓓ·ⓔ·ⓗ 27개 전부 ko·en 생성 — 치환 잔여 없음, name, 강조 없음
    for (const lang of ['ko', 'en']) {
      const T = lang === 'ko' ? ko : en;
      ALL_IDS = [...T.keys()];
      for (const id of T.keys()) {
        const g = build(A({ lang, ids: [id], preload: ['browser-check', 'kr-ui-guide'] }), { name: id.toLowerCase(), ids: [id], display: T.get(id).short }, T, R);
        ok(!g.content.includes('{{'), `no leftover placeholder: ${lang} ${id}`);
        ok(g.content.startsWith(`---\nname: ${id.toLowerCase()}\n`), `name first: ${lang} ${id}`);
        ok(!/반드시|IMPORTANT|MUST/.test(g.description), `no emphasis: ${lang} ${id}`);
        ok(R.roles.get(id).code === g.body.includes(lang === 'ko' ? '코드는 1절의' : 'Change code only'), `code block switch: ${lang} ${id}`);
      }
    }
    ALL_IDS = [...ko.keys()];

    // ⓒ 소규모 합본
    const small = plan(A({ size: 'small', ids: ['PLN-STR', 'PLN-OPS', 'DEV-FE', 'QA-FUNC'] }));
    ok(small.agents.map(a => a.name).join() === 'pln,dev-fe,qa-func', 'small merges only groups with 2+');
    const pln = small.agents[0];
    ok(pln.model === 'opus' && pln.effort === 'high', 'merge takes highest model/effort');
    const g = build(A({ size: 'small' }), { name: 'pln', ids: ['PLN-STR', 'PLN-OPS'], display: '기획' }, ko, R);
    ok(!/PLN-OPS 담당/.test(g.body) && !/PLN-STR 담당/.test(g.body), 'merge drops internal not-responsible items');
    ok(g.body.includes('**PLN-STR**') && g.body.includes('**PLN-OPS**'), 'merge lists member work');
    ok(plan(A({ size: 'small', merge: false, ids: ['PLN-STR', 'PLN-OPS'] })).agents.length === 2, 'merge:false keeps separate');
    ok(plan(A({ profile: '절약', ids: ['PLN-STR'] })).agents[0].model === 'sonnet', 'saver profile lowers opus');
    ok(plan(A({ profile: '절약', ids: ['PLN-STR'] })).agents[0].effort === 'high', 'saver profile keeps effort');

    // ⓚ RSC-DEC — 역할별 펼침, 소규모 합본, 검증은 합치지 않음, 도구, 절약 예외
    const names = (id, o) => plan(A({ ids: [id], ...o })).agents.map(a => a.name).join();
    ok(names('RSC-DEC', {}) === 'rsc-dec-lead,rsc-dec-researcher,rsc-dec-verifier,rsc-dec-synthesizer', 'rsc mid expands to 4 roles');
    ok(names('RSC-DEC', { size: 'small' }) === 'rsc-dec,rsc-dec-researcher,rsc-dec-verifier', 'rsc small merges lead+synthesizer only');
    ok(names('PSY-INS', {}) === 'psy-ins-lead,psy-ins-analyst,psy-ins-verifier,psy-ins-synthesizer', 'psy mid expands to 4 roles');
    ok(names('PSY-INS', { size: 'small' }) === 'psy-ins,psy-ins-analyst,psy-ins-verifier', 'psy small merges lead+synthesizer only');
    ok(names('RSC-DEC', { size: 'small', merge: false }).split(',').length === 4, 'merge:false keeps 4');
    ok(plan(A({ ids: ['RSC-DEC', 'PSY-INS'] })).agents.filter(a => a.name.endsWith('-verifier')).length === 2, 'two teams keep one verifier each');
    for (const id of ['RSC-DEC', 'PSY-INS']) {
      const sv = plan(A({ ids: [id], profile: '절약' })).agents, p = id.toLowerCase();
      ok(sv.find(a => a.name === `${p}-verifier`).model === 'opus' && sv.find(a => a.name === `${p}-lead`).model === 'sonnet', `saver keeps verifier, lowers lead: ${id}`);
    }
    for (const lang of ['ko', 'en']) {
      const T = lang === 'ko' ? ko : en;
      const psy = units(A({ lang, ids: ['PSY-INS'] }), T, R).map(u => build(A({ lang }), u, T, R));
      const mark = lang === 'ko' ? '비추천' : 'not recommended';
      ok(psy.every(g => g.body.includes(mark)), `psy risk marking in every role: ${lang}`);
      for (const u of ['RSC-DEC', 'PSY-INS'].flatMap(id => units(A({ lang, ids: [id] }), T, R).concat(units(A({ lang, ids: [id], size: 'small' }), T, R)))) {
        const g = build(A({ lang }), u, T, R);
        ok(!g.content.includes('{{') && !g.content.includes('<!--'), `no leftover placeholder: ${lang} ${u.name}`);
        ok(/^tools: /m.test(g.content) && !/^tools: .*\bAgent\b/m.test(g.content), `tools allowlist without Agent: ${lang} ${u.name}`);
        ok(!/반드시|IMPORTANT|MUST/.test(g.description), `no emphasis: ${lang} ${u.name}`);
        if (lang === 'en') ok(!/[가-힣]/.test(g.content), `en output has no Korean: ${u.name}`);
      }
      const syn = build(A({ lang }), units(A({ lang, ids: ['RSC-DEC'] }), T, R).find(u => u.name === 'rsc-dec-synthesizer'), T, R);
      ok(!/Web(Search|Fetch)/.test(syn.content.match(/^tools: .*$/m)[0]), `synthesizer has no web tools: ${lang}`);
      ok(syn.body.includes(lang === 'ko' ? '결론 요약' : 'Summary'), `synthesizer carries report format: ${lang}`);
    }
    const rs = apply(A({ ids: ['RSC-DEC'], size: 'small' }));
    ok(rs.done.filter(d => d.status === 'created').length === 3, 'rsc small apply creates 3');
    ok(check(A()).agents.every(a => a.status === 'match'), 'rsc check matches (merged unit rebuilt)');
    remove(A({ remove: ['rsc-dec', 'rsc-dec-researcher', 'rsc-dec-verifier'] }));
    ok(fs.readdirSync(path.join(proj, '.claude', 'agents')).length === 0, 'rsc remove clears files');
    fs.rmSync(path.join(proj, '.claude'), { recursive: true }); fs.rmSync(path.join(proj, 'docs'), { recursive: true });

    // plan은 아무것도 쓰지 않는다
    plan(A({ ids: ['PLN-OPS'] }));
    ok(fs.readdirSync(proj).length === 0, 'plan writes nothing');

    // apply → ⓕ 두 번째는 unchanged
    const r1 = apply(A({ ids: ['PLN-OPS', 'QA-FUNC'] }));
    ok(r1.done.filter(d => d.status === 'created').length === 2, 'apply creates 2');
    ok(exists(path.join(proj, '.claude', 'agents', 'pln-ops.md')) && exists(path.join(proj, 'docs', '역할-에이전트.md')), 'files and record exist');
    const r2 = apply(A({ ids: ['PLN-OPS', 'QA-FUNC'] }));
    ok(r2.done.every(d => d.status === 'unchanged'), 'second apply writes nothing');
    ok(check(A()).agents.every(a => a.status === 'match'), 'check matches after apply');

    // ⓖ 덮어쓰기 백업 → 제거 복원
    const f = path.join(proj, '.claude', 'agents', 'pln-ops.md');
    fs.writeFileSync(f, '---\nname: pln-ops\ndescription: mine\n---\nmine\n');
    ok(check(A()).agents.find(a => a.name === 'pln-ops').status === 'edited', 'check sees edit');
    ok(plan(A({ ids: ['PLN-OPS'] })).agents[0].status === 'exists-diff', 'diff detected');
    ok(apply(A({ ids: ['PLN-OPS'] })).done[0].status === 'exists-diff', 'no overwrite without consent');
    ok(readText(f).includes('mine'), 'file kept without consent');
    const r3 = apply(A({ ids: ['PLN-OPS'], overwrite: ['pln-ops'] }));
    ok(r3.done[0].status === 'overwritten' && exists(f + '.bak-role-agents'), 'overwrite makes backup');
    remove(A({ remove: ['pln-ops'] }));
    ok(readText(f).includes('mine') && !exists(f + '.bak-role-agents'), 'remove restores backup');
    remove(A({ remove: ['qa-func'] }));
    ok(!exists(path.join(proj, '.claude', 'agents', 'qa-func.md')), 'remove deletes file');
    ok(readRecord(A()).rows.length === 0, 'record rows cleared');
    throws(() => remove(A({ remove: ['nope'] })), 'remove rejects unknown');

    // 다른 스코프 같은 이름 경고 · 02 로스터 겹침 경고
    fs.mkdirSync(path.join(home, '.claude', 'agents'), { recursive: true });
    fs.writeFileSync(path.join(home, '.claude', 'agents', 'pln-str.md'), '---\nname: pln-str\ndescription: x\n---\n');
    fs.writeFileSync(path.join(home, '.claude', 'agents', 'spec-writer.md'), '---\nname: spec-writer\ndescription: x\n---\n');
    const w = plan(A({ ids: ['PLN-STR'] })).warnings;
    ok(w.some(x => x.type === 'same-name-other-scope' && x.name === 'pln-str'), 'other-scope warning');
    ok(w.some(x => x.type === 'roster-overlap' && x.agent === 'spec-writer'), 'roster overlap warning');

    // en·사용자 스코프
    const ru = apply(normalize({ lang: 'en', scope: 'user', home, ids: ['DEV-BE'] }, proj));
    ok(ru.done[0].status === 'created' && exists(path.join(home, '.claude', 'agents', 'dev-be.md')), 'user scope writes to home');
    ok(exists(path.join(home, '.claude', 'role-agents', 'record.md')), 'user scope record');
    ok(!/[가-힣]/.test(readText(path.join(home, '.claude', 'agents', 'dev-be.md'))), 'en output has no Korean');
    return `selftest OK (${n} checks)`;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

// ---------- CLI ----------
function parseArgs(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { o._.push(a); continue; }
    const k = a.slice(2);
    if (i + 1 >= argv.length) fail(`missing value for --${k}`);
    o[k] = argv[++i];
  }
  return o;
}

async function main() {
  const o = parseArgs(process.argv.slice(3));
  const cmd = process.argv[2];
  if (cmd === 'selftest') return selftest();
  const cmds = { plan, apply, check, remove };
  if (cmds[cmd]) {
    const root = o.root ? path.resolve(o.root) : undefined;
    guard(root);
    const A = readAnswers(o.answers, root);
    return JSON.stringify(cmds[cmd](A), null, 2);
  }
  fail('usage: node role-agents.mjs <plan|apply|check|remove|selftest> --root <folder> --answers <json file>');
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  main().then(t => console.log(t), e => {
    if (e instanceof Fail) { console.error(e.message); process.exit(e.code); }
    console.error(e); process.exit(1);
  });
}
