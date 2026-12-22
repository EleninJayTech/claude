// inventory — 이 PC의 실물(예약 작업·hook·설정 이름)을 읽기 전용으로 모으고 판정한다. kb-dashboard.mjs가 쓴다.
// 원칙: 읽기만 한다 · 값(토큰·명령줄 인수·환경변수 값)을 꺼내지 않는다 · 외부 패키지 없음(Node 18+).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const toArr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const DAY_MS = 86400000;
const dayNum = s => { const m = String(s || '').match(/(\d{4})-(\d{2})-(\d{2})/); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY_MS : null; };
const SHELLS = /^(pwsh|powershell|cmd|node|python\w*|py|wscript|cscript|bash|wsl|claude)(\.exe)?$/i;
const OK_RESULTS = new Set([0, 0x41301, 0x41303, 0x41325]);
const VERSIONED = /\\WindowsApps\\[^\\]+_\d+(\.\d+)+_[^\\]*\\/i;

// 「주기」 표기 → 시간 수. 판정할 수 없는 값(로그온·부팅 등)은 null.
export function parseEvery(text) {
  const s = String(text || '').trim().toLowerCase();
  if (!s) return null;
  const fixed = { '매시': 1, '매일': 24, '매주': 168, '매월': 720, hourly: 1, daily: 24, weekly: 168, monthly: 720 };
  for (const [k, v] of Object.entries(fixed)) if (s.startsWith(k)) return v;
  const m = s.match(/^(\d+(?:\.\d+)?)\s*(분|시간|일|주|m|h|d|w)(?![a-z])/);
  if (!m) return null;
  const n = +m[1];
  return { '분': n / 60, m: n / 60, '시간': n, h: n, '일': n * 24, d: n * 24, '주': n * 168, w: n * 168 }[m[2]];
}

// 실물 작업의 주기(시간). 반복 간격(ISO 8601) → 매일·매주 트리거 → null.
export function everyOfTask(task) {
  const m = String((task && task.rep) || '').match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
  if (m && (m[1] || m[2] || m[3] || m[4])) {
    const h = (+m[1] || 0) * 24 + (+m[2] || 0) + (+m[3] || 0) / 60 + (+m[4] || 0) / 3600;
    if (h > 0) return h;
  }
  const tr = toArr(task && task.triggers).join(',');
  if (/DailyTrigger/.test(tr)) return 24;
  if (/WeeklyTrigger/.test(tr)) return 168;
  return null;
}

// 날짜 필드 판정 — 만료·종료·해제(날짜가 있을 때)는 경과/임박, 대기는 경과 일수.
export function dateFlags(item, now, warnDays = 30, waitDays = 14) {
  const out = [];
  const today = dayNum(now);
  for (const k of ['expires', 'ends', 'revert']) {
    const d = dayNum(item[k]);
    if (d == null || today == null) continue;
    if (d < today) out.push({ code: 'overdue', level: 'alert', days: today - d, field: k });
    else if (d - today <= warnDays) out.push({ code: 'soon', level: 'warn', days: d - today, field: k });
  }
  const s = dayNum(item.since);
  if (s != null && today != null && today - s >= waitDays) out.push({ code: 'waiting', level: 'warn', days: today - s, field: 'since' });
  return out;
}

const baseOf = p => String(p || '').replace(/"/g, '').split(/[\\/]/).pop();

// 사용자가 만든 작업인가 — 루트 폴더 + (Author가 <호스트>\<사용자> 이거나, Author가 비었고 실행 파일이 셸·인터프리터).
export function isUserTask(task, host, user) {
  if (!task || task.path !== '\\') return false;
  const author = String(task.author || '').trim().toLowerCase();
  if (host && user && author === `${host}\\${user}`.toLowerCase()) return true;
  return author === '' && SHELLS.test(baseOf(task.exe));
}

const expandWin = p => String(p || '').replace(/"/g, '').trim().replace(/%([^%]+)%/g, (all, k) => process.env[k] ?? all);
const lexists = p => { try { fs.lstatSync(p); return true; } catch { return false; } }; // existsSync는 실행 별칭에 false를 준다(실측)

export function judgeTask(task, { everyHours = null, addedDate = null, now = new Date() } = {}) {
  if (!task) return [{ code: 'missing', level: 'alert' }];
  const out = [];
  if (task.state === 'Disabled') out.push({ code: 'disabled', level: 'alert' });
  const r = Number(task.result) >>> 0;
  if (!OK_RESULTS.has(r)) out.push({ code: 'failed', level: 'alert', detail: '0x' + r.toString(16).toUpperCase() });
  const every = everyHours != null ? everyHours : everyOfTask(task);
  if (every) {
    const base = task.last ? Date.parse(task.last) : (dayNum(addedDate) != null ? dayNum(addedDate) * DAY_MS : NaN);
    if (!Number.isNaN(base)) {
      const hours = (now.getTime() - base) / 3600000;
      if (hours > Math.max(2 * every, 96)) out.push({ code: 'stale', level: 'alert', days: Math.floor(hours / 24) });
    }
  }
  const exe = expandWin(task.exe);
  if (exe && path.win32.isAbsolute(exe) && !lexists(exe)) out.push({ code: 'noExe', level: 'alert' });
  const file = expandWin(task.file);
  if (file && path.win32.isAbsolute(file) && !lexists(file)) out.push({ code: 'noScript', level: 'alert' });
  if (VERSIONED.test(exe)) out.push({ code: 'versioned', level: 'warn' });
  return out;
}

// 예약 작업·사용자 환경변수 이름·시작 앱 이름. Windows PowerShell 5.1로 부른다(pwsh에 기대지 않는다).
export function probe({ timeoutMs = 20000 } = {}) {
  if (process.platform !== 'win32') return { ok: false, why: 'os' };
  const ps = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  let r;
  try {
    r = spawnSync(ps, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(HERE, 'probe.ps1')],
      { encoding: 'utf8', windowsHide: true, timeout: timeoutMs });
  } catch { return { ok: false, why: 'run' }; }
  if (r.error || r.status !== 0) return { ok: false, why: 'run' };
  try {
    const line = String(r.stdout || '').trim().split(/\r?\n/).pop();
    const j = JSON.parse(Buffer.from(line, 'base64').toString('utf8'));
    const tasks = toArr(j.tasks).map(t => ({ ...t, triggers: toArr(t.triggers), result: Number(t.result) >>> 0 }));
    return { ok: true, host: String(j.host || ''), user: String(j.user || ''), tasks, env: toArr(j.env), run: toArr(j.run), startup: toArr(j.startup) };
  } catch { return { ok: false, why: 'parse' }; }
}

const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch { return null; } };

// 명령줄에서 이름만 — 첫 토큰의 파일 이름 + 스크립트 파일 이름. 인수 값은 꺼내지 않는다.
// src(스크립트 전체 경로)는 같은 이름의 다른 파일을 가르는 데만 쓰고 readClaude가 지운다 — 밖으로 내보내지 않는다.
function hookName(cmd) {
  const toks = String(cmd || '').match(/"[^"]*"|\S+/g) || [];
  if (!toks.length) return { label: '', file: '', src: '' };
  if (/[=(@;|&{}$]/.test(toks[0])) return { label: '(inline)', file: '', src: '' }; // 인라인 코드는 조각도 내보내지 않는다
  const first = baseOf(toks[0]).slice(0, 40);
  const src = toks.map(t => t.replace(/"/g, '')).find(t => /\.(ps1|mjs|cjs|js|py|sh|bat|cmd)$/i.test(t)) || '';
  const file = baseOf(src);
  return { label: file && file !== first ? `${first} ${file}` : first, file, src };
}

function hooksOf(obj, scope) {
  const out = [];
  const h = obj && obj.hooks;
  if (!h || typeof h !== 'object') return out;
  for (const [event, groups] of Object.entries(h)) {
    for (const g of toArr(groups)) {
      const matcher = (g && g.matcher) || '*';
      const list = toArr(g && g.hooks);
      for (const x of list.length ? list : [null]) out.push({ scope, event, matcher, ...hookName(x && x.command), id: `hook:${scope}/${event}/${matcher}` });
    }
  }
  return out;
}

// 같은 범위에 이름이 같은 다른 스크립트가 있으면 nth로 가른다(0, 1, …). 경로(src)는 여기서 지운다.
function numberScripts(hooks, home) {
  const seen = new Map();
  for (const h of hooks) {
    const p = h.src.replace(/^(~|\$HOME|\$\{HOME\}|\$env:USERPROFILE|%USERPROFILE%)(?=[\\/])/i, () => home).replace(/[\\/]+/g, '/').toLowerCase();
    delete h.src;
    if (!h.file) { h.nth = 0; continue; }
    const k = h.scope + '#' + h.file.toLowerCase();
    if (!seen.has(k)) seen.set(k, []);
    const list = seen.get(k);
    if (!list.includes(p)) list.push(p);
    h.nth = list.indexOf(p);
  }
  return hooks;
}

export function readClaude(root, home = os.homedir()) {
  const user = readJson(path.join(home, '.claude', 'settings.json')) || {};
  const hooks = [
    ...hooksOf(user, 'user'),
    ...hooksOf(readJson(path.join(root, '.claude', 'settings.json')), 'project'),
    ...hooksOf(readJson(path.join(root, '.claude', 'settings.local.json')), 'local'),
  ];
  const plugins = Object.entries(user.enabledPlugins || {}).filter(([, v]) => v).map(([k]) => k);
  for (const p of plugins) {
    const [name, market] = p.split('@');
    const dir = path.join(home, '.claude', 'plugins', 'cache', market || '', name || '');
    let vers = [];
    try { vers = fs.readdirSync(dir).map(v => path.join(dir, v)).filter(v => { try { return fs.statSync(v).isDirectory(); } catch { return false; } }); } catch { /* 없음 */ }
    vers.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
    if (vers[0]) hooks.push(...hooksOf(readJson(path.join(vers[0], 'hooks', 'hooks.json')), 'plugin:' + p));
  }
  const mcp = new Set();
  const cj = readJson(path.join(home, '.claude.json')) || {};
  for (const k of Object.keys(cj.mcpServers || {})) mcp.add(k);
  const norm = s => path.resolve(s).replace(/\\/g, '/').toLowerCase();
  for (const [p, v] of Object.entries(cj.projects || {})) if (v && norm(p) === norm(root)) for (const k of Object.keys(v.mcpServers || {})) mcp.add(k);
  for (const k of Object.keys((readJson(path.join(root, '.mcp.json')) || {}).mcpServers || {})) mcp.add(k);
  return {
    hooks: numberScripts(hooks, home), plugins,
    marketplaces: Object.keys(user.extraKnownMarketplaces || {}),
    channel: typeof user.autoUpdatesChannel === 'string' ? user.autoUpdatesChannel : '',
    mcp: [...mcp].sort(),
  };
}

const git = (args) => { try { const r = spawnSync('git', args, { encoding: 'utf8', windowsHide: true, timeout: 10000 }); return r.status === 0 ? r.stdout : null; } catch { return null; } };

// 본체를 뺀 작업 트리 목록. 없는 폴더·git이 아닌 폴더는 건너뛴다.
export function worktrees(repos) {
  const out = [];
  const seen = new Set();
  for (const repo of repos) {
    try { if (!fs.statSync(repo).isDirectory()) continue; } catch { continue; }
    const txt = git(['-C', repo, 'worktree', 'list', '--porcelain']);
    if (!txt) continue;
    const blocks = txt.replace(/\r/g, '').split('\n\n').map(b => b.trim()).filter(Boolean);
    for (const b of blocks.slice(1)) {
      const p = (b.match(/^worktree (.+)$/m) || [])[1];
      if (!p || seen.has(p.toLowerCase())) continue;
      seen.add(p.toLowerCase());
      const branch = ((b.match(/^branch (.+)$/m) || [])[1] || '').replace(/^refs\/heads\//, '');
      const last = (git(['-C', p, 'log', '-1', '--format=%cs']) || '').trim();
      out.push({ repo, path: p, branch, last });
    }
  }
  return out;
}
