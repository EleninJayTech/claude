// kb-dashboard 공유 모드 — PC 등록, 공유본 걸러내기, git 동기화. kb-dashboard.mjs가 부른다.
// 원칙: dashboard/ 밖을 커밋하지 않는다 · force를 쓰지 않는다 · 값을 출력하지 않는다.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

export const SHARE_SCHEMA = 1;
export const HIDE_KEYS = ['env', 'startup', 'mcp', 'plugins', 'worktrees', 'unrecorded', 'agents', 'skills'];
export const DEFAULT_HIDE = ['env', 'startup'];
// 동의를 받아야 올리는 구획 — PC가 등록된 뒤에 생겨서 `hide`에 없다는 것이 동의가 아니다. PC 파일의 `show`에 있어야 싣는다.
export const OPT_IN = ['skills'];
export function hiddenOf(pc) {
  const hide = Array.isArray(pc && pc.hide) ? pc.hide : DEFAULT_HIDE, show = Array.isArray(pc && pc.show) ? pc.show : [];
  return [...new Set([...hide, ...OPT_IN.filter(k => !show.includes(k))])];
}
const PC_KEYS = ['schema', 'pc', 'host', 'dir', 'kind', 'hide', 'show', 'registered', 'link', 'generatedAt', 'target', 'live', 'teams', 'skills'];

const baseOf = p => String(p || '').replace(/"/g, '').split(/[\\/]/).filter(Boolean).pop() || '';
const clone = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const lastLine = s => (String(s || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean).pop() || '').slice(0, 200);

// ---------- PC 이름 ----------
export function validPcName(s) {
  return typeof s === 'string' && s.length >= 1 && s.length <= 40 && s.trim() === s && !s.startsWith('.')
    && !/[.\s]$/.test(s) && !/[\\/<>:"|?*\x00-\x1f]/.test(s);
}

// ---------- git ----------
export function runGit(root, args, { timeout = 60000 } = {}) {
  let r;
  try {
    r = spawnSync('git', ['-C', root, ...args], {
      encoding: 'utf8', windowsHide: true, timeout,
      env: { ...process.env, GIT_TERMINAL_PROMPT: 'false', GCM_INTERACTIVE: 'false', GIT_EDITOR: 'true', LC_ALL: 'C', LANG: 'C' },
    });
  } catch (e) { return { ok: false, code: -1, out: '', err: String(e && e.message || e), timedOut: false }; }
  const timedOut = !!(r.error && r.error.code === 'ETIMEDOUT');
  const err = (r.stderr || '') + (r.error && !timedOut ? '\n' + String(r.error.message) : '');
  return { ok: r.status === 0, code: r.status, out: r.stdout || '', err, timedOut };
}

const NET1 = [/timed out/i, /Could not resolve host/i, /ssh: connect to host/i, /Failed to connect/i, /Connection refused/i, /Network is unreachable/i];
const AUTH = [/Authentication failed/i, /could not read Username/i, /could not read Password/i, /terminal prompts disabled/i,
  /Permission denied \(publickey/i, /Permission to .* denied/i, /error: 40[13]/i, /Invalid username or/i, /Repository not found/i, /access rights/i];
const CONFLICT = [/\[rejected\]/i, /non-fast-forward/i, /fetch first/i, /CONFLICT/, /could not apply/i, /Resolve all conflicts/i, /needs merge/i];
const NET2 = [/early EOF/i, /RPC failed/i];
export function classifyGit(err, timedOut) {
  if (timedOut) return 'network';
  const s = String(err || '');
  if (NET1.some(r => r.test(s))) return 'network';
  if (AUTH.some(r => r.test(s))) return 'auth';
  if (CONFLICT.some(r => r.test(s))) return 'conflict';
  if (NET2.some(r => r.test(s))) return 'network';
  return 'other';
}

export function getPcName(root) {
  const r = runGit(root, ['config', '--local', '--get', 'kb-dashboard.pc']);
  return r.ok ? r.out.trim() : '';
}
export function setPcName(root, name) {
  const r = runGit(root, ['config', '--local', 'kb-dashboard.pc', name]);
  if (!r.ok) throw new Error(`could not store the PC name in git config (${lastLine(r.err) || 'not a git repository'})`);
}

// ---------- PC 파일 ----------
export function readPcs(pcsDir) {
  let names;
  try { names = fs.readdirSync(pcsDir).filter(f => f.toLowerCase().endsWith('.json')); } catch { return []; }
  const good = [], bad = [];
  for (const f of names) {
    const file = path.join(pcsDir, f);
    try {
      const o = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, ''));
      if (o && o.schema === SHARE_SCHEMA && typeof o.pc === 'string' && o.pc === f.replace(/\.json$/i, '') && typeof o.dir === 'string') good.push(o);
      else bad.push({ bad: true, file });
    } catch { bad.push({ bad: true, file }); }
  }
  good.sort((a, b) => String(a.registered || '').localeCompare(String(b.registered || '')) || a.pc.localeCompare(b.pc));
  return [...good, ...bad];
}

export function writePc(pcsDir, obj) {
  fs.mkdirSync(pcsDir, { recursive: true });
  const out = {};
  for (const k of PC_KEYS) if (obj[k] !== undefined) out[k] = obj[k];
  const file = path.join(pcsDir, obj.pc + '.json');
  fs.writeFileSync(file, JSON.stringify(out, null, 1) + '\n');
  return file;
}

// ---------- 공유본 걸러내기 ----------
export function sanitize({ target, live, teams, skills = null }, hide = DEFAULT_HIDE) {
  const H = new Set(hide || []);
  const t = target ? {
    name: target.name,
    records: (target.records || []).map(r => ({ path: r.path, type: r.type, title: r.title, project: r.project, tags: clone(r.tags || []), updated: r.updated })),
    todos: clone(target.todos || []),
    artifacts: clone(target.artifacts || []),
    outputs: (target.outputs || []).map(o => ({ title: o.title, date: o.date, path: o.path })),
    inventory: clone(target.inventory || []),
    warnings: clone(target.warnings || []),
  } : null;
  let L = null;
  if (live) {
    const s = live.snapshot || {};
    const un = live.unrecorded || {};
    L = {
      host: live.host, probeOk: live.probeOk, probeWhy: live.probeWhy,
      unrecorded: H.has('unrecorded') ? { tasks: null, hooks: null } : {
        tasks: (un.tasks || []).map(u => ({ task: { name: u.task.name, exe: baseOf(u.task.exe), last: u.task.last || '', next: u.task.next || '' }, flags: clone(u.flags || []) })),
        hooks: (un.hooks || []).map(h => ({ id: h.id, label: h.label || '' })),
      },
      snapshot: {
        env: H.has('env') ? null : clone(s.env || []),
        run: H.has('startup') ? null : clone(s.run || []),
        startup: H.has('startup') ? null : clone(s.startup || []),
        mcp: H.has('mcp') ? null : clone(s.mcp || []),
        plugins: H.has('plugins') ? null : clone(s.plugins || []),
        marketplaces: H.has('plugins') ? null : clone(s.marketplaces || []),
        channel: H.has('plugins') ? '' : (s.channel || ''),
        pluginHooks: H.has('plugins') ? null : (s.pluginHooks || []).map(h => ({ id: h.id })),
        worktrees: H.has('worktrees') ? null : (s.worktrees || []).map(w => ({ path: `${baseOf(w.repo)}/${baseOf(w.path)}`, branch: w.branch || '', last: w.last || '' })),
      },
      counts: clone(live.counts || {}),
    };
  }
  // 직원을 빼기로 한 PC는 스킬도 뺀다 — 저장소 이름과 하는 일이 드러나는 것은 같은데, 그 결정을 할 때는 스킬 구획이 없었다.
  return { target: t, live: L, teams: H.has('agents') || !teams ? null : clone(teams), // 플러그인을 빼기로 한 PC는 플러그인 스킬도 뺀다 — 이름에 플러그인·마켓 이름이 들어 있다.
    skills: H.has('skills') || H.has('agents') || !skills ? null : clone(H.has('plugins') ? skills.filter(s => s.where !== 'plugin') : skills) };
}

function mapStrings(v, fn) {
  if (typeof v === 'string') return fn(v);
  if (Array.isArray(v)) return v.map(x => mapStrings(x, fn));
  if (v && typeof v === 'object') { const o = {}; for (const [k, x] of Object.entries(v)) o[k] = mapStrings(x, fn); return o; }
  return v;
}
function eachString(v, where, fn) {
  if (typeof v === 'string') { fn(v, where); return; }
  if (Array.isArray(v)) { v.forEach((x, i) => eachString(x, `${where}[${i}]`, fn)); return; }
  if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) eachString(x, where ? `${where}.${k}` : k, fn);
}

export function redact(value, patterns = []) {
  const res = (patterns || []).map((p, i) => {
    try { return new RegExp(p, 'gi'); } catch { throw new Error(`share.redact[${i}] is not a valid pattern`); }
  });
  if (!res.length) return clone(value);
  return mapStrings(value, s => res.reduce((acc, re) => acc.replace(re, '▒▒'), s));
}

const SECRETS = [
  ['github-token', /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})/],
  ['sk-key', /\bsk-[A-Za-z0-9_-]{20,}/],
  ['aws-key', /\bAKIA[0-9A-Z]{16}\b/],
  ['slack-token', /\bxox[abposr]-[A-Za-z0-9-]{10,}/],
  ['private-key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['jwt', /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/],
  ['labeled-secret', /(?:password|passwd|pwd|secret|token|api_key|비밀번호|암호|토큰)\s*[:=]\s*\S{6,}/i],
];
export function scanSecrets(value) {
  const out = [];
  eachString(value, '', (s, where) => { for (const [name, re] of SECRETS) if (re.test(s)) out.push({ where, pattern: name }); });
  return out;
}

export function reviewStrings(value) {
  const sets = { paths: new Set(), hosts: new Set(), ips: new Set(), emails: new Set() };
  const add = (k, v) => { if (sets[k].size < 50) sets[k].add(v); };
  eachString(value, '', s => {
    for (const m of s.matchAll(/[A-Za-z]:[\\/][^\s"'<>|]*|\/(?:Users|home)\/[^\s"'<>]*/g)) add('paths', m[0]);
    for (const m of s.matchAll(/https?:\/\/([^/\s:?#]+)/gi)) add('hosts', m[1].toLowerCase());
    for (const m of s.matchAll(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g)) add('ips', m[0]);
    for (const m of s.matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g)) add('emails', m[0]);
  });
  return Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, [...v]]));
}

// ---------- 동기화 ----------
const real = p => { try { return fs.realpathSync.native(p); } catch { return path.resolve(p); } };
const same = (a, b) => (process.platform === 'win32' ? real(a).toLowerCase() === real(b).toLowerCase() : real(a) === real(b));
const gitPathExists = (root, name) => {
  const r = runGit(root, ['rev-parse', '--git-path', name]);
  return r.ok && fs.existsSync(path.resolve(root, r.out.trim()));
};
const inRebase = root => gitPathExists(root, 'rebase-merge') || gitPathExists(root, 'rebase-apply');

export function syncState(root, dirRel, me) {
  const top = runGit(root, ['rev-parse', '--show-toplevel']);
  if (!top.ok) return { ok: false, kind: 'setup', why: 'not a git repository' };
  if (!same(top.out.trim(), root)) return { ok: false, kind: 'setup', why: 'the knowledge base root is not the top of its git repository' };
  if (!runGit(root, ['remote', 'get-url', 'origin']).ok) return { ok: false, kind: 'setup', why: 'no remote named origin (git remote add origin <address>)' };
  if (!runGit(root, ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']).ok) {
    const b = runGit(root, ['rev-parse', '--abbrev-ref', 'HEAD']).out.trim() || '<branch>';
    return { ok: false, kind: 'setup', why: `no upstream branch (push once with: git push -u origin ${b})` };
  }
  if (inRebase(root) || gitPathExists(root, 'MERGE_HEAD')) return { ok: false, kind: 'conflict', why: 'a rebase or merge is in progress' };
  const sp = runGit(root, ['config', '--get', 'core.sparseCheckout']);
  if (sp.ok && sp.out.trim() === 'true') {
    const list = runGit(root, ['sparse-checkout', 'list']).out.split(/\r?\n/).map(l => l.trim().replace(/^\/|\/$/g, '')).filter(Boolean);
    if (!list.some(l => l === dirRel || l.startsWith(dirRel + '/'))) return { ok: false, kind: 'setup', why: `sparse-checkout does not include ${dirRel} (git sparse-checkout add ${dirRel})` };
  }
  const st = runGit(root, ['status', '--porcelain=v1', '-z', '--untracked-files=all']);
  if (!st.ok) return { ok: false, kind: 'other', why: lastLine(st.err) };
  const parts = st.out.split('\0');
  const entries = [];
  for (let i = 0; i < parts.length; i++) {
    const e = parts[i];
    if (!e) continue;
    const xy = e.slice(0, 2);
    entries.push({ xy, p: e.slice(3) });
    if (xy[0] === 'R' || xy[0] === 'C') i++;
  }
  const allowed = [`${dirRel}/index.html`, `${dirRel}/pcs/${me}.json`];
  const dirty = entries.filter(x => !allowed.includes(x.p)).map(x => x.p);
  if (dirty.length) return { ok: false, kind: 'dirty', why: 'uncommitted changes outside the dashboard files', files: dirty };
  for (const x of entries) {
    if (x.xy === '??') continue;
    if (runGit(root, ['cat-file', '-e', `HEAD:${x.p}`]).ok) runGit(root, ['checkout', 'HEAD', '--', x.p]);
    else runGit(root, ['rm', '--cached', '-q', '--', x.p]);
  }
  return { ok: true };
}

export function pullRebase(root, { indexRel, regen }) {
  let r = runGit(root, ['pull', '--rebase']);
  if (r.ok) return { ok: true };
  const abort = () => runGit(root, ['rebase', '--abort']);
  for (let i = 0; i < 10 && inRebase(root); i++) {
    const files = runGit(root, ['diff', '--name-only', '--diff-filter=U']).out.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (files.length) {
      if (files.length !== 1 || files[0] !== indexRel) { abort(); return { ok: false, kind: 'conflict', detail: files.join(', ') }; }
      try { regen(); } catch (e) { abort(); return { ok: false, kind: 'other', detail: lastLine(e && e.message) }; }
      runGit(root, ['add', '--', indexRel]);
    }
    const c = runGit(root, ['-c', 'core.editor=true', 'rebase', '--continue']);
    if (c.ok) { if (!inRebase(root)) return { ok: true }; continue; }
    if (/No changes|nothing to commit|nothing added/i.test(c.err + c.out)) {
      const s = runGit(root, ['rebase', '--skip']);
      if (s.ok && !inRebase(root)) return { ok: true };
      r = s;
      continue;
    }
    r = c;
  }
  if (inRebase(root)) { abort(); return { ok: false, kind: 'conflict', detail: lastLine(r.err) || 'rebase did not finish' }; }
  return { ok: false, kind: classifyGit(r.err, r.timedOut), detail: lastLine(r.err) || (r.timedOut ? 'timed out' : '') };
}

function commitIfStaged(root, paths, message) {
  runGit(root, ['add', '--', ...paths]);
  const d = runGit(root, ['diff', '--cached', '--quiet', '--', ...paths]);
  if (d.code !== 1) return { committed: false };
  const c = runGit(root, ['commit', '-q', '-m', message, '--', ...paths]);
  if (!c.ok) return { error: { state: 'failed', kind: /Please tell me who you are/i.test(c.err) ? 'setup' : 'other', stage: 'commit', detail: lastLine(c.err) } };
  return { committed: true };
}

export function commitAndPush(root, { paths, indexRel, message, regen, beforePush, retries = 3 }) {
  const first = commitIfStaged(root, paths, message);
  if (first.error) return first.error;
  const ahead = runGit(root, ['rev-list', '--count', '@{u}..HEAD']);
  if (!first.committed && ahead.ok && Number(ahead.out.trim()) === 0) return { state: 'nochange' };
  if (beforePush) beforePush();
  for (let i = 0; i < retries; i++) {
    const p = runGit(root, ['push']);
    if (p.ok) return { state: 'pushed' };
    const kind = classifyGit(p.err, p.timedOut);
    if (kind !== 'conflict') return { state: 'failed', kind, stage: 'push', detail: lastLine(p.err) || (p.timedOut ? 'timed out' : '') };
    const pr = pullRebase(root, { indexRel, regen });
    if (!pr.ok) return { state: 'failed', kind: pr.kind, stage: 'pull', detail: pr.detail };
    try { regen(); } catch (e) { return { state: 'failed', kind: 'other', stage: 'pull', detail: lastLine(e && e.message) }; }
    const again = commitIfStaged(root, [indexRel], message);
    if (again.error) return again.error;
  }
  return { state: 'failed', kind: 'conflict', stage: 'push', detail: `push was rejected ${retries} times` };
}
