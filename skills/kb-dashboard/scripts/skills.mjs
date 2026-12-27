// skills — 이 PC에 더해진 스킬(개인·저장소·플러그인·claude.ai 계정)을 읽기 전용으로 모은다. kb-dashboard.mjs가 쓴다.
// 원칙: 머리말만 꺼낸다(본문은 어디에도 싣지 않는다) · Claude가 기본으로 주는 스킬은 뺀다 · 외부 패키지 없음(Node 18+).
import fs from 'node:fs';
import path from 'node:path';

const DESC_MAX = 300;
export const ORIGINS = ['dandi', 'own', 'installed'];

// 단디가 만드는 스킬 이름. SKILL.md에는 출처 표시가 없어 이름으로 가린다. `skills/` 폴더와의 일치는 scripts/check.ps1이 본다.
const DANDI = new Set(['agent-guard', 'agent-tune', 'browser-check', 'evidence-research', 'feature-doc-audit', 'feature-doc-guard', 'feature-docs', 'feature-test',
  'kb-dashboard', 'kb-init', 'kr-ui-guide', 'kr-ui-styles', 'ops-kit', 'pc-clean', 'refactor', 'release-notes', 'role-agents', 'session-board', 'test-to-script', 'tool-tune', 'win-setup',
  'dropin-apply', 'dropin-check', 'dropin-update', 'dropin-sync', 'dropin-pick', 'dropin-rollout', 'scope', 'resume', 'wrap', 'svg-design',
  'cross-review', 'fresh-review', 'design-critique', 'spec-tests', 'sub-digest', 'sub-draft', 'sub-explore']);
const KB_SKILLS = new Set(['log', 'find', 'todo', 'refresh', 'sync', 'report']); // kb-init이 지식 베이스 안에 만드는 것
const isDandi = name => { const n = name.toLowerCase().replace(/^dandi-|-dandi$/g, ''); return DANDI.has(n) || /^plan-(fable|opus|sonnet|haiku)$/.test(n); };

const readText = f => fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
const readJson = f => { try { return JSON.parse(readText(f)); } catch { return null; } };
const dirents = d => { try { return fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)); } catch { return []; } };
const isDir = p => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };
const isFile = p => { try { return fs.statSync(p).isFile(); } catch { return false; } };
const real = p => { try { p = fs.realpathSync.native(p); } catch { p = path.resolve(p); } return process.platform === 'win32' ? p.toLowerCase() : p; };
const clip = s => (s.length > DESC_MAX ? s.slice(0, DESC_MAX) + '…' : s);
const dayOf = f => { try { const d = fs.statSync(f).mtime; return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; } catch { return ''; } };
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

// 머리말에서 쓰는 다섯 필드만. 머리말이 없어도 스킬이다(공식 문서: 모든 필드가 선택).
export function parseSkillMeta(text) {
  const out = { name: '', description: '', 'argument-hint': '', 'disable-model-invocation': '', 'user-invocable': '' };
  const src = String(text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const end = src.startsWith('---\n') ? src.indexOf('\n---', 3) : -1;
  if (end < 0) return out;
  const lines = src.slice(4, end).split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(name|description|argument-hint|disable-model-invocation|user-invocable):\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if (/^[|>][+-]?\d?$/.test(v)) v = '';
    else if (!/^["']/.test(v) && m[1] !== 'description' && m[1] !== 'argument-hint') v = v.replace(/\s+#.*$/, '');
    while (i + 1 < lines.length && (/^\s+\S/.test(lines[i + 1]) || (!lines[i + 1].trim() && /^\s+\S/.test(lines[i + 2] || '')))) v = (v + ' ' + lines[++i].trim()).trim(); // 들여쓴 줄은 앞줄에 잇는다
    out[m[1]] = v.replace(/^(["'])([\s\S]*)\1$/, '$2');
  }
  return out;
}
const truthy = v => /^(true|yes|on|1)$/i.test(v);
const falsy = v => /^(false|no|off|0)$/i.test(v);
const whoOf = m => (falsy(m['user-invocable']) ? (truthy(m['disable-model-invocation']) ? 'off' : 'claude') : truthy(m['disable-model-invocation']) ? 'user' : 'both');
// 받은 곳은 소유자/저장소 꼴이나 https 주소만 싣는다. 로컬 폴더에서 설치했으면 이 PC의 경로가 적혀 있다.
const publicSource = l => (l.sourceType !== 'local' && typeof l.source === 'string' && (/^[\w-][\w.-]*\/[\w.-]+$/.test(l.source) || /^https:\/\/[^\s@]+$/.test(l.source)) ? l.source : '');

// repos: 저장소 스킬을 볼 곳 [{ name, path }] — 첫째가 지식 베이스. origins: 설정으로 바로잡은 출처 { 이름: dandi|own|installed }.
// 반환: [{ name, call, description, hint, origin, where, repo, from, who, updated }]
//   where: personal | project | plugin | account · who(부르는 쪽): both | user | claude | off
export function gatherSkills({ home, repos = [], origins = {} }) {
  const out = [], seen = new Set();
  const C = path.join(home, '.claude');
  const user = obj(readJson(path.join(C, 'settings.json')));
  const fixed = new Map(Object.entries(origins).map(([k, v]) => [k.toLowerCase(), v]));
  const locks = obj(obj(readJson(path.join(home, '.agents', '.skill-lock.json'))).skills); // npx skills가 남기는 설치 기록

  const push = (s, over) => {
    const v = obj(over)[s.name];
    if (v === 'off') s.who = 'off'; else if (v === 'user-invocable-only' && s.who === 'both') s.who = 'user';
    s.origin = fixed.get(s.call.slice(1).toLowerCase()) || fixed.get(s.name.toLowerCase()) || s.origin;
    out.push(s);
  };
  const add = (file, dirName, base, over) => {
    const key = real(file);
    if (seen.has(key)) return null;
    let m;
    try { m = parseSkillMeta(readText(file)); } catch { return null; } // 읽지 못한 파일은 건너뛴다
    seen.add(key);
    const name = (base.command ? '' : m.name) || dirName;
    const prefix = base.plugin && !name.startsWith(base.plugin + ':') ? base.plugin + ':' : '';
    const s = { name, call: '/' + prefix + name, description: clip(m.description), hint: clip(m['argument-hint']), origin: base.origin(dirName, file), where: base.where, repo: base.repo || '',
      from: typeof base.from === 'function' ? base.from(dirName) : base.from || '', who: whoOf(m), updated: dayOf(file) };
    push(s, over);
    return s;
  };
  // 스킬 폴더 한 벌. 폴더 이름 synced는 claude.ai 동기화 자리다. .으로 시작하는 폴더(.trash 등)는 스킬이 아니다.
  const skillDir = (dir, base, over) => {
    if (isFile(path.join(dir, 'SKILL.md'))) return void add(path.join(dir, 'SKILL.md'), path.basename(dir), base, over);
    for (const e of dirents(dir)) if (!e.name.startsWith('.') && e.name.toLowerCase() !== 'synced') { const f = path.join(dir, e.name, 'SKILL.md'); if (isFile(f)) add(f, e.name, base, over); }
  };
  // commands/의 *.md는 옛 형식의 스킬이다. 같은 이름의 스킬이 있으면 스킬이 이긴다.
  const commandDir = (dir, base, over, sub = '') => {
    for (const e of dirents(dir)) {
      if (e.name.startsWith('.')) continue;
      if (e.isDirectory()) { commandDir(path.join(dir, e.name), base, over, sub + e.name + ':'); continue; }
      const name = sub + e.name.replace(/\.md$/i, '');
      if (!/\.md$/i.test(e.name) || out.some(s => s.where === base.where && s.repo === (base.repo || '') && (!base.plugin || s.from === base.from) && s.name === name)) continue;
      add(path.join(dir, e.name), name, { ...base, command: true }, over);
    }
  };

  const byName = (repo, kb) => (n, file) => (isDandi(n) || (kb && KB_SKILLS.has(n.toLowerCase().replace(/^kb-/, ''))) ? 'dandi'
    : (!repo && locks[n]) || fs.existsSync(path.join(path.dirname(file), '.git')) ? 'installed' : 'own');
  const personal = { where: 'personal', origin: byName(false, false), from: n => publicSource(obj(locks[n])) };
  skillDir(path.join(C, 'skills'), personal, user.skillOverrides);
  commandDir(path.join(C, 'commands'), { ...personal, origin: n => (isDandi(n) ? 'dandi' : 'own'), from: '' }, user.skillOverrides);

  const enabled = { ...obj(user.enabledPlugins) };
  for (const r of repos) {
    const cfgs = ['settings.json', 'settings.local.json'].map(f => obj(readJson(path.join(r.path, '.claude', f))));
    for (const [k, v] of Object.entries(Object.assign({}, ...cfgs.map(c => obj(c.enabledPlugins))))) if (v) enabled[k] = v; // local이 project를 이긴다
    const over = Object.assign({}, obj(user.skillOverrides), ...cfgs.map(c => obj(c.skillOverrides)));
    const kb = isFile(path.join(r.path, '.claude', 'kb-init.json'));
    const base = { where: 'project', repo: r.name, origin: byName(true, kb) };
    skillDir(path.join(r.path, '.claude', 'skills'), base, over);
    commandDir(path.join(r.path, '.claude', 'commands'), { ...base, origin: n => (isDandi(n) ? 'dandi' : 'own') }, over);
  }

  // 켜 둔 플러그인. 설치 위치는 설치 기록이 말한다(캐시에는 옛 버전도 남는다).
  const installed = obj(obj(readJson(path.join(C, 'plugins', 'installed_plugins.json'))).plugins);
  for (const [key, entries] of Object.entries(installed)) {
    if (!enabled[key]) continue;
    const hit = (Array.isArray(entries) ? entries : [entries]).find(e => e && typeof e.installPath === 'string' && isDir(e.installPath));
    if (!hit) continue;
    const plugin = key.split('@')[0], dir = hit.installPath;
    const base = { where: 'plugin', plugin, from: key, origin: () => (/@dandi$/.test(key) ? 'dandi' : 'installed') };
    const extra = obj(readJson(path.join(dir, '.claude-plugin', 'plugin.json'))).skills;
    for (const p of ['skills', ...(Array.isArray(extra) ? extra : [extra]).filter(x => typeof x === 'string')]) {
      const d = path.resolve(dir, p), rel = path.relative(dir, d);
      if (!rel.startsWith('..') && !path.isAbsolute(rel)) skillDir(d, base);
    }
    if (!isDir(path.join(dir, 'skills')) && !extra && isFile(path.join(dir, 'SKILL.md'))) add(path.join(dir, 'SKILL.md'), plugin, base);
    commandDir(path.join(dir, 'commands'), base);
  }

  // claude.ai 계정에서 내려온 스킬. Anthropic이 주는 것(source: anthropic…)은 뺀다.
  const acc = new Set();
  for (const e of dirents(path.join(C, 'skills', 'synced'))) {
    if (!e.isDirectory() || e.name.startsWith('.')) continue;
    const list = obj(readJson(path.join(C, 'skills', 'synced', e.name, 'manifest.json'))).skills;
    for (const s of Array.isArray(list) ? list : []) {
      if (!s || typeof s.name !== 'string' || !s.name.trim() || /[\\/]|^\.+$/.test(s.name) || /^anthropic/i.test(String(s.source || '')) || acc.has(s.name)) continue;
      acc.add(s.name);
      const m = (() => { try { return parseSkillMeta(readText(path.join(C, 'skills', 'synced', e.name, s.name, 'SKILL.md'))); } catch { return parseSkillMeta(''); } })();
      push({ name: s.name, call: '/' + s.name, description: clip(String(s.description || m.description)), hint: clip(m['argument-hint']), origin: s.source === 'plugin' && s.isOwn !== true ? 'installed' : 'own', where: 'account', repo: '',
        from: '', who: whoOf(m), updated: String(s.updatedAt || '').slice(0, 10) }, user.skillOverrides);
    }
  }
  return out.sort((a, b) => ORIGINS.indexOf(a.origin) - ORIGINS.indexOf(b.origin) || a.call.localeCompare(b.call));
}
