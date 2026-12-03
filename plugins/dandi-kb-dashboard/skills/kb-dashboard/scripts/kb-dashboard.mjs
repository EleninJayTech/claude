#!/usr/bin/env node
// kb-dashboard — 마크다운 지식 베이스를 로컬 HTML 한 장으로 모아 본다(보기 전용).
// 사용: node kb-dashboard.mjs <build|add-artifact|check|selftest> --root <저장소> [옵션]
// 원칙: 저장소 규칙은 <저장소>/.claude/kb-dashboard.json만 믿는다 · 외부 패키지 없음(Node 18+) ·
//       add-artifact 외에는 저장소에 쓰지 않는다 · 페이지는 저장소 밖에만 만든다 · 외부 리소스를 싣지 않는다.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { probe, readClaude, worktrees, judgeTask, dateFlags, isUserTask, parseEvery, everyOfTask } from './inventory.mjs';

const MAX_BODY = 200000;
const LONG_VALUE = 120;
const CHIP_SHOWN = 20; // 태그·프로젝트 칩을 펼쳐 두는 개수(나머지는 접는다)

class Fail extends Error { constructor(msg, code = 2) { super(msg); this.code = code; } }
const fail = (msg, code = 2) => { throw new Fail(msg, code); };

// ---------- 문구 표 (키 집합은 selftest가 대조한다) ----------
const T = {
  ko: {
    home: '홈', todo: '할일', art: '아티팩트', tip: '팁', rec: '기록', tag: '태그·프로젝트', warn: '형식 경고',
    searchPh: '제목·태그·본문 검색', generated: '만든 시각', overdue: '기한 경과', active: '진행 중',
    recentArt: '최근 아티팩트', recentTip: '최근 팁', recentChange: '최근 변경', none: '없음', more: '전체 보기',
    archive: '보관', links: '게시 링크', outputs: '로컬 산출물', output: '산출물', all: '전체',
    projects: '프로젝트', tags: '태그', noResult: '검색 결과가 없습니다.',
    notConfigured: '설정에 없어 표시하지 않습니다.', truncated: '(본문이 길어 여기서 잘렸습니다)',
    warnHint: '분류 정보가 없거나 설정과 맞지 않아 목록에 넣지 못한 항목입니다.',
    noFm: 'frontmatter 없음', badType: '설정에 없는 type', badState: '설정에 없는 상태', badUrl: 'http(s) 주소가 아님',
    viewOnly: '보기 전용 페이지입니다. 다시 만들려면 스킬을 호출하세요.', targets: '대상', menu: '메뉴',
    open: '남은 할일', found: '{n}건', moreChips: '나머지 {n}개 보기', searchKey: '/ 키로 검색, Esc로 지우기',
    badInv: '인벤토리 줄 형식이 아님', inv: '인벤토리', invCare: '챙길 것', invUnrec: '미기록 (이 PC)', invSnap: '이 PC 실물',
    invOther: '다른 PC — 기록만', invNoProbe: '실물을 읽지 못했습니다', invUnrecHint: '이 PC에서 사용자가 만든 것으로 보이는데 어느 인벤토리에도 없습니다. 스킬의 「인벤토리」로 등록할 수 있습니다.',
    fFailed: '결과 코드 {x}', fStale: '{n}일째 미실행', fMissing: '실물 없음', fDisabled: '사용 안 함', fNoExe: '실행 파일 없음',
    fNoScript: '스크립트 없음', fVersioned: '버전이 든 경로', fOverdue: '{n}일 경과', fSoon: 'D-{n}', fWaiting: '대기 {n}일',
    lastRun: '마지막 실행', nextRun: '다음 실행', days: '{n}일', sEnv: '환경변수 이름', sStartup: '시작 앱', sMcp: 'MCP 서버',
    sPlugins: '플러그인·마켓·업데이트 채널', sPluginHooks: '플러그인 hook', sWorktrees: '남은 작업 트리',
    wStop: '멈춤 의심', wOver: '기한 경과', wSoon: '7일 안 만료', wFail: '점검 실패', wTail: '이 내용을 사용자에게 한 줄로 알리고 /dandi-kb-dashboard:kb-dashboard 로 확인하라고 안내한다.',
    ag: '직원', agGlobal: '전역 (~/.claude/agents)', agLines: '이 팀의 인벤토리 줄', agNone: '직원 파일 없음',
    agHint: '각 저장소의 .claude/agents 아래 *.md 머리말(name·description·model·effort)만 읽습니다. 본문은 싣지 않습니다. 인벤토리 줄에 「프로젝트:<저장소 폴더명>」을 적으면 그 팀 아래에 함께 보입니다.',
  },
  en: {
    home: 'Home', todo: 'Todos', art: 'Artifacts', tip: 'Tips', rec: 'Records', tag: 'Tags & projects', warn: 'Format warnings',
    searchPh: 'Search titles, tags, text', generated: 'Generated', overdue: 'Overdue', active: 'In progress',
    recentArt: 'Recent artifacts', recentTip: 'Recent tips', recentChange: 'Recently changed', none: 'None', more: 'View all',
    archive: 'Archive', links: 'Published links', outputs: 'Local outputs', output: 'Output', all: 'All',
    projects: 'Projects', tags: 'Tags', noResult: 'No results.',
    notConfigured: 'Not shown because it is not in the config.', truncated: '(Truncated here because the text is long)',
    warnHint: 'Items left out of the lists because their classification is missing or does not match the config.',
    noFm: 'no frontmatter', badType: 'type not in config', badState: 'state not in config', badUrl: 'not an http(s) address',
    viewOnly: 'This page is view-only. Call the skill to rebuild it.', targets: 'Targets', menu: 'Menu',
    open: 'Open todos', found: '{n} found', moreChips: 'Show {n} more', searchKey: 'Press / to search, Esc to clear',
    badInv: 'not an inventory line', inv: 'Inventory', invCare: 'Needs attention', invUnrec: 'Not recorded (this PC)', invSnap: 'On this PC',
    invOther: 'Other PC — record only', invNoProbe: 'Could not read this PC', invUnrecHint: 'These look user-made on this PC but are in no inventory. Record them with the skill\'s "inventory" argument.',
    fFailed: 'exit code {x}', fStale: 'not run for {n} days', fMissing: 'not found on this PC', fDisabled: 'disabled', fNoExe: 'program missing',
    fNoScript: 'script missing', fVersioned: 'version-pinned path', fOverdue: '{n} days overdue', fSoon: 'due in {n} days', fWaiting: 'waiting {n} days',
    lastRun: 'Last run', nextRun: 'Next run', days: '{n}d', sEnv: 'Environment variable names', sStartup: 'Startup apps', sMcp: 'MCP servers',
    sPlugins: 'Plugins, marketplaces, update channel', sPluginHooks: 'Plugin hooks', sWorktrees: 'Leftover worktrees',
    wStop: 'possibly stopped', wOver: 'overdue', wSoon: 'expiring within 7 days', wFail: 'check failed', wTail: 'Tell the user in one line and suggest running /dandi-kb-dashboard:kb-dashboard.',
    ag: 'Agents', agGlobal: 'Global (~/.claude/agents)', agLines: 'Inventory lines for this team', agNone: 'No agent files',
    agHint: 'Reads only the frontmatter (name, description, model, effort) of *.md files under each repository\'s .claude/agents. The body is never included. An inventory line with "project:<repository folder name>" is shown under that team.',
  },
};
// 인벤토리 줄의 필드 이름 — 읽을 때는 두 언어 모두 받고, 쓸 때는 설정 lang을 따른다.
const IK = {
  ko: { kind: '종류', pc: 'PC', live: '실물', every: '주기', expires: '만료', ends: '종료', revert: '해제', since: '대기', check: '점검', project: '프로젝트', added: '등록', off: '끔', type: '인벤토리', heading: '인벤토리' },
  en: { kind: 'kind', pc: 'pc', live: 'live', every: 'every', expires: 'expires', ends: 'ends', revert: 'revert', since: 'since', check: 'check', project: 'project', added: 'added', off: 'off', type: 'inventory', heading: 'Inventory' },
};
const IK_FIELDS = ['kind', 'pc', 'live', 'every', 'expires', 'ends', 'revert', 'since', 'check', 'added', 'project'];
// 아티팩트 줄의 필드 이름 — 읽을 때는 두 언어 모두 받고, 쓸 때는 설정 lang을 따른다.
const AK = {
  ko: { purpose: '용도', project: '프로젝트', added: '등록', type: '아티팩트', heading: '아티팩트' },
  en: { purpose: 'purpose', project: 'project', added: 'added', type: 'artifact', heading: 'Artifacts' },
};

// ---------- 공용 ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const readText = f => fs.readFileSync(f, 'utf8').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dateOf = ms => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const isDir = p => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };
const isFile = p => { try { return fs.statSync(p).isFile(); } catch { return false; } };
const normCase = p => (process.platform === 'win32' ? p.toLowerCase() : p);
const isInside = (child, parent) => {
  const rel = path.relative(normCase(path.resolve(parent)), normCase(path.resolve(child)));
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
};
const isHttp = u => /^https?:\/\/\S+$/i.test(String(u));
const baseName = p => String(p || '').replace(/"/g, '').split(/[\\/]/).pop();

// ---------- 설정 ----------
export function loadConfig(root, configPath) {
  const file = configPath ? path.resolve(configPath) : path.join(root, '.claude', 'kb-dashboard.json');
  if (!isFile(file)) fail(`config not found: ${file}`);
  let cfg;
  try { cfg = JSON.parse(readText(file)); } catch (e) { fail(`config is not valid JSON: ${file} (${e.message})`); }
  if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) fail('config must be a JSON object');
  if (!T[cfg.lang]) fail('config "lang" must be "ko" or "en"');
  const strArr = (v, name, allowEmpty) => {
    if (!Array.isArray(v) || v.some(x => typeof x !== 'string' || !x.trim()) || (!allowEmpty && !v.length)) fail(`config "${name}" must be an array of strings${allowEmpty ? '' : ' (not empty)'}`);
  };
  strArr(cfg.targets, 'targets', true);
  strArr(cfg.types, 'types', false);
  for (const t of cfg.targets) if (path.isAbsolute(t) || t.split(/[\\/]/).includes('..')) fail(`config "targets" must be folders inside the repository: ${t}`);
  if (cfg.exclude != null) strArr(cfg.exclude, 'exclude', true);
  if (cfg.todo != null) {
    if (typeof cfg.todo.file !== 'string' || !cfg.todo.file) fail('config "todo.file" is required when "todo" is set');
    strArr(cfg.todo.states, 'todo.states', false);
  }
  if (cfg.artifacts != null && typeof cfg.artifacts !== 'object') fail('config "artifacts" must be an object');
  if (cfg.inventory != null) {
    const iv = cfg.inventory;
    if (typeof iv !== 'object' || Array.isArray(iv) || typeof iv.file !== 'string' || !iv.file) fail('config "inventory.file" is required when "inventory" is set');
    if (iv.ignore != null) strArr(iv.ignore, 'inventory.ignore', true);
    if (iv.repos != null) strArr(iv.repos, 'inventory.repos', true);
    cfg.inventory = { warnDays: 30, waitDays: 14, ignore: [], repos: [], probe: true, ...iv };
  }
  if (cfg.agents != null) {
    const ag = cfg.agents;
    if (typeof ag !== 'object' || Array.isArray(ag)) fail('config "agents" must be an object');
    if (ag.repos != null) strArr(ag.repos, 'agents.repos', true);
    cfg.agents = { repos: [], ...ag };
  }
  return { title: path.basename(path.resolve(root)), exclude: [], tipType: null, todo: null, artifacts: null, inventory: null, agents: null, output: null, ...cfg };
}

// ---------- 파싱 ----------
export function parseFrontmatter(text) {
  const src = String(text).replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  if (!src.startsWith('---\n')) return { fm: null, body: src };
  const end = src.indexOf('\n---', 3);
  if (end < 0) return { fm: null, body: src };
  const after = src.indexOf('\n', end + 1);
  const fm = {};
  for (const line of src.slice(4, end).split('\n')) {
    const m = line.match(/^([^\s:#][^:]*):\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    const unq = s => s.trim().replace(/^(["'])(.*)\1$/, '$2');
    if (/^\[.*\]$/.test(v)) fm[m[1].trim()] = v.slice(1, -1).split(',').map(unq).filter(Boolean);
    else fm[m[1].trim()] = unq(v.replace(/\s+#.*$/, ''));
  }
  return { fm, body: after < 0 ? '' : src.slice(after + 1) };
}

// "키:값 · 키:값" → [[키, 값]…]. 키 꼴이 아닌 조각은 앞 값에 이어 붙인다(값 안에 구분자가 든 경우).
function splitFields(rest) {
  const out = [];
  for (const piece of String(rest || '').split(' · ')) {
    const m = piece.match(/^([^\s:]{1,12}):(.*)$/);
    if (m && !m[2].startsWith('//')) out.push([m[1], m[2].trim()]);
    else if (out.length) out[out.length - 1][1] += ' · ' + piece;
    else if (piece.trim()) out.push(['', piece.trim()]);
  }
  return out;
}

export function parseTodoLine(line, todoCfg, now = today()) {
  const m = String(line).match(/^- \[([^\]]+)\] (.*)$/);
  if (!m) return null;
  const cut = m[2].indexOf(' — ');
  const title = (cut < 0 ? m[2] : m[2].slice(0, cut)).trim();
  const fields = cut < 0 ? [] : splitFields(m[2].slice(cut + 3));
  const state = m[1].trim();
  const known = todoCfg.states.includes(state);
  const due = todoCfg.dueKey ? (fields.find(f => f[0] === todoCfg.dueKey) || [])[1] : null;
  const dueDate = due && (due.match(/\d{4}-\d{2}-\d{2}/) || [])[0];
  const overdue = !!(dueDate && dueDate < now && state !== todoCfg.done);
  const since = todoCfg.sinceKey ? (fields.find(f => f[0] === todoCfg.sinceKey) || [])[1] : null;
  const sinceDate = since && (since.match(/\d{4}-\d{2}-\d{2}/) || [])[0];
  const waitDays = sinceDate && state !== todoCfg.done ? Math.round((Date.parse(now) - Date.parse(sinceDate)) / 86400000) : null;
  return { state, known, title, fields, overdue, waitDays };
}

// 인벤토리 한 줄 — `- <이름> — 종류:… · PC:… · 실물:… · …`. 「종류」가 없으면 인벤토리 줄이 아니다.
export function parseInventoryLine(line) {
  const m = String(line).match(/^- (.+?) — (.*)$/);
  if (!m) return null;
  const fields = splitFields(m[2]);
  const get = k => (fields.find(f => f[0] === IK.ko[k] || f[0].toLowerCase() === IK.en[k]) || [])[1] || '';
  const kind = get('kind');
  if (!kind) return null;
  const o = { title: m[1].trim(), fields };
  for (const k of IK_FIELDS) o[k] = get(k);
  return o;
}

export function parseArtifactLine(line) {
  const m = String(line).match(/^- (.+?) — (.*)$/);
  if (!m) return null;
  const fields = splitFields(m[2]);
  const get = (...keys) => (fields.find(f => keys.includes(f[0])) || [])[1] || '';
  const url = get('URL', 'url');
  if (!url) return null;
  return { title: m[1].trim(), url, purpose: get(AK.ko.purpose, AK.en.purpose), project: get(AK.ko.project, AK.en.project), date: get(AK.ko.added, AK.en.added) };
}

// ---------- 직원(서브에이전트) — 머리말만 읽는다. 본문(프롬프트)은 어디에도 싣지 않는다. ----------
const AGENT_DESC_MAX = 300;
export function parseAgentMeta(text) {
  const src = String(text).replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  if (!src.startsWith('---\n')) return null;
  const end = src.indexOf('\n---', 3);
  if (end < 0) return null;
  const lines = src.slice(4, end).split('\n');
  const unq = s => s.trim().replace(/^(["'])(.*)\1$/, '$2');
  const out = { name: '', description: '', model: '', effort: '' };
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(name|description|model|effort):\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if (/^[|>][+-]?$/.test(v)) { // 블록 스칼라 — 들여쓴 줄을 한 줄로 잇는다
      const buf = [];
      while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1])) buf.push(lines[++i].trim());
      v = buf.join(' ');
    } else if (m[1] === 'description') v = unq(v); // 설명문의 #은 주석이 아니다
    else v = unq(v.replace(/\s+#.*$/, ''));
    out[m[1]] = v;
  }
  if (out.description.length > AGENT_DESC_MAX) out.description = out.description.slice(0, AGENT_DESC_MAX) + '…';
  return out;
}

// 팀 = 저장소 하나(<저장소>/.claude/agents) 또는 전역(~/.claude/agents). 없는 폴더는 건너뛴다. 하위 폴더까지 본다.
export function gatherAgents(root, cfg, home = os.homedir()) {
  if (!cfg.agents) return null;
  const read = dir => walk(dir, new Set()).filter(f => f.toLowerCase().endsWith('.md')).map(f => {
    let meta = null;
    try { meta = parseAgentMeta(readText(f)); } catch { /* 읽지 못한 파일은 직원으로 치지 않는다 */ }
    if (!meta) return null;
    return { name: meta.name || path.basename(f).replace(/\.md$/i, ''), description: meta.description, model: meta.model, effort: meta.effort };
  }).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
  const teams = [];
  const seen = new Set();
  for (const repo of [root, ...cfg.agents.repos]) {
    const abs = path.resolve(repo);
    if (seen.has(normCase(abs)) || !isDir(abs)) continue;
    seen.add(normCase(abs));
    const name = path.basename(abs);
    teams.push({ name, key: name.toLowerCase(), global: false, agents: read(path.join(abs, '.claude', 'agents')) });
  }
  teams.push({ name: '', key: '', global: true, agents: read(path.join(home, '.claude', 'agents')) });
  return teams;
}

// ---------- 마크다운(부분 집합) → HTML. 먼저 이스케이프하고 그 위에 마크업을 입힌다. ----------
function inline(s) {
  return String(s).split(/(`[^`]+`)/).map(p => {
    if (p.length > 2 && p.startsWith('`') && p.endsWith('`')) return '<code>' + esc(p.slice(1, -1)) + '</code>';
    let h = esc(p);
    const a = (u, t) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`;
    h = h.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => (/^https?:\/\//i.test(u) ? a(u, t) : `${t} (${u})`));
    h = h.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, (m, pre, u) => {
      const tail = (u.match(/[.,;:!?]+$/) || [''])[0];
      const core = tail ? u.slice(0, -tail.length) : u;
      return pre + a(core, core) + tail;
    });
    return h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }).join('');
}

export function renderMarkdown(md) {
  const L = String(md).replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  const lists = [];
  let para = [];
  const LI = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
  const SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;
  const flushP = () => { if (para.length) { out.push('<p>' + para.map(inline).join('<br>') + '</p>'); para = []; } };
  const closeLists = (to = 0) => { while (lists.length > to) out.push('</li></' + lists.pop().tag + '>'); };
  const cells = row => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
  let i = 0;
  while (i < L.length) {
    const line = L[i];
    const fence = line.match(/^\s*(```|~~~)/);
    if (fence) {
      flushP(); closeLists();
      const buf = [];
      i++;
      while (i < L.length && !L[i].trim().startsWith(fence[1])) buf.push(L[i++]);
      i++;
      out.push('<pre><code>' + esc(buf.join('\n')) + '</code></pre>');
      continue;
    }
    if (!line.trim()) {
      flushP();
      let j = i + 1;
      while (j < L.length && !L[j].trim()) j++;
      if (lists.length && !(j < L.length && (LI.test(L[j]) || /^\s{2,}\S/.test(L[j])))) closeLists();
      i = j;
      continue;
    }
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) { flushP(); closeLists(); const n = Math.min(6, h[1].length + 2); out.push(`<h${n}>${inline(h[2])}</h${n}>`); i++; continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { flushP(); closeLists(); out.push('<hr>'); i++; continue; }
    if (line.includes('|') && i + 1 < L.length && L[i + 1].includes('-') && SEP.test(L[i + 1])) {
      flushP(); closeLists();
      const head = cells(line);
      i += 2;
      const rows = [];
      while (i < L.length && L[i].includes('|') && L[i].trim()) rows.push(cells(L[i++]));
      out.push('<div class="tbl"><table><thead><tr>' + head.map(c => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>'
        + rows.map(r => '<tr>' + r.map(c => `<td>${inline(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>');
      continue;
    }
    if (/^\s*>/.test(line)) {
      flushP(); closeLists();
      const buf = [];
      while (i < L.length && /^\s*>/.test(L[i])) buf.push(L[i++].replace(/^\s*>\s?/, ''));
      out.push('<blockquote>' + buf.map(inline).join('<br>') + '</blockquote>');
      continue;
    }
    const li = line.match(LI);
    if (li) {
      flushP();
      const indent = li[1].length;
      const tag = /\d/.test(li[2]) ? 'ol' : 'ul';
      while (lists.length && lists[lists.length - 1].indent > indent) out.push('</li></' + lists.pop().tag + '>');
      const top = lists[lists.length - 1];
      if (!top || top.indent < indent) { out.push(`<${tag}><li>`); lists.push({ indent, tag }); }
      else if (top.tag !== tag) { closeLists(lists.length - 1); out.push(`<${tag}><li>`); lists.push({ indent, tag }); }
      else out.push('</li><li>');
      const cb = li[3].match(/^\[([ xX])\]\s+(.*)$/);
      out.push(cb ? (cb[1] === ' ' ? '☐ ' : '☑ ') + inline(cb[2]) : inline(li[3]));
      i++;
      continue;
    }
    if (lists.length && /^\s{2,}\S/.test(line)) { out.push('<br>' + inline(line.trim())); i++; continue; }
    closeLists();
    para.push(line.trim());
    i++;
  }
  flushP(); closeLists();
  return out.join('\n');
}

// ---------- 스캔 ----------
function walk(dir, skip, out = []) {
  let ents;
  try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of ents.sort((a, b) => a.name.localeCompare(b.name))) {
    if (skip.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, skip, out);
    else if (e.isFile()) out.push(p);
  }
  return out;
}

export function scanTarget(root, cfg, target, ids = { n: 0 }) {
  const dir = path.join(root, target);
  const rel = p => path.relative(root, p).replace(/\\/g, '/');
  const res = { name: target || cfg.title, records: [], todos: [], artifacts: [], outputs: [], inventory: [], warnings: [] };
  const record = (file, type, fm, body) => {
    const cut = body.length > MAX_BODY;
    const title = (body.match(/^#\s+(.+)$/m) || [])[1] || path.basename(file).replace(/\.[^.]+$/, '');
    let updated = (fm && fm.updated) || '';
    if (!/^\d{4}-\d{2}-\d{2}/.test(updated)) { try { updated = dateOf(fs.statSync(file).mtimeMs); } catch { updated = ''; } }
    return {
      id: 'r' + (++ids.n), path: rel(file), type, title: title.trim(),
      project: (fm && typeof fm.project === 'string' && fm.project) || '',
      tags: fm && Array.isArray(fm.tags) ? fm.tags : (fm && fm.tags ? [String(fm.tags)] : []),
      updated: updated.slice(0, 10), html: renderMarkdown(cut ? body.slice(0, MAX_BODY) : body), truncated: cut,
    };
  };
  const skip = new Set(['.git', '.claude', 'node_modules', ...cfg.exclude]);
  const todoFile = cfg.todo ? path.join(dir, cfg.todo.file) : null;
  const artFile = cfg.artifacts && cfg.artifacts.file ? path.join(dir, cfg.artifacts.file) : null;
  const archiveDir = cfg.todo && cfg.todo.archiveDir ? path.join(dir, cfg.todo.archiveDir) : null;
  const outputsDir = cfg.artifacts && cfg.artifacts.outputsDir ? path.join(dir, cfg.artifacts.outputsDir) : null;
  const invFile = cfg.inventory ? path.join(dir, cfg.inventory.file) : null;
  const same = (a, b) => a && b && normCase(path.resolve(a)) === normCase(path.resolve(b));
  // 대상이 저장소 루트 자체일 때 다른 대상 폴더를 다시 훑지 않는다.
  if (!target) for (const t of cfg.targets) skip.add(t.split(/[\\/]/)[0]);

  for (const file of walk(dir, skip)) {
    if (!file.toLowerCase().endsWith('.md')) continue;
    if (same(file, todoFile) || same(file, artFile) || same(file, invFile)) continue;
    if (archiveDir && isInside(file, archiveDir)) continue;
    if (outputsDir && isInside(file, outputsDir)) continue;
    const { fm, body } = parseFrontmatter(readText(file));
    if (!fm || !fm.type) { res.warnings.push({ path: rel(file), why: 'noFm' }); continue; }
    if (!cfg.types.includes(fm.type)) { res.warnings.push({ path: rel(file), why: 'badType', detail: String(fm.type) }); continue; }
    res.records.push(record(file, fm.type, fm, body));
  }
  // 안내용 HTML 주석의 예시 줄은 항목이 아니다. 줄 단위로만 거른다 — 여러 줄 주석을 통째로 지우면
  // 주석 사이에 끼어든 실제 항목까지 사라진다.
  const bodyLines = file => parseFrontmatter(readText(file)).body.split('\n')
    .filter(l => !/^\s*<!--/.test(l) && !/-->\s*$/.test(l));
  const todoLines = (file, archived) => {
    for (const line of bodyLines(file)) {
      const td = parseTodoLine(line, cfg.todo);
      if (!td) continue;
      if (!td.known) res.warnings.push({ path: rel(file), why: 'badState', detail: td.state });
      res.todos.push({ ...td, archived });
    }
  };
  if (todoFile && isFile(todoFile)) todoLines(todoFile, false);
  if (archiveDir && isDir(archiveDir)) for (const f of walk(archiveDir, skip)) if (f.toLowerCase().endsWith('.md')) todoLines(f, true);
  if (artFile && isFile(artFile)) {
    for (const line of bodyLines(artFile)) {
      const a = parseArtifactLine(line);
      if (!a) continue;
      if (!isHttp(a.url)) { res.warnings.push({ path: rel(artFile), why: 'badUrl', detail: a.title }); continue; }
      res.artifacts.push(a);
    }
  }
  if (invFile && isFile(invFile)) {
    for (const line of bodyLines(invFile)) {
      if (!/^- /.test(line)) continue;
      const it = parseInventoryLine(line);
      if (!it) { res.warnings.push({ path: rel(invFile), why: 'badInv', detail: line.slice(2, 62) }); continue; }
      res.inventory.push({ ...it, target: res.name });
    }
  }
  if (outputsDir && isDir(outputsDir)) {
    for (const f of walk(outputsDir, skip)) {
      const ext = path.extname(f).toLowerCase();
      if (ext !== '.md' && ext !== '.html' && ext !== '.htm') continue;
      const base = path.basename(f, path.extname(f));
      const dm = base.match(/^(\d{4}-\d{2}-\d{2})-(.+)$/);
      const o = { title: dm ? dm[2] : base, date: dm ? dm[1] : dateOf(fs.statSync(f).mtimeMs), path: rel(f), href: pathToFileURL(f).href, record: null };
      if (ext === '.md') { o.record = record(f, null, null, parseFrontmatter(readText(f)).body); o.record.title = o.title; o.record.updated = o.date; }
      res.outputs.push(o);
    }
  }
  return res;
}

export function collect(root, cfg) {
  const ids = { n: 0 };
  const names = cfg.targets.length ? cfg.targets.filter(t => isDir(path.join(root, t))) : [''];
  if (!names.length) fail('none of the configured "targets" folders exist in ' + root);
  return names.map(t => scanTarget(root, cfg, t, ids));
}

const counts = t => ({
  name: t.name, records: t.records.length, todos: t.todos.filter(x => !x.archived).length,
  artifacts: t.artifacts.length, outputs: t.outputs.length, inventory: t.inventory.length, warnings: t.warnings.length,
});

// ---------- 한 줄 기록(아티팩트·인벤토리 — 이 스크립트가 저장소에 쓰는 유일한 자리) ----------
const cleanField = s => String(s).replace(/[\r\n]+/g, ' ').replace(/ — /g, ' - ').replace(/ · /g, ' / ').trim();
function targetDir(root, cfg, target) {
  const tgt = target || '';
  if (cfg.targets.length ? !cfg.targets.includes(tgt) : tgt !== '') fail(`--target must be one of: ${cfg.targets.join(', ') || '(none - omit it)'}`);
  const dir = path.join(root, tgt);
  if (!isDir(dir)) fail(`target folder does not exist: ${dir}`);
  return { tgt, dir };
}
// 파일이 없으면 머리(frontmatter·제목)와 함께 만들고, 있으면 updated:를 오늘로 바꾼 뒤 줄을 붙인다(줄바꿈 보존).
function appendLine(file, line, head, isDup) {
  const day = today();
  if (!isFile(file)) {
    fs.writeFileSync(file, `${head}${line}\n`);
    return { status: 'OK', file };
  }
  const raw = fs.readFileSync(file, 'utf8');
  if (raw.split(/\r?\n/).some(isDup)) return { status: 'EXISTS', file };
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  let next = raw.replace(/^(---\r?\n[\s\S]*?^updated:[ \t]*)\S*/m, `$1${day}`);
  if (!next.endsWith('\n')) next += eol;
  fs.writeFileSync(file, next + line + eol);
  return { status: 'OK', file };
}

export function addArtifact({ root, cfg, target, url, title, purpose, project }) {
  if (!cfg.artifacts || !cfg.artifacts.file) fail('config "artifacts.file" is not set');
  if (!/^https:\/\/\S+$/.test(String(url || ''))) fail('--url must be an https:// address');
  if (!title || !String(title).trim()) fail('--title is required');
  const { tgt, dir } = targetDir(root, cfg, target);
  const k = AK[cfg.lang];
  const day = today();
  const parts = [`URL:${url}`];
  if (purpose) parts.push(`${k.purpose}:${cleanField(purpose)}`);
  if (project) parts.push(`${k.project}:${cleanField(project)}`);
  parts.push(`${k.added}:${day}`);
  const line = `- ${cleanField(title)} — ${parts.join(' · ')}`;
  const head = `---\ntype: ${k.type}\nupdated: ${day}\n---\n\n# ${k.heading} (${tgt || cfg.title})\n\n`;
  return appendLine(path.join(dir, cfg.artifacts.file), line, head, l => { const a = parseArtifactLine(l); return a && a.url === url; });
}

export function addInventory({ root, cfg, target, title, kind, pc, live, fields = [] }) {
  if (!cfg.inventory) fail('config "inventory.file" is not set');
  if (!title || !String(title).trim()) fail('--title is required');
  if (!kind || !String(kind).trim()) fail('--kind is required');
  const { tgt, dir } = targetDir(root, cfg, target);
  const k = IK[cfg.lang];
  const day = today();
  const host = pc === '-' ? '' : cleanField(pc || os.hostname());
  const liveId = live ? cleanField(live) : '';
  const parts = [`${k.kind}:${cleanField(kind)}`];
  if (host) parts.push(`${k.pc}:${host}`);
  if (liveId) parts.push(`${k.live}:${liveId}`);
  const dateKeys = ['expires', 'ends', 'since'].flatMap(x => [IK.ko[x], IK.en[x]]);
  for (const f of fields) {
    const m = String(f).match(/^([^\s:]{1,12}):(.*)$/);
    if (!m) fail(`--field must look like key:value (key without spaces, up to 12 characters): ${f}`);
    if (dateKeys.includes(m[1]) && !/\d{4}-\d{2}-\d{2}/.test(m[2])) fail(`--field ${m[1]} needs a YYYY-MM-DD date`);
    parts.push(`${m[1]}:${cleanField(m[2])}`);
  }
  parts.push(`${k.added}:${day}`);
  const ttl = cleanField(title);
  const line = `- ${ttl} — ${parts.join(' · ')}`;
  const head = `---\ntype: ${k.type}\nupdated: ${day}\n---\n\n# ${k.heading} (${tgt || cfg.title})\n\n`;
  return appendLine(path.join(dir, cfg.inventory.file), line, head, l => {
    const it = parseInventoryLine(l);
    if (!it || it.pc.toLowerCase() !== host.toLowerCase()) return false;
    return liveId ? it.live === liveId : it.title === ttl;
  });
}

// ---------- HTML ----------
const CSS = String.raw`
:root{--bg:#F9FAFB;--surface:#FFFFFF;--raised:#F2F4F6;--ink:#191F28;--ink2:#566070;--line:#E5E8EB;--line2:#D1D6DB;
--brand:#1B64DA;--brand-soft:#E8F1FD;--err:#C5221F;--err-soft:#FDECEA;--ok:#0B6E45;--warn:#8F5200;
--field:#6B7684;--r:16px;--r-sm:8px;--sans:Pretendard,-apple-system,BlinkMacSystemFont,system-ui,Roboto,"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;
--mono:ui-monospace,Consolas,"D2Coding","Courier New",monospace}
@media (prefers-color-scheme:dark){:root{--bg:#0F1317;--surface:#191F28;--raised:#232B36;--ink:#F2F4F6;--ink2:#B0B8C1;--line:#2B3440;--line2:#3B4654;
--brand:#7DB0FF;--brand-soft:#1C2C45;--err:#FF9C94;--err-soft:#3A1F1E;--ok:#62D3A2;--warn:#F2B866}}
*{box-sizing:border-box}[hidden]{display:none!important}
html{color-scheme:light dark}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.6 var(--sans);-webkit-text-size-adjust:100%;word-break:keep-all;overflow-wrap:anywhere}
button,input{font:inherit;color:inherit}
a{color:var(--brand)}
.top{position:sticky;top:0;z-index:5;background:var(--surface);border-bottom:1px solid var(--line)}
.top-in{max-width:1320px;margin:0 auto;padding:12px 24px;display:flex;align-items:center;gap:16px}
h1{font-size:18px;margin:0;font-weight:700;white-space:nowrap}
.tabs{display:flex;gap:4px}
.tab{border:1px solid transparent;background:none;min-height:44px;padding:6px 16px;border-radius:999px;cursor:pointer;color:var(--ink2);font-weight:600}
.tab:hover{background:var(--raised)}
.tab.on{background:var(--brand-soft);color:var(--brand);border-color:var(--brand)}
#q{flex:1;min-width:160px;max-width:420px;min-height:44px;margin-left:auto;padding:8px 12px;border:1px solid var(--field);border-radius:var(--r-sm);background:var(--bg)}
.gen{color:var(--ink2);font-size:13px;white-space:nowrap}
button:focus-visible,input:focus-visible,a:focus-visible,summary:focus-visible{outline:2px solid var(--brand);outline-offset:2px}
.target{max-width:1320px;margin:0 auto;padding:24px;display:grid;grid-template-columns:200px minmax(0,1fr);gap:24px;align-items:start}
nav{position:sticky;top:76px;display:flex;flex-direction:column;gap:2px}
.navbtn{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:44px;text-align:left;border:0;background:none;padding:8px 12px;white-space:nowrap;border-radius:var(--r-sm);cursor:pointer;color:var(--ink2)}
.navbtn:hover{background:var(--raised)}
.navbtn.on{background:var(--brand-soft);color:var(--brand);font-weight:700}
.navbtn .n{font-variant-numeric:tabular-nums;font-size:13px}
.navbtn.alert .n{color:var(--err);font-weight:700}
h2{font-size:20px;margin:0 0 16px}
h3.sec{font-size:15px;margin:24px 0 8px;color:var(--ink2);font-weight:700}
h3.sec:first-of-type{margin-top:0}
.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start}
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:16px;min-width:0}
.card.wide{grid-column:1/-1}
.card-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:8px}
.card-h h3{font-size:15px;margin:0}
.card-h .n{color:var(--ink2);font-weight:400;margin-left:6px}
.card.alert .card-h h3{color:var(--err)}
.go{border:0;background:none;color:var(--brand);cursor:pointer;min-height:44px;padding:0 8px;margin:-12px -8px -12px 0;font-size:13px;white-space:nowrap}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:0 0 16px}
.stat{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:44px;padding:12px 16px;border:1px solid var(--line);border-radius:var(--r);background:var(--surface);cursor:pointer;text-align:left}
.stat:hover{border-color:var(--brand)}
.stat .l{font-size:13px;color:var(--ink2)}
.stat .v{font-size:24px;font-weight:700;line-height:1.3;font-variant-numeric:tabular-nums}
.stat.alert{border-color:var(--err);background:var(--err-soft)}
.stat.alert .l,.stat.alert .v{color:var(--err)}
.stat.alert .l::before{content:"! ";font-weight:700}
.card .art .meta{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.card .tags{flex-basis:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cnt{color:var(--ink2);font-size:13px;margin:0 0 8px;font-variant-numeric:tabular-nums}
details.more>summary{cursor:pointer;color:var(--brand);font-size:13px;min-height:44px;display:flex;align-items:center;width:max-content}
.list{display:flex;flex-direction:column;gap:8px}
.panel{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:8px 16px}
.panel>.list{gap:0}
.panel>.list>*{border-bottom:1px solid var(--line)}
.panel>.list>*:last-child{border-bottom:0}
.empty{color:var(--ink2);margin:8px 0}
.row{min-width:0}
.rowbtn{position:relative;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;width:100%;min-height:44px;text-align:left;border:0;background:none;padding:10px 0 10px 22px;cursor:pointer}
.rowbtn:hover .ttl{color:var(--brand)}
.rowbtn::before{content:"▸";position:absolute;left:0;top:12px;color:var(--ink2);font-size:12px}
.rowbtn[aria-expanded="true"]::before{content:"▾"}
.ttl{font-weight:600;overflow-wrap:anywhere}
.meta,.tags{color:var(--ink2);font-size:13px}
.body{padding:4px 0 16px 22px}
.path{font:12px var(--mono);color:var(--ink2);margin:0 0 8px;overflow-wrap:anywhere}
.todo{padding:10px 0;display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 10px;align-items:baseline}
.badge{font-size:12px;font-weight:700;padding:1px 8px;border-radius:999px;border:1px solid var(--line2);color:var(--ink2);white-space:nowrap}
.badge.s1{color:var(--brand);border-color:var(--brand)}
.badge.s2{color:var(--warn);border-color:var(--warn)}
.badge.done{color:var(--ok);border-color:var(--ok)}
.badge.over{color:var(--err);border-color:var(--err);background:var(--err-soft)}
.chips{grid-column:2;display:flex;flex-wrap:wrap;gap:4px 6px;font-size:13px;color:var(--ink2)}
.chip{background:var(--raised);border-radius:var(--r-sm);padding:1px 8px;overflow-wrap:anywhere}
.chip b{font-weight:600;color:var(--ink);margin-right:4px}
.chip.over b,.chip.over{color:var(--err)}
details.long{grid-column:2;font-size:13px;color:var(--ink2)}
details.long summary{cursor:pointer;overflow-wrap:anywhere}
details.long div{padding:6px 0 0;overflow-wrap:anywhere;color:var(--ink)}
details.fold>summary{cursor:pointer;font-weight:700;color:var(--ink2);padding:10px 0}
.art{padding:10px 0;display:flex;flex-wrap:wrap;gap:2px 12px;align-items:baseline}
.art a{font-weight:600;overflow-wrap:anywhere}
.filters{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}
.chip-f{border:1px solid var(--line2);background:var(--surface);border-radius:999px;padding:3px 12px;cursor:pointer;font-size:13px}
.chip-f.on{background:var(--brand-soft);border-color:var(--brand);color:var(--brand);font-weight:700}
.chip-f.on::before{content:"✓ "}
@media (pointer:coarse){.chip-f{min-height:44px}}
.warnrow{padding:8px 0;font-size:14px}
.warnrow code{font:13px var(--mono);overflow-wrap:anywhere}
.foot{max-width:1320px;margin:0 auto;padding:0 24px 32px;color:var(--ink2);font-size:13px}
.md{overflow-wrap:anywhere}
.md h3,.md h4,.md h5,.md h6{margin:20px 0 8px;line-height:1.4}
.md h3{font-size:17px}.md h4{font-size:15px}.md h5,.md h6{font-size:14px}
.md p{margin:8px 0}.md ul,.md ol{margin:8px 0;padding-left:22px}
.md code{font:13px var(--mono);background:var(--raised);padding:1px 5px;border-radius:4px}
.md pre{background:var(--raised);padding:12px;border-radius:var(--r-sm);overflow:auto}
.md pre code{background:none;padding:0}
.md blockquote{margin:8px 0;padding:4px 12px;border-left:3px solid var(--line2);color:var(--ink2)}
.md .tbl{overflow:auto}
.md table{border-collapse:collapse;font-size:14px}
.md th,.md td{border:1px solid var(--line);padding:6px 10px;text-align:left;vertical-align:top}
.md th{background:var(--raised)}
.md hr{border:0;border-top:1px solid var(--line);margin:16px 0}
@media (max-width:1000px){.cards{grid-template-columns:minmax(0,1fr)}}
@media (max-width:760px){
.top-in{flex-wrap:wrap;gap:8px 12px;padding:8px 16px}
.tabs{overflow-x:auto;scrollbar-width:none}
#q{order:3;flex-basis:100%;max-width:none;margin-left:0}
.gen{display:none}
.target{grid-template-columns:minmax(0,1fr);gap:16px;padding:16px}
nav{position:static;flex-direction:row;gap:4px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:0 16px}
.navbtn{flex:none;gap:6px;border:1px solid var(--line)}
.navbtn.on{border-color:var(--brand)}
.foot{padding:0 16px 24px}
.body{padding-left:12px}
}
@media print{.top{position:static}nav,#q{display:none}.target{display:block}}
`;

const JS = String.raw`
(()=>{
const $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const secs=$$('.target'),tabs=$$('.tab'),inp=document.getElementById('q');
let cur=secs[0];
function view(v){
  $$('.view',cur).forEach(e=>{e.hidden=e.dataset.v!==v;});
  $$('.navbtn',cur).forEach(b=>{b.classList.toggle('on',b.dataset.v===v);});
  if(v!=='search')cur.dataset.cur=v;
}
function textOf(el){
  if(el._t==null){
    const tp=el.dataset.id&&document.getElementById('t-'+el.dataset.id);
    el._t=(el.textContent+' '+(tp?tp.content.textContent:'')).toLowerCase();
  }
  return el._t;
}
function search(){
  const q=inp.value.trim().toLowerCase();
  if(!q){view(cur.dataset.cur||'home');return;}
  view('search');
  let n=0;
  $$('.view[data-v="search"] [data-s]',cur).forEach(el=>{const ok=textOf(el).includes(q);el.hidden=!ok;if(ok)n++;});
  const e=cur.querySelector('.view[data-v="search"] .empty');
  if(e)e.hidden=n>0;
  const c=cur.querySelector('.view[data-v="search"] .cnt');
  if(c)c.textContent=c.dataset.f.replace('{n}',n);
}
function target(name){
  cur=secs.find(s=>s.dataset.t===name)||secs[0];
  secs.forEach(s=>{s.hidden=s!==cur;});
  tabs.forEach(b=>{const on=b.dataset.t===cur.dataset.t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');});
  if(inp.value.trim())search();else view(cur.dataset.cur||'home');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.classList.contains('tab'))target(b.dataset.t);
  else if(b.classList.contains('navbtn')||b.classList.contains('go')||b.classList.contains('stat')){inp.value='';view(b.dataset.v);window.scrollTo(0,0);}
  else if(b.classList.contains('rowbtn')){
    const r=b.parentElement,body=r.querySelector('.body');
    if(!body.firstChild){const tp=document.getElementById('t-'+r.dataset.id);if(tp)body.appendChild(tp.content.cloneNode(true));}
    const open=body.hidden;body.hidden=!open;b.setAttribute('aria-expanded',open?'true':'false');
  }
  else if(b.classList.contains('chip-f')){
    const v=b.closest('.view'),k=b.dataset.k,val=b.dataset.val;
    $$('.chip-f',v).forEach(c=>{c.classList.toggle('on',c===b);});
    let n=0;
    $$('.row',v).forEach(r=>{r.hidden=k==='all'?false:k==='tag'?!r.dataset.tags.includes('|'+val+'|'):r.dataset.proj!==val;if(!r.hidden)n++;});
    const c=v.querySelector('.cnt');
    if(c)c.textContent=c.textContent.replace(/\d+/,n);
  }
});
inp.addEventListener('input',search);
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&document.activeElement!==inp&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();inp.focus();}
  else if(e.key==='Escape'&&document.activeElement===inp&&inp.value){inp.value='';search();}
});
target(secs[0].dataset.t);
})();
`;

export function buildHtml(targets, cfg, generatedAt, pc = null, teams = null) {
  const t = T[cfg.lang];
  const templates = [];
  const byDate = (a, b) => (a.updated < b.updated ? 1 : a.updated > b.updated ? -1 : a.title.localeCompare(b.title));
  const row = (r, label) => {
    const meta = [label || r.type, r.project, r.updated].filter(Boolean).join(' · ');
    return `<div class="row" data-s data-id="${r.id}" data-tags="${esc('|' + r.tags.join('|') + '|')}" data-proj="${esc(r.project)}">`
      + `<button type="button" class="rowbtn" aria-expanded="false"><span class="ttl">${esc(r.title)}</span><span class="meta">${esc(meta)}</span>`
      + (r.tags.length ? `<span class="tags">${r.tags.map(x => '#' + esc(x)).join(' ')}</span>` : '') + `</button><div class="body" hidden></div></div>`;
  };
  const tpl = r => templates.push(`<template id="t-${r.id}"><p class="path">${esc(r.path)}</p><div class="md">${r.html}${r.truncated ? `<p><em>${esc(t.truncated)}</em></p>` : ''}</div></template>`);
  const todoHtml = td => {
    const si = cfg.todo.states.indexOf(td.state);
    const cls = td.overdue ? 'over' : td.state === cfg.todo.done ? 'done' : si === 1 ? 's1' : si === 2 ? 's2' : '';
    const chips = [];
    const longs = [];
    for (const [k, v] of td.fields) {
      if (v.length > LONG_VALUE) longs.push(`<details class="long"><summary>${k ? `<b>${esc(k)}</b> ` : ''}${esc(v.slice(0, 60))}…</summary><div>${esc(v)}</div></details>`);
      else if (cfg.todo.sinceKey && k === cfg.todo.sinceKey && td.waitDays != null) {
        const long = td.waitDays >= (cfg.todo.waitDays == null ? 14 : cfg.todo.waitDays);
        chips.push(`<span class="chip${long ? ' over' : ''}"><b>${esc(k)}</b>${esc(v)} (${esc(t.days.replace('{n}', td.waitDays))})</span>`);
      }
      else chips.push(`<span class="chip${td.overdue && k === cfg.todo.dueKey ? ' over' : ''}">${k ? `<b>${esc(k)}</b>` : ''}${esc(v)}</span>`);
    }
    return `<div class="todo" data-s><span class="badge ${cls}">${esc(td.overdue ? t.overdue : td.state)}</span><span class="ttl">${esc(td.title)}</span>`
      + (chips.length ? `<div class="chips">${chips.join('')}</div>` : '') + longs.join('') + `</div>`;
  };
  const artHtml = a => `<div class="art" data-s><a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.title)}</a>`
    + `<span class="meta">${esc([a.purpose, a.project, a.date].filter(Boolean).join(' · '))}</span></div>`;
  const outHtml = o => (o.record ? row(o.record, t.output)
    : `<div class="art" data-s><a href="${esc(o.href)}" target="_blank" rel="noopener noreferrer">${esc(o.title)}</a><span class="meta">${esc([t.output, o.date].join(' · '))}</span></div>`);
  const panel = (items, emptyText) => (items.length ? `<div class="panel"><div class="list">${items.join('')}</div></div>` : `<p class="empty">${esc(emptyText || t.none)}</p>`);
  const card = (title, n, items, go, cls = '') => `<section class="card ${cls}"><div class="card-h"><h3>${esc(title)}<span class="n">${n}</span></h3>`
    + (go ? `<button type="button" class="go" data-v="${go}">${esc(t.more)}</button>` : '') + `</div>`
    + (items.length ? `<div class="list">${items.join('')}</div>` : `<p class="empty">${esc(t.none)}</p>`) + `</section>`;

  // 인벤토리 — 판정(flags)은 applyAssessment가 붙인다. 여기서는 그리기만 한다.
  const flagText = f => {
    const map = { failed: t.fFailed, stale: t.fStale, missing: t.fMissing, disabled: t.fDisabled, noExe: t.fNoExe, noScript: t.fNoScript,
      versioned: t.fVersioned, overdue: t.fOverdue, soon: t.fSoon, waiting: t.fWaiting };
    return String(map[f.code] || f.code).replace('{x}', f.detail || '').replace('{n}', f.days == null ? '' : f.days);
  };
  const levelOf = flags => (flags.some(f => f.level === 'alert') ? 'alert' : flags.some(f => f.level === 'warn') ? 'warn' : '');
  const badgeCls = lv => (lv === 'alert' ? 'over' : lv === 'warn' ? 's2' : '');
  const chipsOf = list => (list.length ? `<div class="chips">${list.join('')}</div>` : '');
  const kv = (k, v, over) => `<span class="chip${over ? ' over' : ''}">${k ? `<b>${esc(k)}</b>` : ''}${esc(v)}</span>`;
  const liveChips = li => (li ? [li.last && kv(t.lastRun, li.last.replace('T', ' ').slice(0, 16)), li.next && kv(t.nextRun, li.next.replace('T', ' ').slice(0, 16))].filter(Boolean) : []);
  const invHtml = it => {
    const flags = it.flags || [];
    const lv = levelOf(flags);
    const chips = [
      ...flags.slice(1).map(f => kv('', flagText(f), f.level === 'alert')),
      ...(it.scope === 'other' ? [kv('', t.invOther)] : []),
      ...it.fields.map(([k, v]) => kv(k, v)),
      ...liveChips(it.liveInfo),
    ];
    return `<div class="todo" data-s><span class="badge ${badgeCls(lv)}">${esc(flags.length ? flagText(flags[0]) : it.kind)}</span><span class="ttl">${esc(it.title)}</span>${chipsOf(chips)}</div>`;
  };
  const unrecTaskHtml = u => {
    const lv = levelOf(u.flags);
    const chips = [...u.flags.slice(1).map(f => kv('', flagText(f), f.level === 'alert')), kv('', 'task:' + u.task.name), kv('', baseName(u.task.exe)), ...liveChips(u.task)];
    return `<div class="todo" data-s><span class="badge ${badgeCls(lv)}">${esc(u.flags.length ? flagText(u.flags[0]) : 'task')}</span><span class="ttl">${esc(u.task.name)}</span>${chipsOf(chips)}</div>`;
  };
  const unrecHookHtml = h => `<div class="todo" data-s><span class="badge">hook</span><span class="ttl">${esc(h.id)}</span>${chipsOf(h.label ? [kv('', h.label)] : [])}</div>`;
  const agentHtml = a => `<div class="todo" data-s><span class="badge">${esc(a.model || '—')}</span><span class="ttl">${esc(a.name)}</span>`
    + chipsOf(a.effort ? [kv('effort', a.effort)] : [])
    + (a.description ? `<div class="chips"><span>${esc(a.description)}</span></div>` : '') + `</div>`;
  const invShared = (() => {
    if (!cfg.inventory || !pc) return { unrec: [], unrecAlert: 0, html: '' };
    const unrec = [...pc.unrecorded.tasks.map(unrecTaskHtml), ...pc.unrecorded.hooks.map(unrecHookHtml)];
    const unrecAlert = pc.unrecorded.tasks.filter(u => levelOf(u.flags) === 'alert').length;
    const s = pc.snapshot;
    const line = (label, list) => `<h3 class="sec">${esc(label)} <span class="n">${list.length}</span></h3>${list.length ? chipsOf(list.map(x => kv('', x))) : `<p class="empty">${esc(t.none)}</p>`}`;
    let html = '';
    if (!pc.probeOk && pc.probeWhy !== 'off') html += `<p class="empty">${esc(t.invNoProbe)} (${esc(pc.probeWhy)})</p>`;
    html += `<h3 class="sec">${esc(t.invUnrec)} <span class="n">${unrec.length}</span></h3>`
      + (unrec.length ? `<p class="empty">${esc(t.invUnrecHint)}</p>` : '') + panel(unrec);
    html += `<details class="fold"><summary>${esc(t.invSnap)} — ${esc(pc.host)}</summary>`
      + line(t.sEnv, s.env) + line(t.sStartup, [...s.run, ...s.startup]) + line(t.sMcp, s.mcp)
      + line(t.sPlugins, [...s.plugins, ...s.marketplaces.map(m => 'marketplace:' + m), ...(s.channel ? ['autoUpdatesChannel:' + s.channel] : [])])
      + line(t.sPluginHooks, s.pluginHooks.map(h => h.id))
      + line(t.sWorktrees, s.worktrees.map(w => `${w.path} [${w.branch || '?'}] ${w.last}`))
      + `</details>`;
    return { unrec, unrecAlert, html };
  })();

  const sections = targets.map(tg => {
    const recs = [...tg.records].sort(byDate);
    recs.forEach(tpl);
    tg.outputs.forEach(o => { if (o.record) tpl(o.record); });
    const tips = cfg.tipType ? recs.filter(r => r.type === cfg.tipType) : [];
    const arts = [...tg.artifacts].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const outs = [...tg.outputs].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const live = tg.todos.filter(x => !x.archived);
    const over = live.filter(x => x.overdue);
    const activeState = cfg.todo ? (cfg.todo.active || cfg.todo.states[1] || cfg.todo.states[0]) : null;
    const active = live.filter(x => x.state === activeState && !x.overdue);
    const views = [];
    const invItems = cfg.inventory ? tg.inventory : [];
    const rank = it => { const lv = levelOf(it.flags || []); return lv === 'alert' ? 0 : lv === 'warn' ? 1 : 2; };
    const care = invItems.filter(it => rank(it) < 2).sort((a, b) => rank(a) - rank(b));
    const careAlert = care.some(it => rank(it) === 0) || invShared.unrecAlert > 0;

    // 홈
    // 홈: 위에 숫자 요약, 아래 카드. 0건 카드는 요약 숫자로 갈음하고 자리를 차지하지 않는다.
    const home = [];
    const stats = [];
    const stat = (label, n, v, alert) => `<button type="button" class="stat${alert ? ' alert' : ''}" data-v="${v}"><span class="l">${esc(label)}</span><span class="v">${n}</span></button>`;
    if (cfg.todo) {
      stats.push(stat(t.overdue, over.length, 'todo', over.length > 0));
      stats.push(stat(t.active, active.length, 'todo'));
      stats.push(stat(t.open, live.filter(x => x.state !== cfg.todo.done).length, 'todo'));
      if (over.length) home.push(card(t.overdue, over.length, over.map(todoHtml), 'todo', 'alert'));
      home.push(card(t.active, active.length, active.map(todoHtml), 'todo'));
    }
    if (cfg.inventory) {
      const nCare = care.length + invShared.unrec.length;
      stats.push(stat(t.invCare, nCare, 'inv', careAlert));
      if (nCare) home.push(card(t.invCare, nCare, [...care.map(invHtml), ...invShared.unrec], 'inv', careAlert ? 'alert' : ''));
    }
    stats.push(stat(t.rec, recs.filter(r => r.type !== cfg.tipType).length, 'rec'));
    if (cfg.artifacts) home.push(card(t.recentArt, arts.length, arts.slice(0, 5).map(artHtml), 'art'));
    if (cfg.tipType && tips.length) home.push(card(t.recentTip, tips.length, tips.slice(0, 5).map(r => row(r)), 'tip'));
    home.push(card(t.recentChange, recs.length, recs.slice(0, 10).map(r => row(r)), 'rec', 'wide'));
    views.push(['home', t.home, null, `<div class="stats">${stats.join('')}</div><div class="cards">${home.join('')}</div>`]);

    // 할일
    if (cfg.todo) {
      const groups = [];
      if (over.length) groups.push(`<h3 class="sec">${esc(t.overdue)} <span class="n">${over.length}</span></h3>${panel(over.map(todoHtml))}`);
      for (const st of cfg.todo.states) {
        const items = live.filter(x => x.state === st && !x.overdue);
        const head = `${esc(st)} <span class="n">${items.length}</span>`;
        if (st === cfg.todo.done) groups.push(`<details class="fold"><summary>${head}</summary>${panel(items.map(todoHtml))}</details>`);
        else groups.push(`<h3 class="sec">${head}</h3>${panel(items.map(todoHtml))}`);
      }
      const unknown = live.filter(x => !x.known && !x.overdue);
      if (unknown.length) groups.push(`<h3 class="sec">${esc(t.badState)} <span class="n">${unknown.length}</span></h3>${panel(unknown.map(todoHtml))}`);
      const arch = tg.todos.filter(x => x.archived);
      if (arch.length) groups.push(`<details class="fold"><summary>${esc(t.archive)} <span class="n">${arch.length}</span></summary>${panel(arch.map(todoHtml))}</details>`);
      views.push(['todo', t.todo, live.filter(x => x.state !== cfg.todo.done).length, groups.join(''), over.length > 0]);
    }
    // 인벤토리
    if (cfg.inventory) {
      let h = `<h3 class="sec">${esc(t.invCare)} <span class="n">${care.length}</span></h3>${panel(care.map(invHtml))}`;
      const kinds = [...new Set(invItems.map(it => it.kind))];
      for (const k of kinds) {
        const items = invItems.filter(it => it.kind === k);
        h += `<h3 class="sec">${esc(k)} <span class="n">${items.length}</span></h3>${panel(items.map(invHtml))}`;
      }
      h += invShared.html;
      views.push(['inv', t.inv, invItems.length, h, careAlert]);
    }
    // 직원 — 팀(저장소)별. 그 팀에 묶인 이 대상의 인벤토리 줄(「프로젝트:<저장소 폴더명>」)을 함께 보인다.
    let agentRows = [];
    if (teams) {
      const bound = tm => (tm.global ? [] : invItems.filter(it => lower(it.project) === tm.key));
      const shown = teams.filter(tm => tm.agents.length || bound(tm).length);
      agentRows = shown.flatMap(tm => tm.agents.map(agentHtml));
      const h = `<p class="empty">${esc(t.agHint)}</p>` + (shown.length ? shown.map(tm => {
        const lines = bound(tm);
        return `<h3 class="sec">${esc(tm.global ? t.agGlobal : tm.name)} <span class="n">${tm.agents.length}</span></h3>`
          + panel(tm.agents.map(agentHtml), t.agNone)
          + (lines.length ? `<p class="cnt">${esc(t.agLines)} ${lines.length}</p>${panel(lines.map(invHtml))}` : '');
      }).join('') : `<p class="empty">${esc(t.none)}</p>`);
      views.push(['ag', t.ag, agentRows.length, h]);
    }
    // 아티팩트
    if (cfg.artifacts) {
      let h = '';
      if (cfg.artifacts.file) h += `<h3 class="sec">${esc(t.links)} <span class="n">${arts.length}</span></h3>${panel(arts.map(artHtml))}`;
      if (cfg.artifacts.outputsDir) h += `<h3 class="sec">${esc(t.outputs)} <span class="n">${outs.length}</span></h3>${panel(outs.map(outHtml))}`;
      views.push(['art', t.art, arts.length + outs.length, h]);
    }
    // 팁
    if (cfg.tipType) views.push(['tip', t.tip, tips.length, panel(tips.map(r => row(r)))]);
    // 기록(타입별)
    const others = recs.filter(r => r.type !== cfg.tipType);
    views.push(['rec', t.rec, others.length, cfg.types.filter(ty => ty !== cfg.tipType).map(ty => {
      const items = others.filter(r => r.type === ty);
      return `<h3 class="sec">${esc(ty)} <span class="n">${items.length}</span></h3>${panel(items.map(r => row(r)))}`;
    }).join('')]);
    // 태그·프로젝트
    const tally = (pick) => { const m = new Map(); for (const r of recs) for (const v of pick(r)) m.set(v, (m.get(v) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); };
    const chip = (k, v, n) => `<button type="button" class="chip-f" data-k="${k}" data-val="${esc(v)}">${esc(v)} <span class="n">${n}</span></button>`;
    const projs = tally(r => (r.project ? [r.project] : []));
    const tags = tally(r => r.tags);
    // 칩이 많으면 앞쪽(많이 쓴 순)만 펼치고 나머지는 접는다 — 목록이 칩에 밀려 화면 밖으로 나가지 않게.
    const chipGroup = (k, list) => {
      const head = list.slice(0, CHIP_SHOWN).map(([v, n]) => chip(k, v, n)).join('');
      const rest = list.slice(CHIP_SHOWN);
      return `<div class="filters">${head}</div>` + (rest.length
        ? `<details class="more"><summary>${esc(t.moreChips.replace('{n}', rest.length))}</summary><div class="filters">${rest.map(([v, n]) => chip(k, v, n)).join('')}</div></details>` : '');
    };
    views.push(['tag', t.tag, tags.length + projs.length,
      `<div class="filters"><button type="button" class="chip-f on" data-k="all">${esc(t.all)}</button></div>`
      + (projs.length ? `<h3 class="sec">${esc(t.projects)}</h3>${chipGroup('proj', projs)}` : '')
      + (tags.length ? `<h3 class="sec">${esc(t.tags)}</h3>${chipGroup('tag', tags)}` : '')
      + `<p class="cnt" aria-live="polite">${esc(t.found.replace('{n}', recs.length))}</p>`
      + panel(recs.map(r => row(r)))]);
    // 형식 경고
    if (tg.warnings.length) {
      views.push(['warn', t.warn, tg.warnings.length, `<p class="empty">${esc(t.warnHint)}</p>` + panel(tg.warnings.map(w =>
        `<div class="warnrow"><code>${esc(w.path)}</code> — ${esc(t[w.why] || w.why)}${w.detail ? ` (${esc(w.detail)})` : ''}</div>`))]);
    }
    // 검색(전 항목을 미리 깔아 두고 페이지 JS가 가린다)
    const all = [...recs.map(r => row(r)), ...outs.filter(o => o.record).map(outHtml), ...live.map(todoHtml), ...invItems.map(invHtml), ...agentRows, ...arts.map(artHtml), ...outs.filter(o => !o.record).map(outHtml)];
    const searchView = `<div class="view" data-v="search" hidden><h2>${esc(t.searchPh)}</h2><p class="cnt" aria-live="polite" data-f="${esc(t.found)}"></p><p class="empty" hidden>${esc(t.noResult)}</p><div class="panel"><div class="list">${all.join('')}</div></div></div>`;

    const nav = views.map(([v, label, n, , alert]) => `<button type="button" class="navbtn${alert ? ' alert' : ''}" data-v="${v}"><span>${esc(label)}</span>${n == null ? '' : `<span class="n">${n}</span>`}</button>`).join('');
    const body = views.map(([v, label, , html]) => `<div class="view" data-v="${v}" hidden>${v === 'home' ? '' : `<h2>${esc(label)}</h2>`}${html}</div>`).join('');
    return `<section class="target" data-t="${esc(tg.name)}" hidden><nav aria-label="${esc(t.menu)}">${nav}</nav><main>${body}${searchView}</main></section>`;
  });

  const tabs = targets.map(tg => `<button type="button" class="tab" role="tab" data-t="${esc(tg.name)}">${esc(tg.name)}</button>`).join('');
  return `<!doctype html>
<html lang="${cfg.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<title>${esc(cfg.title)}</title>
<style>${CSS}</style>
</head>
<body>
<header class="top"><div class="top-in"><h1>${esc(cfg.title)}</h1><div class="tabs" role="tablist" aria-label="${esc(t.targets)}">${tabs}</div>
<input id="q" type="search" placeholder="${esc(t.searchPh)} ( / )" aria-label="${esc(t.searchPh)}" title="${esc(t.searchKey)}" autocomplete="off">
<span class="gen">${esc(t.generated)} ${esc(generatedAt)}</span></div></header>
${sections.join('\n')}
<p class="foot">${esc(t.viewOnly)}</p>
${templates.join('\n')}
<script>${JS}</script>
</body>
</html>
`;
}

// ---------- 명령 ----------
function resolveOut(root, cfg, outArg) {
  const expand = p => (p.startsWith('~') ? path.join(os.homedir(), p.slice(1)) : p);
  const out = path.resolve(expand(outArg || cfg.output || path.join(os.homedir(), '.claude', 'kb-dashboard', path.basename(path.resolve(root)) + '.html')));
  if (isInside(out, root)) fail(`output must be outside the repository (it would put a copy of your notes under version control): ${out}`);
  return out;
}

function openFile(file) {
  try {
    const [cmd, args] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', file]]
      : process.platform === 'darwin' ? ['open', [file]] : ['xdg-open', [file]];
    const p = spawn(cmd, args, { detached: true, stdio: 'ignore', windowsHide: true });
    p.on('error', () => {});
    p.unref();
  } catch { /* 열지 못해도 페이지는 만들어졌다 — 경로만 보고한다 */ }
}

function stamp() { const d = new Date(); return `${today()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; }

// ---------- 인벤토리 실물 대조 ----------
// 이 PC의 실물. probe는 저장소가 여러 개여도 한 번만 부르도록 넘겨받을 수 있다.
export function gatherLive(root, cfg, { home, probed } = {}) {
  const repos = [root, ...((cfg.inventory && cfg.inventory.repos) || [])];
  return { host: os.hostname(), probe: probed || probe(), claude: readClaude(root, home), worktrees: worktrees(repos) };
}

const lower = s => String(s || '').toLowerCase();
// 각 인벤토리 줄에 scope·flags·liveInfo를 붙이고 PC 블록(미기록·스냅숏·개수)을 돌려준다. live가 null이면 날짜 판정만.
export function applyAssessment(targets, cfg, live, now = today(), nowDate = new Date()) {
  const inv = cfg.inventory;
  const pr = live && live.probe && live.probe.ok ? live.probe : null;
  const host = (pr && pr.host) || (live && live.host) || os.hostname();
  const byName = new Map();
  if (pr) for (const tk of pr.tasks) {
    if (tk.path === '\\') { byName.set(lower(tk.name), tk); byName.set(lower('\\' + tk.name), tk); }
    else byName.set(lower(tk.path + tk.name), tk);
  }
  const hookIds = new Set(live ? live.claude.hooks.map(h => h.id) : []);
  const recTasks = new Set(), recHooks = new Set();
  const off = v => [IK.ko.off, IK.en.off].includes(lower(v)) || v === IK.ko.off;
  for (const tg of targets) for (const it of tg.inventory) {
    it.flags = dateFlags(it, now, inv.warnDays, inv.waitDays);
    it.liveInfo = null;
    const mine = it.pc && lower(it.pc) === lower(host);
    it.scope = !it.pc ? 'none' : mine ? 'this' : 'other';
    const m = String(it.live || '').match(/^(task|hook):(.+)$/i);
    if (!m || !live || (it.pc && !mine)) continue;
    if (lower(m[1]) === 'task') {
      if (!pr) continue;
      recTasks.add(lower(m[2]));
      const tk = byName.get(lower(m[2]));
      if (tk) { recTasks.add(lower(tk.name)); it.liveInfo = { last: tk.last, next: tk.next, result: tk.result }; }
      if (!off(it.check)) it.flags.push(...judgeTask(tk, { everyHours: parseEvery(it.every), addedDate: it.added, now: nowDate }));
    } else {
      const id = 'hook:' + m[2];
      recHooks.add(id);
      if (!hookIds.has(id) && !off(it.check)) it.flags.push({ code: 'missing', level: 'alert' });
    }
  }
  const ignore = new Set((inv.ignore || []).map(lower));
  const unTasks = pr ? pr.tasks.filter(tk => isUserTask(tk, pr.host, pr.user) && !recTasks.has(lower(tk.name)) && !ignore.has(lower(tk.name)))
    .map(tk => ({ task: tk, flags: judgeTask(tk, { now: nowDate }) })) : [];
  const unHooks = live ? live.claude.hooks.filter(h => ['user', 'project', 'local'].includes(h.scope) && !recHooks.has(h.id) && !ignore.has(lower(h.id))) : [];
  const items = targets.flatMap(tg => tg.inventory);
  const lv = flags => (flags.some(f => f.level === 'alert') ? 'alert' : flags.some(f => f.level === 'warn') ? 'warn' : '');
  for (const it of items) it.level = lv(it.flags);
  return {
    host, probeOk: !!pr, probeWhy: !live ? 'off' : pr ? '' : (live.probe && live.probe.why) || 'run',
    unrecorded: { tasks: unTasks, hooks: unHooks },
    snapshot: {
      env: pr ? pr.env : [], run: pr ? pr.run : [], startup: pr ? pr.startup : [],
      mcp: live ? live.claude.mcp : [], plugins: live ? live.claude.plugins : [], marketplaces: live ? live.claude.marketplaces : [],
      channel: live ? live.claude.channel : '', pluginHooks: live ? live.claude.hooks.filter(h => h.scope.startsWith('plugin:')) : [],
      worktrees: live ? live.worktrees : [],
    },
    counts: {
      alert: items.filter(i => i.level === 'alert').length + unTasks.filter(u => lv(u.flags) === 'alert').length,
      warn: items.filter(i => i.level === 'warn').length,
      unrecorded: unTasks.length + unHooks.length,
    },
  };
}

function assess(root, cfg, targets, { noProbe, live, probed } = {}) {
  if (!cfg.inventory) return null;
  const L = live !== undefined ? live : (noProbe || cfg.inventory.probe === false ? null : gatherLive(root, cfg, { probed }));
  return applyAssessment(targets, cfg, L);
}

export function build({ root, config, out, json, open, noProbe, live, home }) {
  const cfg = loadConfig(root, config);
  const targets = collect(root, cfg);
  const pc = assess(root, cfg, targets, { noProbe, live });
  const teams = gatherAgents(root, cfg, home);
  if (json) return { text: JSON.stringify({ title: cfg.title, lang: cfg.lang, targets, pc, teams }, null, 2) };
  const file = resolveOut(root, cfg, out);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buildHtml(targets, cfg, stamp(), pc, teams));
  const sum = k => targets.reduce((n, t) => n + counts(t)[k], 0);
  if (open) openFile(file);
  const tips = cfg.tipType ? targets.reduce((n, t) => n + t.records.filter(r => r.type === cfg.tipType).length, 0) : 0;
  const inv = pc ? ` inventory=${sum('inventory')} alerts=${pc.counts.alert} unrecorded=${pc.counts.unrecorded}` : '';
  const ag = teams ? ` agents=${teams.reduce((n, tm) => n + tm.agents.length, 0)} teams=${teams.filter(tm => tm.agents.length).length}` : '';
  return { text: `OK ${file} records=${sum('records')} todos=${sum('todos')} artifacts=${sum('artifacts')} outputs=${sum('outputs')} tips=${tips} warnings=${sum('warnings')}${inv}${ag}`, file };
}

// 수준이 매겨진 줄과 미기록 후보 — 스킬의 「인벤토리」 절차가 쓴다.
export function inventoryReport({ root, config, json, live }) {
  const cfg = loadConfig(root, config);
  if (!cfg.inventory) fail('config "inventory.file" is not set');
  const targets = collect(root, cfg);
  const pc = assess(root, cfg, targets, { live });
  const flagged = targets.flatMap(tg => tg.inventory.filter(i => i.level).map(i => ({ target: tg.name, title: i.title, kind: i.kind, level: i.level, flags: i.flags.map(f => f.code), live: i.live })));
  const out = {
    host: pc.host, probeOk: pc.probeOk, probeWhy: pc.probeWhy, flagged,
    unrecorded: {
      tasks: pc.unrecorded.tasks.map(u => ({ name: u.task.name, live: 'task:' + u.task.name, every: everyOfTask(u.task), flags: u.flags.map(f => f.code), exe: baseName(u.task.exe), file: u.task.file })),
      hooks: pc.unrecorded.hooks.map(h => ({ id: h.id, label: h.label })),
    },
  };
  if (json) return { text: JSON.stringify(out, null, 2), data: out };
  const lines = [`inventory ${out.host} probe=${out.probeOk ? 'ok' : out.probeWhy} flagged=${flagged.length} unrecorded=${out.unrecorded.tasks.length + out.unrecorded.hooks.length}`];
  for (const f of flagged) lines.push(`- [${f.level}] ${f.target}: ${f.title} (${f.flags.join(', ')})`);
  for (const u of out.unrecorded.tasks) lines.push(`- [unrecorded] ${u.live}${u.flags.length ? ` (${u.flags.join(', ')})` : ''}`);
  for (const h of out.unrecorded.hooks) lines.push(`- [unrecorded] ${h.id}`);
  return { text: lines.join('\n'), data: out };
}

// ---------- 세션 시작 점검(옵트인 — watch.json에 등록한 저장소만, 하루 1회) ----------
const stateDir = () => process.env.KB_DASHBOARD_HOME || path.join(os.homedir(), '.claude', 'kb-dashboard');
const watchFile = () => path.join(stateDir(), 'watch.json');
const readWatch = () => { try { const j = JSON.parse(readText(watchFile())); return { roots: Array.isArray(j.roots) ? j.roots : [], last: j.last || '' }; } catch { return null; } };
const writeWatch = w => { fs.mkdirSync(stateDir(), { recursive: true }); fs.writeFileSync(watchFile(), JSON.stringify(w, null, 2) + '\n'); };
const slash = p => path.resolve(p).replace(/\\/g, '/');

export function watchOn(root) {
  loadConfig(root); // 설정이 없으면 등록하지 않는다
  const w = readWatch() || { roots: [], last: '' };
  const r = slash(root);
  if (!w.roots.some(x => lower(x) === lower(r))) w.roots.push(r);
  writeWatch(w);
  return { text: `OK watch on ${r} (roots=${w.roots.length}) ${watchFile()}` };
}
export function watchOff(root) {
  const w = readWatch();
  if (!w) return { text: `OK watch off (no ${watchFile()})` };
  const r = slash(root);
  w.roots = w.roots.filter(x => lower(x) !== lower(r));
  if (w.roots.length) writeWatch(w); else fs.rmSync(watchFile(), { force: true });
  return { text: `OK watch off ${r} (roots=${w.roots.length})` };
}
export function watchStatus() {
  const w = readWatch();
  return { text: JSON.stringify({ file: watchFile(), on: !!(w && w.roots.length), roots: w ? w.roots : [], last: w ? w.last : '' }, null, 2) };
}

const STOP = new Set(['failed', 'stale', 'noExe', 'noScript', 'disabled', 'missing']);
export function watch({ live, now = today() } = {}) {
  try {
    const w = readWatch();
    if (!w || !w.roots.length || w.last === now) return '';
    w.last = now;
    writeWatch(w);
    const parts = [];
    let lang = 'ko';
    let probed = null;
    for (const root of w.roots) {
      try {
        const cfg = loadConfig(root);
        lang = cfg.lang;
        const t = T[cfg.lang];
        if (!cfg.inventory) continue;
        const targets = collect(root, cfg);
        if (live === undefined && !probed && cfg.inventory.probe !== false) probed = probe();
        const pc = assess(root, cfg, targets, { live, probed: probed || undefined });
        const items = targets.flatMap(tg => tg.inventory);
        const stop = [...items.filter(i => i.flags.some(f => STOP.has(f.code))).map(i => i.title),
          ...pc.unrecorded.tasks.filter(u => u.flags.some(f => STOP.has(f.code))).map(u => u.task.name)];
        const over = items.filter(i => i.flags.some(f => f.code === 'overdue')).map(i => i.title);
        const soon = items.filter(i => i.flags.some(f => f.code === 'soon' && f.days <= 7)).map(i => i.title);
        const seg = [];
        const fmt = (label, list) => `${label} ${list.length}(${list.slice(0, 5).join(', ')}${list.length > 5 ? ', …' : ''})`;
        if (stop.length) seg.push(fmt(t.wStop, stop));
        if (over.length) seg.push(fmt(t.wOver, over));
        if (soon.length) seg.push(fmt(t.wSoon, soon));
        if (!pc.probeOk && pc.probeWhy !== 'os' && pc.probeWhy !== 'off') seg.push(`${t.wFail}(${pc.probeWhy})`);
        if (seg.length) parts.push(`${cfg.title}: ${seg.join(' · ')}`);
      } catch (e) { parts.push(`${root}: ${T[lang].wFail}(${String(e.message || e).slice(0, 80)})`); }
    }
    if (!parts.length) return '';
    return JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: `[kb-dashboard] ${parts.join(' / ')} — ${T[lang].wTail}` } });
  } catch { return ''; }
}

export function check({ root, config }) {
  const cfg = loadConfig(root, config);
  const missing = cfg.targets.filter(t => !isDir(path.join(root, t)));
  const targets = collect(root, cfg);
  return { text: JSON.stringify({ ok: true, lang: cfg.lang, missingTargets: missing, targets: targets.map(t => ({ ...counts(t), tips: cfg.tipType ? t.records.filter(r => r.type === cfg.tipType).length : 0, warningList: t.warnings })) }, null, 2) };
}

// ---------- selftest: 임시 폴더에 픽스처를 만들고 지운다(대상 저장소에 쓰지 않는다) ----------
export function selftest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-dashboard-'));
  const root = path.join(tmp, 'repo');
  let n = 0;
  const ok = (cond, name) => { if (!cond) throw new Fail('selftest FAIL: ' + name, 1); n++; };
  const throws = (fn, name) => { let t = false; try { fn(); } catch (e) { t = e instanceof Fail; } ok(t, name); };
  const w = (rel, text) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
  try {
    const cfgObj = {
      title: 'fixture', lang: 'ko', targets: ['a', 'b', 'missing'], types: ['note', 'tip'], tipType: 'tip',
      todo: { file: 'todo.md', states: ['할일', '진행중', '보류', '완료'], done: '완료', dueKey: '기한', archiveDir: 'old' },
      artifacts: { file: 'artifacts.md', outputsDir: 'out' }, exclude: ['skipme', 'README.md'],
    };
    w('.claude/kb-dashboard.json', JSON.stringify(cfgObj));
    w('a/notes/one.md', '---\ntype: note\nproject: p1   # comment\ntags: [alpha, "beta"]\ncreated: 2026-01-01\nupdated: 2026-01-02\n---\n# One\n\n<script>alert(1)</script>\n\n- item\n  - nested\n\n| h1 | h2 |\n| --- | --- |\n| c1 | c2 |\n\n[bad](javascript:alert(1)) [good](https://example.com/x)\n');
    w('a/tips/t.md', '---\r\ntype: tip\r\ntags: [alpha]\r\nupdated: 2026-02-01\r\n---\r\n# Tip one\r\n\r\nbody\r\n');
    w('a/nofm.md', '# no frontmatter\n');
    w('a/other.md', '---\ntype: unknown\n---\nx\n');
    w('a/skipme/x.md', '---\ntype: note\n---\nskip\n');
    w('a/README.md', 'skip\n');
    w('a/todo.md', '---\ntype: todo\nupdated: 2026-01-01\n---\n# todo\n<!-- 형식: - [상태] one-line example -->\n<!-- 형식:\n- [상태] example closing a comment -->\n- [할일] first — 기한:2000-01-01 · 등록:2026-01-01\n- [진행중] second — 현황:a · b · c\n- [완료] third — 기한:2000-01-01\n- [이상] fourth\n- [보류] fifth — 기한:2999-12-31\n');
    w('a/old/done-2026.md', '---\ntype: todo\n---\n- [완료] archived one\n');
    w('a/out/2026-03-01-report.md', '# report\ntext\n');
    w('a/out/2026-03-02-page.html', '<html></html>');
    w('b/n.md', '---\ntype: note\n---\nB note\n');

    // 파싱
    const fm = parseFrontmatter(fs.readFileSync(path.join(root, 'a/notes/one.md'), 'utf8')).fm;
    ok(Array.isArray(fm.tags) && fm.tags.join() === 'alpha,beta' && fm.project === 'p1', 'frontmatter array, quotes, comment');
    const tc = cfgObj.todo;
    const t1 = parseTodoLine('- [할일] first — 기한:2000-01-01 · 등록:2026-01-01', tc);
    ok(t1.overdue && t1.fields.length === 2 && t1.title === 'first', 'todo overdue');
    ok(!parseTodoLine('- [완료] third — 기한:2000-01-01', tc).overdue, 'done is never overdue');
    ok(!parseTodoLine('- [보류] fifth — 기한:2999-12-31', tc).overdue, 'future due is not overdue');
    ok(parseTodoLine('- [이상] fourth', tc).known === false, 'unknown state flagged');
    ok(parseTodoLine('- [진행중] second — 현황:a · b · c', tc).fields[0][1] === 'a · b · c', 'separator inside a value is kept');
    ok(parseTodoLine('plain line', tc) === null, 'non-todo line ignored');

    // 렌더러
    const md = renderMarkdown('<script>alert(1)</script>\n\n[bad](javascript:alert(1)) [good](https://example.com/x)\n\n```\n<b>\n```\n');
    ok(!md.includes('<script') && md.includes('&lt;script&gt;'), 'renderer escapes raw HTML');
    ok(!/href="javascript:/i.test(md) && md.includes('href="https://example.com/x"'), 'renderer links only http(s)');
    ok(md.includes('<pre><code>&lt;b&gt;'), 'code fence escaped');
    ok(/<ul><li>a\n?<ul><li>b/.test(renderMarkdown('- a\n  - b\n').replace(/\n/g, '')), 'nested list');

    // 스캔
    const cfg = loadConfig(root);
    const targets = collect(root, cfg);
    ok(targets.length === 2 && targets[0].name === 'a' && targets[1].name === 'b', 'only existing targets become tabs');
    const A = targets[0];
    ok(A.records.length === 2, 'records: classified files only (exclude, todo, artifacts, outputs, archive left out)');
    ok(A.warnings.some(x => x.why === 'noFm') && A.warnings.some(x => x.why === 'badType') && A.warnings.some(x => x.why === 'badState'), 'format warnings');
    ok(A.todos.filter(x => !x.archived).length === 5 && A.todos.filter(x => x.archived).length === 1, 'todos and archive');
    ok(A.outputs.length === 2 && A.outputs.some(o => o.record) && A.outputs.some(o => !o.record && o.href.startsWith('file:///')), 'outputs');

    // 아티팩트 기록
    const add = extra => addArtifact({ root, cfg, target: 'a', url: 'https://claude.ai/artifact/abc', title: 'My — page', ...extra });
    const r1 = add({ purpose: 'demo · x', project: 'p1' });
    ok(r1.status === 'OK', 'add-artifact creates the file');
    ok(add({}).status === 'EXISTS', 'duplicate URL is not added twice');
    const back = parseArtifactLine(fs.readFileSync(r1.file, 'utf8').split('\n').find(l => l.startsWith('- ')));
    ok(back && back.url === 'https://claude.ai/artifact/abc' && back.title === 'My - page' && back.project === 'p1' && back.purpose === 'demo / x', 'artifact line round trip');
    ok(addArtifact({ root, cfg, target: 'a', url: 'https://example.com/2', title: 'two' }).status === 'OK'
      && collect(root, cfg)[0].artifacts.length === 2, 'second artifact appended and scanned');
    throws(() => addArtifact({ root, cfg, target: 'a', url: 'javascript:alert(1)', title: 'x' }), 'javascript: URL rejected');
    throws(() => addArtifact({ root, cfg, target: 'a', url: 'http://example.com', title: 'x' }), 'non-https URL rejected');
    throws(() => addArtifact({ root, cfg, target: 'zzz', url: 'https://example.com/3', title: 'x' }), 'unknown target rejected');

    // 출력 위치
    throws(() => build({ root, out: path.join(root, 'dash.html') }), 'output inside the repository rejected');
    throws(() => loadConfig(root, path.join(root, 'nope.json')), 'missing config rejected');

    // HTML
    const outFile = path.join(tmp, 'out', 'dash.html');
    const res = build({ root, out: outFile });
    ok(res.text.startsWith('OK ') && isFile(outFile), 'build writes the page');
    const html = fs.readFileSync(outFile, 'utf8');
    ok((html.match(/<script/g) || []).length === 1, 'exactly one script block (note bodies cannot add one)');
    ok(!/<link\b|@import|\bsrc=|url\(/i.test(html), 'no external resources');
    ok(!/href="javascript:/i.test(html), 'no javascript: links');
    ok(html.includes('data-t="a"') && html.includes('data-t="b"') && !html.includes('data-t="missing"'), 'tabs');
    ok(html.includes('https://claude.ai/artifact/abc') && html.includes('Tip one') && html.includes('archived one'), 'content present');
    const hrefs = [...html.matchAll(/href="([^"]*)"/g)].map(m => m[1]);
    ok(hrefs.length > 0 && hrefs.every(h => /^(https?:\/\/|file:\/\/\/)/.test(h)), 'every link is http(s) or a local output file');
    fs.writeFileSync(path.join(root, '.claude/kb-dashboard.json'), JSON.stringify({ ...cfgObj, lang: 'en' }));
    build({ root, out: outFile });
    ok(fs.readFileSync(outFile, 'utf8').includes(T.en.recentChange), 'English UI when lang is en');
    ok(Object.keys(T.ko).sort().join() === Object.keys(T.en).sort().join() && Object.keys(AK.ko).sort().join() === Object.keys(AK.en).sort().join(), 'ko and en string tables have the same keys');

    // 대상이 없는 저장소(루트 하나)
    w('.claude/kb-dashboard.json', JSON.stringify({ lang: 'en', targets: [], types: ['note'] }));
    w('root-note.md', '---\ntype: note\n---\nroot\n');
    const flat = collect(root, loadConfig(root));
    ok(flat.length === 1 && flat[0].records.some(r => r.path === 'root-note.md'), 'empty targets: the repository root is the single target');
    ok(build({ root, out: outFile }).text.startsWith('OK '), 'minimal config builds');
    ok(!fs.readFileSync(outFile, 'utf8').includes('data-v="inv"'), 'no inventory view without inventory config');

    // 인벤토리 — 실물은 주입한다(실제 조회를 부르지 않는다)
    const icfg = { ...cfgObj, targets: ['a'], inventory: { file: 'inv.md' }, todo: { ...cfgObj.todo, sinceKey: '대기' } };
    w('.claude/kb-dashboard.json', JSON.stringify(icfg));
    w('a/inv.md', '---\ntype: inventory\nupdated: 2026-01-01\n---\n# inv\n<!-- 형식: - 이름 — 종류:… -->\n'
      + '- IP 알림 — 종류:예약작업 · PC:PCX · 실물:task:ip-watch · 주기:매일 · 등록:2026-01-01\n'
      + '- 배포 토큰 — 종류:만료 · 만료:2000-01-01 · 위치:금고\n'
      + '- 집 백업 — 종류:예약작업 · PC:OTHERPC · 실물:task:backup\n'
      + '- 형식 틀린 줄\n');
    w('a/todo.md', '---\ntype: todo\n---\n- [진행중] 회신 — 대기:2000-01-01 · 등록:2026-01-01\n');
    const it1 = parseInventoryLine('- IP 알림 — 종류:예약작업 · PC:PCX · 실물:task:ip-watch · 주기:매일');
    ok(it1 && it1.kind === '예약작업' && it1.pc === 'PCX' && it1.live === 'task:ip-watch' && it1.every === '매일', 'inventory line parsed');
    ok(parseInventoryLine('- x — kind:alert · pc:h · live:hook:user/Stop/*').live === 'hook:user/Stop/*', 'english inventory keys');
    ok(parseInventoryLine('- 종류 없음 — PC:x') === null, 'line without kind is not an inventory line');
    const ic = loadConfig(root);
    const iT = collect(root, ic);
    ok(iT[0].inventory.length === 3 && iT[0].warnings.some(x => x.why === 'badInv'), 'inventory scanned, bad line warned');
    ok(!iT[0].records.some(r => r.path.endsWith('inv.md')), 'inventory file is not a record');
    ok(iT[0].todos[0].waitDays > 0, 'todo wait days');
    const fakeTask = (name, extra) => ({ path: '\\', name, state: 'Ready', author: 'PCX\\me', last: new Date().toISOString().slice(0, 19), next: '', result: 0, exe: 'C:\\Windows\\System32\\cmd.exe', file: '', triggers: ['MSFT_TaskDailyTrigger'], rep: '', ...extra });
    const fakeLive = {
      host: 'PCX',
      probe: { ok: true, host: 'PCX', user: 'me', env: ['MY_TOKEN_NAME'], run: [], startup: [], tasks: [
        fakeTask('ip-watch', { result: 0x80070002, exe: 'C:\\Program Files\\WindowsApps\\Microsoft.PowerShell_7.6.6.0_x64__8wekyb3d8bbwe\\pwsh.exe' }),
        fakeTask('my-unrecorded'),
        fakeTask('VendorUpdate', { author: 'Vendor Inc.' }),
      ] },
      claude: { hooks: [{ scope: 'user', event: 'Stop', matcher: '*', label: 'node x.mjs', id: 'hook:user/Stop/*' }, { scope: 'plugin:p@m', event: 'Stop', matcher: '*', label: 'node y.mjs', id: 'hook:plugin:p@m/Stop/*' }],
        plugins: ['p@m'], marketplaces: ['m'], channel: 'latest', mcp: ['srv'] },
      worktrees: [],
    };
    const pcb = applyAssessment(collect(root, ic), ic, fakeLive);
    ok(pcb.unrecorded.tasks.map(u => u.task.name).join() === 'my-unrecorded', 'unrecorded: user-made tasks only');
    ok(pcb.unrecorded.hooks.map(h => h.id).join() === 'hook:user/Stop/*', 'unrecorded hooks: plugin hooks left out');
    const ib = build({ root, out: outFile, live: fakeLive });
    ok(/ inventory=3 alerts=\d+ unrecorded=2$/.test(ib.text), 'build reports inventory counts: ' + ib.text);
    const ih = fs.readFileSync(outFile, 'utf8');
    ok(ih.includes('data-v="inv"') && ih.includes('0x80070002') && ih.includes(T.ko.fVersioned) && ih.includes('my-unrecorded') && ih.includes(T.ko.invOther), 'inventory view: failed, versioned, unrecorded, other PC');
    ok(ih.includes(T.ko.fOverdue.replace('{n}', '')) || /\d+일 경과/.test(ih), 'expiry overdue shown');
    ok((ih.match(/<script/g) || []).length === 1 && !/<link\b|@import|\bsrc=|url\(/i.test(ih), 'inventory page stays self-contained');
    // 값 누출 없음 — 실제 readClaude로 임시 홈을 읽는다
    const fh = path.join(tmp, 'home');
    fs.mkdirSync(path.join(fh, '.claude'), { recursive: true });
    fs.writeFileSync(path.join(fh, '.claude.json'), JSON.stringify({ mcpServers: { srv: { command: 'x', env: { KEY: 'SECRET-VALUE-123' } } } }));
    fs.writeFileSync(path.join(fh, '.claude', 'settings.json'), JSON.stringify({ hooks: { Stop: [{ hooks: [{ type: 'command', command: 'node C:/x/run.mjs --token SECRET-VALUE-123' }] }] } }));
    const rc = readClaude(root, fh);
    ok(rc.mcp.includes('srv') && rc.hooks[0].label === 'node run.mjs', 'readClaude: names only');
    build({ root, out: outFile, live: { ...fakeLive, claude: rc } });
    const sh = fs.readFileSync(outFile, 'utf8');
    ok(sh.includes('srv') && !sh.includes('SECRET-VALUE-123'), 'no secret values in the page');
    // 판정 함수
    ok(judgeTask(null)[0].code === 'missing', 'missing task');
    ok(judgeTask(fakeTask('s', { last: '2000-01-01T00:00:00' }), { everyHours: 24 }).some(f => f.code === 'stale'), 'stale task');
    ok(!judgeTask(fakeTask('r', { result: 0x41301 })).some(f => f.code === 'failed'), 'running is not a failure');
    ok(parseEvery('2분') === 2 / 60 && parseEvery('매일') === 24 && parseEvery('부팅') === null && parseEvery('3d') === 72, 'every parsing');
    ok(everyOfTask({ rep: 'PT1H' }) === 1 && everyOfTask({ rep: '', triggers: ['MSFT_TaskWeeklyTrigger'] }) === 168, 'every of task');
    // 등록
    const ai = extra => addInventory({ root, cfg: ic, target: 'a', title: '새 작업', kind: '예약작업', pc: 'PCX', live: 'task:my-unrecorded', ...extra });
    ok(ai({ fields: ['주기:매일'] }).status === 'OK', 'add-inventory appends');
    ok(ai({}).status === 'EXISTS', 'same live id on the same PC is not added twice');
    const backI = parseInventoryLine(fs.readFileSync(path.join(root, 'a/inv.md'), 'utf8').split(/\r?\n/).filter(l => l.startsWith('- ')).pop());
    ok(backI && backI.live === 'task:my-unrecorded' && backI.every === '매일' && /^\d{4}-/.test(backI.added), 'inventory line round trip');
    throws(() => ai({ live: 'task:z', fields: ['만료:내년'] }), 'expiry without a date rejected');
    throws(() => addInventory({ root, cfg: ic, target: 'zzz', title: 'x', kind: 'k' }), 'unknown target rejected (inventory)');
    ok(applyAssessment(collect(root, ic), ic, fakeLive).unrecorded.tasks.length === 0, 'recorded task leaves the unrecorded list');
    // 세션 시작 점검
    const prevHome = process.env.KB_DASHBOARD_HOME;
    process.env.KB_DASHBOARD_HOME = path.join(tmp, 'state');
    try {
      ok(watch({ live: fakeLive }) === '', 'watch: silent without watch.json');
      watchOn(root);
      const w1 = watch({ live: fakeLive, now: '2030-01-01' });
      ok(w1.includes('additionalContext') && w1.includes('IP 알림'), 'watch reports a stopped task');
      ok(watch({ live: fakeLive, now: '2030-01-01' }) === '', 'watch runs once a day');
      watchOff(root);
      ok(!isFile(path.join(tmp, 'state', 'watch.json')), 'watch-off removes the state file when empty');
    } finally { if (prevHome == null) delete process.env.KB_DASHBOARD_HOME; else process.env.KB_DASHBOARD_HOME = prevHome; }
    // 직원 — 머리말만 읽는다(본문은 페이지에 가지 않는다)
    const am = parseAgentMeta('---\nname: a1\ndescription: "역할: 조사 #1 담당"\nmodel: opus  # 주석\neffort: high\ntools: Read\n---\nBODY-SECRET-PROMPT\n');
    ok(am.name === 'a1' && am.description === '역할: 조사 #1 담당' && am.model === 'opus' && am.effort === 'high', 'agent meta: quoted description keeps colon and #, comment stripped from model');
    ok(parseAgentMeta('---\nname: b\ndescription: >\n  first\n  second\nmodel: sonnet\n---\n').description === 'first second', 'agent meta: block scalar joined');
    ok(parseAgentMeta('# no frontmatter\n') === null, 'agent meta: no frontmatter is not an agent');
    ok(!ih.includes('data-v="ag"'), 'no agents view without agents config');
    const teamA = path.join(tmp, 'teamA');
    const wa = (rel, text) => { const f = path.join(teamA, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
    wa('.claude/agents/x.md', '---\nname: x-agent\ndescription: does x\nmodel: sonnet\neffort: medium\n---\nBODY-SECRET-PROMPT\n');
    wa('.claude/agents/sub/y.md', '---\nname: y-agent\ndescription: does y\n---\nbody\n');
    wa('.claude/agents/README.md', 'not an agent\n');
    fs.mkdirSync(path.join(fh, '.claude', 'agents'), { recursive: true });
    fs.writeFileSync(path.join(fh, '.claude', 'agents', 'g.md'), '---\nname: g-agent\ndescription: global one\nmodel: opus\n---\nbody\n');
    w('.claude/kb-dashboard.json', JSON.stringify({ ...icfg, agents: { repos: [teamA, path.join(tmp, 'no-such-repo')] } }));
    fs.appendFileSync(path.join(root, 'a/inv.md'), '- 팀 회차 — 종류:수동회차 · 프로젝트:teamA · 등록:2026-01-01\n');
    const ac = loadConfig(root);
    const tms = gatherAgents(root, ac, fh);
    const tA = tms.find(x => x.name === 'teamA');
    const tG = tms.find(x => x.global);
    ok(tA && tA.agents.map(a => a.name).join() === 'x-agent,y-agent' && tG.agents.map(a => a.name).join() === 'g-agent' && !tms.some(x => x.name === 'no-such-repo'), 'agents: subfolders read, README left out, missing repo skipped, global team');
    ok(!JSON.stringify(tms).includes('BODY-SECRET-PROMPT'), 'agent body is not read into the result');
    const ab = build({ root, out: outFile, live: fakeLive, home: fh });
    ok(/ agents=3 teams=2$/.test(ab.text), 'build reports agent counts: ' + ab.text);
    const ah = fs.readFileSync(outFile, 'utf8');
    const agView = ah.slice(ah.indexOf('<div class="view" data-v="ag"'), ah.indexOf('<div class="view" data-v="art"'));
    ok(agView.includes('x-agent') && agView.includes('does y') && agView.includes('g-agent') && agView.includes(T.ko.agGlobal), 'agents view: repo team and global team');
    ok(agView.includes('팀 회차') && !agView.includes('IP 알림'), 'agents view: only lines with a matching project field are bound');
    ok(!ah.includes('BODY-SECRET-PROMPT') && (ah.match(/<script/g) || []).length === 1 && !/<link\b|@import|\bsrc=|url\(/i.test(ah), 'agents page: no agent body, still self-contained');
    throws(() => { w('.claude/kb-dashboard.json', JSON.stringify({ ...icfg, agents: [] })); loadConfig(root); }, 'agents must be an object');
    ok(Object.keys(IK.ko).sort().join() === Object.keys(IK.en).sort().join(), 'inventory key tables match');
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
    if (k === 'open' || k === 'json') o[k] = true;
    else if (k === 'no-probe') o.noProbe = true;
    else if (k === 'field') { if (i + 1 >= argv.length) fail('missing value for --field'); (o.field = o.field || []).push(argv[++i]); }
    else { if (i + 1 >= argv.length) fail(`missing value for --${k}`); o[k] = argv[++i]; }
  }
  return o;
}

function main() {
  const cmd = process.argv[2];
  if (cmd === 'watch') return watch(); // 세션 시작 훅 — 인수를 받지 않고, 무슨 일이 있어도 조용히 끝난다
  const o = parseArgs(process.argv.slice(3));
  const needRoot = () => { if (!o.root) fail('--root <repository> is required'); const r = path.resolve(o.root); if (!isDir(r)) fail(`--root is not a folder: ${r}`); return r; };
  if (cmd === 'selftest') return selftest();
  if (cmd === 'build') return build({ root: needRoot(), config: o.config, out: o.out, json: o.json, open: o.open, noProbe: o.noProbe }).text;
  if (cmd === 'check') return check({ root: needRoot(), config: o.config }).text;
  if (cmd === 'inventory') return inventoryReport({ root: needRoot(), config: o.config, json: o.json }).text;
  if (cmd === 'add-artifact') {
    const root = needRoot();
    const r = addArtifact({ root, cfg: loadConfig(root, o.config), target: o.target, url: o.url, title: o.title, purpose: o.purpose, project: o.project });
    return `${r.status} ${r.file}`;
  }
  if (cmd === 'add-inventory') {
    const root = needRoot();
    const r = addInventory({ root, cfg: loadConfig(root, o.config), target: o.target, title: o.title, kind: o.kind, pc: o.pc, live: o.live, fields: o.field || [] });
    return `${r.status} ${r.file}`;
  }
  if (cmd === 'watch-on') return watchOn(needRoot()).text;
  if (cmd === 'watch-off') return watchOff(needRoot()).text;
  if (cmd === 'watch-status') return watchStatus().text;
  fail('usage: node kb-dashboard.mjs <build|check|inventory|add-artifact|add-inventory|watch|watch-on|watch-off|watch-status|selftest> --root <repository> [--config <file>] [--out <file>] [--open] [--json] [--no-probe]');
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try { const out = main(); if (out) console.log(out); } catch (e) {
    if (process.argv[2] === 'watch') process.exit(0);
    if (e instanceof Fail) { console.error(e.message); process.exit(e.code); }
    throw e;
  }
}
