#!/usr/bin/env node
// kb-init — 빈 폴더에 마크다운 지식 베이스 한 벌을 만든다(kb-dashboard가 바로 읽는 설정 포함).
// 사용: node kb-init.mjs <plan|apply|selftest> --root <폴더> --answers <답 JSON 파일>
//       node kb-init.mjs update --root <지식 베이스> [--apply <id,…|missing>] [--show <id>]
//       node kb-init.mjs connect <on|off|status> --root <지식 베이스> [--target <대상>] [--after none|commit|push] [--dry]
//       node kb-init.mjs join --root <공유 모드 지식 베이스> --pc <PC 이름> --kind <work|personal> [--dry]
// 원칙: 외부 패키지 없음(Node 18+) · 있는 파일은 쓰지 않는다 · 루트 CLAUDE.md나 대시보드 설정이 있으면 거부 ·
//       루트 밖에는 쓰지 않는다(예외: connect — ~/.claude의 연결 파일과 settings.json 한 항목, 백업 뒤) · git 명령을 실행하지 않는다.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

class Fail extends Error { constructor(msg, code = 2) { super(msg); this.code = code; } }
const fail = (msg, code = 2) => { throw new Fail(msg, code); };

const TEMPLATE_VERSION = 3; // 템플릿의 절·스킬 구성이 바뀌면 올린다(.claude/kb-init.json에 남는다)
const HERE = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATES = path.join(HERE, '..', 'templates');
const TEMPLATE_FILES = ['claude-root.md', 'claude-target.md', 'claude-local-example.md', 'readme.md',
  'skill-log.md', 'skill-find.md', 'skill-todo.md', 'skill-report.md', 'skill-refresh.md', 'skill-sync.md', 'claude-remote.md', 'connect-rule.md'];
const TYPE_KEYS = ['meeting', 'project', 'issue', 'howto', 'prompt', 'policy', 'achievement', 'tip', 'reference'];

// ---------- 프리셋 (키 집합은 selftest가 대조한다) ----------
// types: [이름=폴더, 무엇, 파일명 규칙, 예]
export const PRESET = {
  ko: {
    types: {
      meeting: ['회의', '회의록', '`YYYY-MM-DD-주제.md`', '`2026-01-15-주간회의.md`'],
      project: ['프로젝트', '프로젝트·솔루션 정보', '`이름.md`', '`블로그-개편.md`'],
      issue: ['이슈', '문제와 해결 방안', '`대상-증상.md`', '`프린터-연결-끊김.md`'],
      howto: ['절차', '재사용하는 방법·설정 기록', '`무엇-하는법.md`', '`포맷-후-설정.md`'],
      prompt: ['프롬프트', '자주 쓰는 AI 프롬프트', '`용도.md`', '`주간보고-작성.md`'],
      policy: ['정책', '정해진 규칙·방침·결정 — 누가·언제·적용 범위', '`주제.md`', '`배포-승인-절차.md`'],
      achievement: ['성과', '성과 기록(평가 근거)', '`YYYY.md` 연도별 누적', '`2026.md`'],
      tip: ['팁', '짧은 요령·단축키·알아 두면 좋은 것', '`주제.md`', '`git-워크트리.md`'],
      reference: ['참고', '위 어디에도 안 맞는 것', '`주제.md`', '`자주-쓰는-주소.md`'],
    },
    todoType: '할일', todoFile: '할일.md', todoHeading: '할일',
    artType: '아티팩트', artFile: '아티팩트.md', artHeading: '아티팩트',
    invType: '인벤토리', invFile: '인벤토리.md', invHeading: '인벤토리',
    outType: '산출물', outWhat: c => `밖으로 내는 결과물 — \`${c}\` 결과·제출 자료`, outRule: '`YYYY-MM-DD-주제.<md·html>`, 파일이 여럿이면 같은 이름의 폴더. **frontmatter 없음**(그대로 내보내므로 파일명으로 찾는다)', outEx: '`2026-01-15-주간보고.md`',
    outDir: '산출물', archiveDir: '보관',
    headTable: '분류 체계', headScript: '대시보드 스크립트', noTarget: '없음', after: { none: '파일만', commit: '커밋', push: '커밋·푸시' },
    states: ['할일', '진행중', '보류', '완료'], done: '완료',
    keys: { project: '프로젝트', due: '기한', added: '등록', since: '대기' },
    kind: { work: '회사', personal: '개인' },
    pMulti: '<대상>/', pLabelMulti: '`<대상>/`', pLabelRoot: '저장소 루트',
    listSep: ' · ', dirSep: '·',
    todoWhat: '해야 할 일. 상태 추적 대상', artWhat: '게시한 Artifact·페이지 링크',
    oneLine: ' 한 줄 추가', single: '(단일 파일)', artWrites: d => ` — \`${d} 아티팩트\`가 쓴다`,
    invWhat: '만들어 두고 잊기 쉬운 것 — 자동화·만료일·임시 조치·회신 대기', invWrites: d => ` — \`${d} 인벤토리\`가 쓴다`,
    tree: { todo: '활성 할일 (한 줄 = 한 항목)', art: '게시한 링크 (한 줄 = 한 항목)', inv: '자동화·기한 (한 줄 = 한 항목)', out: '생성한 md·html', archive: '완료·만료분' },
    invComments: [
      '<!-- 형식: - 이름 — 종류:<종류> · PC:<호스트명> · 실물:task:<작업 이름> 또는 hook:<범위>/<이벤트>/<매처> · 주기:<주기> · 만료:<YYYY-MM-DD> · 등록:<YYYY-MM-DD> -->',
      '<!-- 토큰·비밀번호·알림 토픽의 값은 쓰지 않는다. 이름과 관리 위치만 적는다. -->',
    ],
    todoComments: a => [
      '<!-- 형식: - [상태] 제목 — 프로젝트:<이름> · 기한:<YYYY-MM-DD> · 등록:<YYYY-MM-DD> · 현황:<마지막으로 한 일> · 확인:<YYYY-MM-DD> <한 줄> · 완료:<YYYY-MM-DD> -->',
      '<!-- 상태: 할일 | 진행중 | 보류 | 완료  (대괄호 안 단어만 교체한다) -->',
      '<!-- 등록일만 항상 적고 나머지는 없으면 생략한다. 확인은 한 줄에 하나만 둔다. -->',
      `<!-- [완료]가 20줄을 넘으면 ${a}/완료-YYYY.md 로 옮긴다. -->`,
    ],
  },
  en: {
    types: {
      meeting: ['meeting', 'Meeting notes', '`YYYY-MM-DD-topic.md`', '`2026-01-15-weekly.md`'],
      project: ['project', 'Project facts', '`name.md`', '`blog-redesign.md`'],
      issue: ['issue', 'A problem and its fix', '`subject-symptom.md`', '`printer-drops-connection.md`'],
      howto: ['howto', 'Reusable steps and settings', '`how-to-what.md`', '`setup-after-reinstall.md`'],
      prompt: ['prompt', 'Prompts you reuse', '`purpose.md`', '`weekly-report.md`'],
      policy: ['policy', 'Rules, policies and decisions — who, when, what they cover', '`topic.md`', '`deploy-approval.md`'],
      achievement: ['achievement', 'Achievements (review evidence)', '`YYYY.md`, one per year', '`2026.md`'],
      tip: ['tip', 'Short tips and shortcuts', '`topic.md`', '`git-worktree.md`'],
      reference: ['reference', 'Anything that fits nowhere else', '`topic.md`', '`useful-addresses.md`'],
    },
    todoType: 'todo', todoFile: 'todo.md', todoHeading: 'Todo',
    artType: 'artifact', artFile: 'artifacts.md', artHeading: 'Artifacts',
    invType: 'inventory', invFile: 'inventory.md', invHeading: 'Inventory',
    outType: 'output', outWhat: c => `Results that go outside — \`${c}\` output, documents to submit`, outRule: '`YYYY-MM-DD-topic.<md or html>`; several files go in a folder of that name. **No frontmatter** (sent out as is, so found by file name)', outEx: '`2026-01-15-weekly-report.md`',
    outDir: 'outputs', archiveDir: 'archive',
    headTable: 'Classification', headScript: 'Dashboard script', noTarget: 'none', after: { none: 'files only', commit: 'commit', push: 'commit and push' },
    states: ['todo', 'doing', 'hold', 'done'], done: 'done',
    keys: { project: 'project', due: 'due', added: 'added', since: 'since' },
    kind: { work: 'work', personal: 'personal' },
    pMulti: '<target>/', pLabelMulti: '`<target>/`', pLabelRoot: 'the repository root',
    listSep: ', ', dirSep: ', ',
    todoWhat: 'Things to do, tracked by state', artWhat: 'Published Artifact and page links',
    oneLine: ', one line each', single: '(single file)', artWrites: d => ` — added by \`${d}\``,
    invWhat: 'Easy-to-forget things: automations, expiry dates, temporary fixes, pending replies', invWrites: d => ` — added by \`${d}\``,
    tree: { todo: 'active todos (one line each)', art: 'published links (one line each)', inv: 'automations and dates (one line each)', out: 'generated md and html', archive: 'finished todos' },
    invComments: [
      '<!-- format: - name — kind:<kind> · pc:<host name> · live:task:<task name> or hook:<scope>/<event>/<matcher> · every:<period> · expires:<YYYY-MM-DD> · added:<YYYY-MM-DD> -->',
      '<!-- Never write the value of a token, password or notification topic. Only its name and where it is kept. -->',
    ],
    todoComments: a => [
      '<!-- format: - [state] title — project:<name> · due:<YYYY-MM-DD> · added:<YYYY-MM-DD> · status:<last thing done> · checked:<YYYY-MM-DD> <one line> · done:<YYYY-MM-DD> -->',
      '<!-- states: todo | doing | hold | done  (replace only the word inside the brackets) -->',
      '<!-- Always write the added date; the rest is optional. Only one checked field per line. -->',
      `<!-- When [done] passes 20 lines, move them to ${a}/done-YYYY.md -->`,
    ],
  },
};

// ---------- 공용 ----------
const readText = f => fs.readFileSync(f, 'utf8').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const isDir = p => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };
const exists = p => { try { fs.statSync(p); return true; } catch { return false; } };

// ---------- 답 검증 ----------
const goodName = s => typeof s === 'string' && s.trim() === s && s.length > 0 && s !== '..' &&
  !s.startsWith('.') && !/[\\/<>:"|?*\x00-\x1f]/.test(s);

export function normalize(raw, root) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) fail('answers must be a JSON object');
  if (!PRESET[raw.lang]) fail('answers "lang" must be "ko" or "en"');
  const A = { lang: raw.lang, title: raw.title == null ? path.basename(path.resolve(root)) : raw.title };
  if (typeof A.title !== 'string' || !A.title.trim() || /[\r\n]/.test(A.title)) fail('answers "title" must be a one-line string');
  const targets = raw.targets == null ? [] : raw.targets;
  if (!Array.isArray(targets)) fail('answers "targets" must be an array');
  const seen = new Set();
  A.targets = targets.map(t => {
    if (!t || typeof t !== 'object' || !goodName(t.dir)) fail(`answers "targets[].dir" must be a plain folder name: ${JSON.stringify(t && t.dir)}`);
    if (!['work', 'personal'].includes(t.kind)) fail(`answers "targets[].kind" must be "work" or "personal": ${t.dir}`);
    if (seen.has(t.dir.toLowerCase())) fail(`answers "targets" has a duplicate folder: ${t.dir}`);
    seen.add(t.dir.toLowerCase());
    return { dir: t.dir, kind: t.kind };
  });
  A.shared = raw.shared == null ? null : raw.shared;
  if (A.shared != null) {
    if (!A.targets.length) fail('answers "shared" needs at least one target');
    if (!goodName(A.shared)) fail(`answers "shared" must be a plain folder name: ${JSON.stringify(A.shared)}`);
    if (seen.has(A.shared.toLowerCase())) fail(`answers "shared" must differ from the target folders: ${A.shared}`);
  }
  const types = raw.types == null ? TYPE_KEYS : raw.types;
  if (!Array.isArray(types)) fail('answers "types" must be an array');
  for (const k of types) if (!TYPE_KEYS.includes(k)) fail(`answers "types" has an unknown key: ${k} (known: ${TYPE_KEYS.join(', ')})`);
  A.types = TYPE_KEYS.filter(k => types.includes(k) || k === 'reference');
  for (const k of ['todo', 'artifacts']) {
    A[k] = raw[k] == null ? true : raw[k];
    if (typeof A[k] !== 'boolean') fail(`answers "${k}" must be true or false`);
  }
  A.inventory = raw.inventory == null ? false : raw.inventory; // 기본 해제 — 기존 답 파일의 결과가 바뀌지 않게
  if (typeof A.inventory !== 'boolean') fail('answers "inventory" must be true or false');
  A.commandPrefix = raw.commandPrefix == null ? '' : raw.commandPrefix;
  if (typeof A.commandPrefix !== 'string' || !/^[a-z0-9-]*$/.test(A.commandPrefix)) fail('answers "commandPrefix" must match ^[a-z0-9-]*$');
  A.dashboardCmd = raw.dashboardCmd == null ? '/dandi-kb-dashboard:kb-dashboard' : raw.dashboardCmd;
  if (typeof A.dashboardCmd !== 'string' || !/^\/\S+$/.test(A.dashboardCmd)) fail('answers "dashboardCmd" must look like /name');
  A.mode = raw.mode == null ? 'local' : raw.mode; // 기본은 로컬 — 기존 답 파일의 결과가 바뀌지 않게
  if (!['local', 'shared'].includes(A.mode)) fail('answers "mode" must be "local" or "shared"');
  if (A.mode === 'shared') {
    if (A.targets.length !== 1) fail('answers "mode": "shared" needs exactly one target (this PC)');
    if (A.shared == null) fail('answers "mode": "shared" needs "shared" (the common folder)');
  }
  return A;
}

// ---------- 템플릿 ----------
export function render(text, vars, flags) {
  const out = [];
  let block = null; // null = 블록 밖, true/false = 블록 안(살림/지움)
  for (const line of String(text).replace(/\r\n?/g, '\n').split('\n')) {
    const m = line.trim().match(/^<!--if:(!?)([a-z]+)-->$/);
    if (m) {
      if (block !== null) fail('template: nested <!--if--> blocks are not supported');
      if (!(m[2] in flags)) fail(`template: unknown flag ${m[2]}`);
      block = m[1] ? !flags[m[2]] : !!flags[m[2]];
      continue;
    }
    if (line.trim() === '<!--endif-->') {
      if (block === null) fail('template: <!--endif--> without <!--if-->');
      block = null; continue;
    }
    if (block === false) continue;
    out.push(line);
  }
  if (block !== null) fail('template: <!--if--> without <!--endif-->');
  const res = out.join('\n').replace(/\{\{([A-Z_]+)\}\}/g, (_, k) => {
    if (!(k in vars)) fail(`template: unknown variable ${k}`);
    return String(vars[k]);
  });
  if (res.includes('{{')) fail('template: unresolved {{ left after rendering');
  return res;
}

const tpl = (lang, name) => readText(path.join(TEMPLATES, lang, name));

// ---------- 생성 목록 ----------
export function buildFiles(A, day = today()) {
  const L = PRESET[A.lang];
  const T = k => L.types[k];
  const multi = A.targets.length > 0;
  const sync = A.mode === 'shared';
  const P = multi ? L.pMulti : '';
  const cmd = n => '/' + A.commandPrefix + n;
  const name = n => A.commandPrefix + n;
  const ref = T('reference')[0];

  const rows = [];
  if (A.todo) rows.push(`| \`${L.todoType}\` | ${L.todoWhat} | \`${P}${L.todoFile}\`${L.oneLine} | ${L.single} | — |`);
  for (const k of A.types) if (k !== 'reference') { const [n, w, r, e] = T(k); rows.push(`| \`${n}\` | ${w} | \`${P}${n}/\` | ${r} | ${e} |`); }
  if (A.artifacts) rows.push(`| \`${L.artType}\` | ${L.artWhat} | \`${P}${L.artFile}\`${L.oneLine} | ${L.single}${L.artWrites(A.dashboardCmd)} | — |`);
  if (A.inventory) rows.push(`| \`${L.invType}\` | ${L.invWhat} | \`${P}${L.invFile}\`${L.oneLine} | ${L.single}${L.invWrites(A.dashboardCmd)} | — |`);
  rows.push(`| \`${L.outType}\` | ${L.outWhat(cmd('report'))} | \`${P}${L.outDir}/\` | ${L.outRule} | ${L.outEx} |`);
  { const [n, w, r, e] = T('reference'); rows.push(`| \`${n}\` | ${w} | \`${P}${n}/\` | ${r} | ${e} |`); }

  const sharedDirs = A.shared ? [A.types.includes('prompt') ? T('prompt')[0] : null, ref].filter(Boolean) : [];
  const tree = [];
  const pad = s => s + ' — '; // 한글 폭은 고정폭 정렬이 어긋나 구분자로만 나눈다
  if (A.todo) tree.push(pad(L.todoFile) + L.tree.todo);
  if (A.artifacts) tree.push(pad(L.artFile) + L.tree.art);
  if (A.inventory) tree.push(pad(L.invFile) + L.tree.inv);
  for (const k of A.types) tree.push(pad(T(k)[0] + '/') + T(k)[1]);
  tree.push(pad(L.outDir + '/') + L.tree.out);
  if (A.todo) tree.push(pad(L.archiveDir + '/') + L.tree.archive);

  const vars = {
    TITLE: A.title, TODAY: day, P, P_LABEL: multi ? L.pLabelMulti : L.pLabelRoot,
    TYPE_TABLE: rows.join('\n'),
    TARGET_LIST: A.targets.map(t => `\`${t.dir}/\`(${L.kind[t.kind]})`).join(L.listSep),
    SHARED_DIRS: sharedDirs.map(d => `\`${A.shared}/${d}/\``).join(L.dirSep),
    REF: ref, TODO_FILE: L.todoFile, ART_FILE: L.artFile, INV_FILE: L.invFile, SINCE_KEY: L.keys.since, OUT_DIR: L.outDir, ARCHIVE_DIR: L.archiveDir,
    CMD_LOG: cmd('log'), CMD_FIND: cmd('find'), CMD_TODO: cmd('todo'), CMD_REPORT: cmd('report'),
    NAME_LOG: name('log'), NAME_FIND: name('find'), NAME_TODO: name('todo'), NAME_REPORT: name('report'),
    CMD_REFRESH: cmd('refresh'), CMD_SYNC: cmd('sync'), NAME_REFRESH: name('refresh'), NAME_SYNC: name('sync'),
    OUT_TYPE: L.outType, NON_TYPES: [A.todo && L.todoType, A.artifacts && L.artType, A.inventory && L.invType, L.outType].filter(Boolean).map(x => `\`${x}\``).join(L.dirSep),
    DASH_DIR: A.dashboardCmd.slice(1).split(':').pop(),
    CMD_DASH: A.dashboardCmd, FOLDER_TREE: tree.join('\n'),
    SPARSE_LINES: sync ? `git sparse-checkout set .claude dashboard ${A.shared} ${A.targets[0].dir}`
      : A.targets.map(t => `git sparse-checkout set .claude${A.shared ? ' ' + A.shared : ''} ${t.dir}   # ${L.kind[t.kind]}`).join('\n'),
    TARGET_DIR: '', TARGET_KIND: '', SHARE_DIR: 'dashboard', COMMON_DIR: A.shared || '',
  };
  const flags = { multi, many: A.targets.length > 1, shared: !!A.shared, todo: A.todo, artifacts: A.artifacts, inventory: A.inventory, upkeep: A.todo && A.inventory, work: false,
    sync, folders: multi && !sync, sharedonly: !!A.shared && !sync };
  const r = (file, v = {}, f = {}) => render(tpl(A.lang, file), { ...vars, ...v }, { ...flags, ...f });

  const files = [];
  const add = (p, content) => files.push({ path: p, content: content.endsWith('\n') || content === '' ? content : content + '\n' });
  const rootMd = r('claude-root.md');
  add('CLAUDE.md', rootMd);
  add('.claude/kb-init.json', JSON.stringify({ template: TEMPLATE_VERSION, sections: hashes(units(rootMd)) }, null, 2));
  add('README.md', r('readme.md'));
  add('.gitignore', readText(path.join(TEMPLATES, 'gitignore.txt')));

  const dash = {
    title: A.title, lang: A.lang,
    targets: [...A.targets.map(t => t.dir), ...(A.shared ? [A.shared] : [])],
  };
  if (sync) { dash.mode = 'shared'; dash.share = { dir: 'dashboard', common: A.shared }; }
  dash.types = A.types.map(k => T(k)[0]);
  if (A.types.includes('tip')) dash.tipType = T('tip')[0];
  if (A.todo) dash.todo = { file: L.todoFile, states: L.states, done: L.done, dueKey: L.keys.due, archiveDir: L.archiveDir };
  dash.artifacts = A.artifacts ? { file: L.artFile, outputsDir: L.outDir } : { outputsDir: L.outDir };
  if (A.inventory) { dash.inventory = { file: L.invFile }; if (dash.todo) dash.todo.sinceKey = L.keys.since; }
  dash.exclude = ['CLAUDE.md', 'CLAUDE.local.md', 'CLAUDE.local.md.example', 'README.md'];
  add('.claude/kb-dashboard.json', JSON.stringify(dash, null, 2));

  for (const n of ['log', 'find', ...(A.todo ? ['todo', 'refresh'] : []), ...(A.todo && A.inventory ? ['sync'] : []), 'report']) add(`.claude/skills/${name(n)}/SKILL.md`, r(`skill-${n}.md`));

  const ctx = { L, title: A.title, r, typeNames: A.types.map(k => T(k)[0]), todoFile: A.todo ? L.todoFile : null, archiveDir: A.todo ? L.archiveDir : null,
    artFile: A.artifacts ? L.artFile : null, outDir: L.outDir, invFile: A.inventory ? L.invFile : null };
  const bases = multi ? A.targets : [{ dir: '', kind: null }];
  for (const t of bases) for (const f of targetFiles(ctx, t, day)) add(f.path, f.content);
  if (A.shared && sync) {
    for (const d of ctx.typeNames) add(`${A.shared}/${d}/.gitkeep`, '');
    if (A.inventory) add(`${A.shared}/${L.invFile}`, invHead(L, A.shared, day));
  } else if (A.shared) for (const d of [ref, ...(A.types.includes('prompt') ? [T('prompt')[0]] : [])]) add(`${A.shared}/${d}/.gitkeep`, '');
  return files;
}

const invHead = (L, label, day) => ['---', `type: ${L.invType}`, `updated: ${day}`, '---', '', `# ${L.invHeading} (${label})`, '', ...L.invComments].join('\n');

// 대상 폴더 한 벌. 새 지식 베이스(buildFiles)와 공유 모드 합류(join)가 같이 쓴다.
// ctx: { L, title, r(템플릿, 변수, 플래그), typeNames, todoFile, archiveDir, artFile, outDir, invFile } — 없는 파일은 null.
function targetFiles(ctx, t, day) {
  const { L } = ctx;
  const out = [];
  const add = (p, content) => out.push({ path: p, content });
  const B = t.dir ? t.dir + '/' : '';
  const label = t.dir || ctx.title;
  if (t.dir) add(`${B}CLAUDE.md`, ctx.r('claude-target.md', { TARGET_DIR: t.dir, TARGET_KIND: L.kind[t.kind] }, { work: t.kind === 'work' }));
  add(`${B}CLAUDE.local.md.example`, ctx.r('claude-local-example.md'));
  if (ctx.todoFile) add(`${B}${ctx.todoFile}`, ['---', `type: ${L.todoType}`, `updated: ${day}`, '---', '', `# ${L.todoHeading} (${label})`, '', ...L.todoComments(ctx.archiveDir || L.archiveDir)].join('\n'));
  if (ctx.artFile) add(`${B}${ctx.artFile}`, `---\ntype: ${L.artType}\nupdated: ${day}\n---\n\n# ${L.artHeading} (${label})\n\n`);
  if (ctx.invFile) add(`${B}${ctx.invFile}`, invHead(L, label, day));
  for (const n of ctx.typeNames) add(`${B}${n}/.gitkeep`, '');
  if (ctx.outDir) add(`${B}${ctx.outDir}/.gitkeep`, '');
  if (ctx.todoFile && ctx.archiveDir) add(`${B}${ctx.archiveDir}/.gitkeep`, '');
  return out;
}

// ---------- 합류: 공유 모드 지식 베이스에 PC 폴더 한 벌만 더한다(루트 파일은 만들지도 고치지도 않는다) ----------
export function join({ root, pc, kind, dry }) {
  const file = path.join(root, '.claude', 'kb-dashboard.json');
  if (!exists(file)) fail(`not a knowledge base: ${file} does not exist`);
  let cfg;
  try { cfg = JSON.parse(readText(file)); } catch (e) { fail(`dashboard config is not valid JSON: ${file} (${e.message})`); }
  if (!cfg || cfg.mode !== 'shared') fail('this knowledge base is not in shared mode');
  if (!PRESET[cfg.lang]) fail('dashboard config "lang" must be "ko" or "en"');
  if (!goodName(pc)) fail(`--pc must be a plain folder name: ${JSON.stringify(pc)}`);
  if (!['work', 'personal'].includes(kind)) fail('--kind must be "work" or "personal"');
  const share = cfg.share || {};
  if ([share.dir || 'dashboard', share.common].filter(Boolean).map(s => s.toLowerCase()).includes(pc.toLowerCase())) fail(`--pc cannot be the dashboard or the common folder: ${pc}`);
  const L = PRESET[cfg.lang];
  const ctx = {
    L, title: cfg.title || path.basename(root), r: (f, v = {}, fl = {}) => render(tpl(cfg.lang, f), v, fl),
    typeNames: Array.isArray(cfg.types) ? cfg.types : [], todoFile: cfg.todo && cfg.todo.file || null, archiveDir: cfg.todo && cfg.todo.archiveDir || null,
    artFile: cfg.artifacts && cfg.artifacts.file || null, outDir: cfg.artifacts && cfg.artifacts.outputsDir || null, invFile: cfg.inventory && cfg.inventory.file || null,
  };
  const files = targetFiles(ctx, { dir: pc, kind }, today()).map(f => ({ path: f.path, content: f.content.endsWith('\n') || f.content === '' ? f.content : f.content + '\n' }));
  if (dry) {
    const lines = files.map(f => (exists(path.join(root, f.path)) ? 'EXISTS ' : 'CREATE ') + f.path);
    const ex = lines.filter(l => l.startsWith('EXISTS')).length;
    return { text: [...lines, `PLAN ${root} join=${pc} create=${files.length - ex} exists=${ex}`].join('\n') };
  }
  let created = 0, skipped = 0;
  for (const f of files) {
    const dst = path.join(root, f.path);
    if (exists(dst)) { skipped++; continue; }
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, f.content, { flag: 'wx' });
    created++;
  }
  return { text: `OK ${root} joined=${pc} created=${created} skipped=${skipped}`, created, skipped };
}

// ---------- 갱신: 이미 만든 지식 베이스를 지금 템플릿과 견준다. 기본은 읽기 전용, --apply는 빠진 것만 더한다 ----------
// 절 = `##`·`###` 제목 하나와 다음 제목 전까지. 제목은 괄호·줄표 앞까지만 견준다(제목 수준도 보지 않는다).
const headKey = h => h.replace(/^#+\s*/, '').split(/\s*\(|\s+—\s/)[0].trim();
export function units(text) {
  const lines = String(text).replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let fence = false;
  lines.forEach((l, i) => {
    if (/^\s*```/.test(l)) fence = !fence;
    if (!fence && /^#{2,3} /.test(l)) { if (out.length) out[out.length - 1].end = i; out.push({ key: headKey(l), start: i, end: lines.length }); }
  });
  return out.map(u => ({ ...u, text: lines.slice(u.start, u.end).join('\n').trimEnd() }));
}
const hashOf = t => createHash('sha256').update(t.replace(/^#+/, '').replace(/<!--[\s\S]*?-->/g, '').replace(/\d{4}-\d{2}-\d{2}/g, 'D').split('\n').map(l => l.trimEnd()).join('\n').trim()).digest('hex').slice(0, 12);
const hashes = us => Object.fromEntries(us.map(u => [u.key, hashOf(u.text)]));
const rowName = l => (l.match(/^\|\s*`([^`]+)`\s*\|/) || [])[1];

function loadKb(root) {
  const file = path.join(root, '.claude', 'kb-dashboard.json');
  if (!exists(file)) fail(`not a knowledge base: ${file} does not exist`);
  let cfg;
  try { cfg = JSON.parse(readText(file)); } catch (e) { fail(`dashboard config is not valid JSON: ${file} (${e.message})`); }
  if (!cfg || !PRESET[cfg.lang]) fail('dashboard config "lang" must be "ko" or "en"');
  const md = path.join(root, 'CLAUDE.md');
  if (!exists(md)) fail(`no CLAUDE.md in ${root}`);
  return { file, cfg, md, L: PRESET[cfg.lang] };
}

// 설정에서 답을 되살려 "지금 만들면 나올 것"을 얻는다.
function expected(root, { cfg, L }, dashboardCmd) {
  const skillsDir = path.join(root, '.claude', 'skills');
  let prefix = '';
  try { prefix = (fs.readdirSync(skillsDir).filter(d => /^[a-z0-9-]*log$/.test(d) && exists(path.join(skillsDir, d.replace(/log$/, 'find')))).sort((a, b) => a.length - b.length)[0] || 'log').replace(/log$/, ''); } catch { /* 스킬 폴더 없음 */ }
  const shared = cfg.mode === 'shared';
  const common = shared ? (cfg.share && cfg.share.common) || 'common' : (cfg.targets || []).find(t => t === 'common') || null;
  let dirs = (cfg.targets || []).filter(t => t !== common);
  if (shared) dirs = [dirs[0] || 'pc'];
  const kindOf = dir => { try { return readText(path.join(root, dir, 'CLAUDE.md')).split('\n')[0].includes(`(${L.kind.work})`) ? 'work' : 'personal'; } catch { return 'personal'; } };
  const A = normalize({
    lang: cfg.lang, title: cfg.title, mode: shared ? 'shared' : 'local', targets: dirs.map(dir => ({ dir, kind: kindOf(dir) })), shared: dirs.length ? common : null,
    types: TYPE_KEYS.filter(k => (cfg.types || []).includes(L.types[k][0])), todo: !!cfg.todo, artifacts: !!(cfg.artifacts && cfg.artifacts.file), inventory: !!cfg.inventory,
    commandPrefix: prefix, dashboardCmd,
  }, root);
  const files = buildFiles(A);
  const remote = units(render(tpl(cfg.lang, 'claude-remote.md'), {}, { todo: A.todo, inventory: A.inventory, artifacts: A.artifacts }));
  return { A, files, root: units(files.find(f => f.path === 'CLAUDE.md').content), remote, dash: JSON.parse(files.find(f => f.path === '.claude/kb-dashboard.json').content) };
}

export function inspect(root, { dashboardCmd } = {}) {
  const kb = loadKb(root);
  const { cfg, L } = kb;
  const E = expected(root, kb, dashboardCmd);
  const mine = new Map(units(readText(kb.md)).map(u => [u.key, u]));
  let stamp = {};
  try { stamp = JSON.parse(readText(path.join(root, '.claude', 'kb-init.json'))); } catch { /* 표시가 없는 저장소 */ }
  const items = [];
  const add = (state, id, extra = {}) => items.push({ state, id, ...extra });
  const hasRemote = E.remote.some(u => mine.has(u.key));
  const at = E.root.findIndex(u => u.key === L.headScript) + 1;
  const all = [...E.root.slice(0, at), ...E.remote, ...E.root.slice(at)];
  for (const u of all) {
    const isRemote = E.remote.includes(u);
    if (isRemote && !hasRemote) continue;
    const m = mine.get(u.key);
    if (!m) { add('MISSING', 'section:' + u.key, { text: u.text }); continue; }
    if (hashOf(m.text) === hashOf(u.text)) continue;
    const was = (stamp.sections || {})[u.key];
    add('DIFFERS', 'section:' + u.key, { text: u.text, note: !was ? 'unknown who changed it' : was === hashOf(m.text) ? 'the template changed, not you' : 'you edited it' });
  }
  if (!hasRemote) add('OPTIONAL', 'remote', { note: 'records from sessions in other folders — then connect each PC', text: E.remote.map(u => u.text).join('\n\n') });
  // 분류 표의 행 — 절이 아예 없으면 위에서 이미 빠진 절로 나온다
  const table = mine.get(L.headTable);
  if (table) {
    const have = table.text.split('\n').map(rowName).filter(Boolean);
    const want = E.root.find(u => u.key === L.headTable).text.split('\n').filter(rowName);
    for (const l of want) if (!have.includes(rowName(l))) add('MISSING', 'row:' + rowName(l), { text: l });
    const full = units(buildFiles({ ...E.A, types: TYPE_KEYS }).find(f => f.path === 'CLAUDE.md').content).find(u => u.key === L.headTable).text.split('\n');
    for (const k of TYPE_KEYS) { const n = L.types[k][0]; if (!have.includes(n) && !(cfg.types || []).includes(n)) add('OPTIONAL', 'type:' + n, { text: full.find(l => rowName(l) === n) }); }
  }
  for (const f of E.files.filter(x => x.path.startsWith('.claude/skills/'))) {
    const name = f.path.split('/')[2];
    const cmdFile = path.join('.claude', 'commands', name + '.md');
    if (exists(path.join(root, f.path))) { if (hashOf(readText(path.join(root, f.path))) !== hashOf(f.content)) add('DIFFERS', 'skill:' + name, { text: f.content, note: 'compare by hand' }); }
    else if (exists(path.join(root, cmdFile))) add('COMMAND', 'skill:' + name, { text: f.content, note: `${slash(cmdFile)} already has this name — not created` });
    else add('MISSING', 'skill:' + name, { text: f.content, path: f.path });
  }
  for (const sec of ['todo', 'artifacts', 'inventory']) {
    if (!cfg[sec]) { add('OPTIONAL', 'config:' + sec, { value: buildDash({ ...E.A, [sec]: true })[sec], note: 'run update again afterwards for its sections and skills' }); continue; }
    for (const [k, v] of Object.entries(E.dash[sec] || {})) if (cfg[sec][k] === undefined) add('MISSING', `config:${sec}.${k}`, { value: v });
  }
  return { items, all, kb, E, stamp };
}
const buildDash = A => JSON.parse(buildFiles(A).find(f => f.path === '.claude/kb-dashboard.json').content);
const slash = p => String(p).replace(/\\/g, '/');

export function update({ root, apply: pick, show, dashboardCmd }) {
  const { items, all, kb, E, stamp } = inspect(root, { dashboardCmd });
  if (show) {
    const it = items.find(i => i.id === show);
    if (!it) fail(`nothing to show for ${show}`);
    return { text: it.text || JSON.stringify(it.value, null, 2), items };
  }
  const count = s => items.filter(i => i.state === s).length;
  if (!pick) {
    const lines = items.map(i => `${i.state} ${i.id}${i.note ? ` (${i.note})` : ''}`);
    return { items, text: [...lines, `UPDATE ${root} template=${stamp.template || 'unknown'}->${TEMPLATE_VERSION} missing=${count('MISSING')} differs=${count('DIFFERS')} optional=${count('OPTIONAL')} command=${count('COMMAND')} — nothing was written`].join('\n') };
  }
  const ids = String(pick).split(',').map(s => s.trim()).filter(Boolean).flatMap(s => (s === 'missing' ? items.filter(i => i.state === 'MISSING').map(i => i.id) : [s]));
  const chosen = ids.map(id => {
    const it = items.find(i => i.id === id);
    if (!it) fail(`unknown or already present: ${id}`);
    if (!['MISSING', 'OPTIONAL'].includes(it.state)) fail(`${id} is ${it.state} — kb-init never overwrites; edit it by hand (update --show ${id})`);
    return it;
  });
  const raw = fs.readFileSync(kb.md, 'utf8');
  let text = readText(kb.md);
  const added = {};
  const insertUnit = u => {
    const cur = units(text);
    const i = all.findIndex(x => x.key === u.key);
    const next = all.slice(i + 1).map(x => cur.find(c => c.key === x.key)).find(Boolean);
    const lines = text.split('\n');
    if (next) lines.splice(next.start, 0, ...u.text.split('\n'), '');
    else { while (lines.length && !lines[lines.length - 1].trim()) lines.pop(); lines.push('', ...u.text.split('\n'), ''); }
    text = lines.join('\n');
    added[u.key] = hashOf(u.text);
  };
  const insertRow = l => {
    const t = units(text).find(u => u.key === kb.L.headTable);
    const lines = text.split('\n');
    let ref = -1, last = -1;
    for (let i = t.start; i < t.end; i++) if (rowName(lines[i])) { last = i; if (rowName(lines[i]) === kb.L.types.reference[0]) ref = i; }
    if (last < 0) fail('the classification table has no rows to add to');
    lines.splice(ref >= 0 ? ref : last + 1, 0, l);
    text = lines.join('\n');
  };
  const cfg = kb.cfg;
  let cfgChanged = false;
  const newFiles = [];
  for (const it of chosen) {
    const [kind, rest] = [it.id.split(':')[0], it.id.slice(it.id.indexOf(':') + 1)];
    if (kind === 'section') insertUnit(all.find(u => u.key === rest));
    else if (kind === 'remote') E.remote.forEach(insertUnit);
    else if (kind === 'row') insertRow(it.text);
    else if (kind === 'type') {
      insertRow(it.text);
      const i = (cfg.types || []).indexOf(kb.L.types.reference[0]);
      cfg.types.splice(i < 0 ? cfg.types.length : i, 0, rest); cfgChanged = true;
    } else if (kind === 'skill') newFiles.push([path.join(root, it.path), it.text]);
    else if (kind === 'config') { const [s, k] = rest.split('.'); if (k) cfg[s][k] = it.value; else cfg[s] = it.value; cfgChanged = true; }
  }
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const wrote = [];
  if (text !== readText(kb.md)) { fs.writeFileSync(kb.md, (raw.startsWith('\uFEFF') ? '\uFEFF' : '') + text.replace(/\n/g, eol)); wrote.push('CLAUDE.md'); }
  if (cfgChanged) { fs.writeFileSync(kb.file, JSON.stringify(cfg, null, 2) + '\n'); wrote.push('.claude/kb-dashboard.json'); }
  for (const [f, c] of newFiles) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, c, { flag: 'wx' }); wrote.push(slash(path.relative(root, f))); }
  if (Object.keys(added).length) {
    fs.writeFileSync(path.join(root, '.claude', 'kb-init.json'), JSON.stringify({ template: TEMPLATE_VERSION, sections: { ...(stamp.sections || {}), ...added } }, null, 2) + '\n');
    wrote.push('.claude/kb-init.json');
  }
  return { items, text: [...wrote.map(w => 'WROTE ' + w), `OK ${root} applied=${chosen.map(i => i.id).join(',')}`].join('\n') };
}

// ---------- 연결: 다른 폴더의 세션이 이 지식 베이스에 기록하게 한다(~/.claude의 연결 파일 하나 + 읽기 폴더 한 줄) ----------
const samePath = (a, b) => slash(path.resolve(a)).toLowerCase() === slash(path.resolve(b)).toLowerCase();
const mentions = (text, root) => {
  const esc = slash(path.resolve(root)).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(esc + '(?![\\w.-])').test(slash(text).replace(/\/{2,}/g, '/').toLowerCase());
};
export function connect({ root, action, target, after, dry, home = os.homedir() }) {
  if (!['on', 'off', 'status'].includes(action)) fail('connect needs on, off or status');
  const kb = loadKb(root);
  const { cfg, L } = kb;
  const base = path.join(home, '.claude');
  const rulesDir = path.join(base, 'rules');
  const setFile = path.join(base, 'settings.json');
  const ruleFile = path.join(rulesDir, `kb-${path.basename(path.resolve(root)).replace(/[^\p{L}\p{N}_-]+/gu, '-')}.md`);
  const MARK = /^<!-- kb-init:connect root="([^"]*)" dir=(added|kept) -->/;
  const cur = exists(ruleFile) ? readText(ruleFile) : null;
  const mark = cur && cur.match(MARK);
  const ours = !!(mark && samePath(mark[1], root));
  let mdFiles = [];
  try { mdFiles = fs.readdirSync(rulesDir).filter(f => f.endsWith('.md')).map(f => path.join(rulesDir, f)); } catch { /* 없음 */ }
  const manual = [path.join(base, 'CLAUDE.md'), ...mdFiles].filter(f => exists(f) && !(ours && f === ruleFile) && mentions(readText(f), root));
  let rawSet = null, set = {};
  if (exists(setFile)) {
    rawSet = fs.readFileSync(setFile, 'utf8');
    try { set = JSON.parse(rawSet.replace(/^\uFEFF/, '')); } catch (e) { fail(`settings.json is not valid JSON — fix it first: ${setFile} (${e.message})`); }
  }
  const dirs = (set.permissions && Array.isArray(set.permissions.additionalDirectories)) ? set.permissions.additionalDirectories : [];
  const listed = dirs.some(d => typeof d === 'string' && samePath(d.replace(/^~(?=[\\/])/, () => home), root));
  if (action === 'status') return { text: JSON.stringify({ connected: ours, file: ruleFile, line: ours ? (cur.match(/^- .*$/m) || [''])[0] : '', readableFromOtherFolders: listed, writtenByHand: manual.map(slash) }, null, 2) };

  const writeSettings = next => {
    const lines = [];
    if (rawSet != null) {
      const d = new Date(), p = n => String(n).padStart(2, '0');
      const bak = `${setFile}.bak-kb-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
      fs.copyFileSync(setFile, bak); lines.push('BACKUP ' + bak);
    }
    fs.mkdirSync(base, { recursive: true });
    const eol = rawSet && rawSet.includes('\r\n') ? '\r\n' : '\n';
    const ind = ((rawSet || '').match(/^\{\r?\n([ \t]+)/) || [])[1] || '  ';
    fs.writeFileSync(setFile, (JSON.stringify(next, null, ind) + '\n').replace(/\n/g, eol));
    return lines;
  };

  if (action === 'on') {
    const targets = cfg.targets || [];
    let tgt = target || '';
    if (cfg.mode !== 'shared' && !targets.length) { if (tgt) fail('this knowledge base has no target folders — leave out --target'); }
    else if (!goodName(tgt) || !isDir(path.join(root, tgt))) fail('--target must be an existing folder of the knowledge base (in shared mode, this PC\'s folder)');
    if (!L.after[after]) fail('--after must be none, commit or push');
    if (!units(readText(kb.md)).some(u => u.key === units(tpl(cfg.lang, 'claude-remote.md'))[0].key)) fail('the knowledge base has no rules for other folders yet — run: update --apply remote');
    if (cur && !ours) fail(`refusing: ${ruleFile} already exists and was not made by connect`);
    if (manual.length) fail(`refusing: this PC already points at the knowledge base by hand in ${manual.join(', ')} — remove that part first, or keep it and skip connect`);
    const dirFlag = ours ? mark[2] : listed ? 'kept' : 'added';
    const body = `<!-- kb-init:connect root="${slash(path.resolve(root))}" dir=${dirFlag} -->\n` + render(tpl(cfg.lang, 'connect-rule.md'), { KB_ROOT: slash(path.resolve(root)), TARGET_NAME: tgt || L.noTarget, AFTER: L.after[after] }, { todo: !!cfg.todo, inventory: !!cfg.inventory, artifacts: !!(cfg.artifacts && cfg.artifacts.file) });
    const plan = [`${cur ? 'REPLACE' : 'CREATE'} ${ruleFile}`, ...(listed ? [] : [`ADD ${setFile} permissions.additionalDirectories += ${slash(path.resolve(root))}`])];
    if (dry) return { text: [...plan, '---', body.trimEnd(), '---', 'PLAN connect — nothing was written'].join('\n') };
    const lines = [];
    if (!listed) lines.push(...writeSettings({ ...set, permissions: { ...(set.permissions || {}), additionalDirectories: [...dirs, slash(path.resolve(root))] } }));
    fs.mkdirSync(rulesDir, { recursive: true });
    fs.writeFileSync(ruleFile, body);
    return { text: [...lines, ...plan, 'OK connected — new sessions pick it up'].join('\n') };
  }
  // off
  if (!ours) fail(`not connected by kb-init: ${ruleFile}${manual.length ? ` (written by hand: ${manual.join(', ')})` : ''}`);
  const dropDir = mark[2] === 'added' && listed;
  const plan = [`DELETE ${ruleFile}`, ...(dropDir ? [`REMOVE ${setFile} permissions.additionalDirectories -= ${slash(path.resolve(root))}`] : [])];
  if (dry) return { text: [...plan, 'PLAN disconnect — nothing was written'].join('\n') };
  const lines = [];
  if (dropDir) {
    const left = dirs.filter(d => !(typeof d === 'string' && samePath(d.replace(/^~(?=[\\/])/, () => home), root)));
    const perm = { ...set.permissions };
    if (left.length) perm.additionalDirectories = left; else delete perm.additionalDirectories;
    const next = { ...set, permissions: perm };
    if (!Object.keys(perm).length) delete next.permissions;
    lines.push(...writeSettings(next));
  }
  fs.rmSync(ruleFile);
  return { text: [...lines, ...plan, 'OK disconnected'].join('\n') };
}

// ---------- 명령 ----------
function guard(root) {
  if (exists(root) && !isDir(root)) fail(`--root is not a folder: ${root}`);
  for (const p of ['CLAUDE.md', path.join('.claude', 'kb-dashboard.json')]) {
    if (exists(path.join(root, p))) fail(`refusing: ${path.join(root, p)} already exists — this folder already has rules or a dashboard config (kb-init never overwrites or merges)`);
  }
}

function readAnswers(file, root) {
  if (!file) fail('--answers <json file> is required');
  let raw;
  try { raw = JSON.parse(readText(path.resolve(file))); } catch (e) { fail(`answers file is not readable JSON: ${file} (${e.message})`); }
  return normalize(raw, root);
}

export function plan({ root, answers }) {
  guard(root);
  const files = buildFiles(answers);
  const lines = files.map(f => (exists(path.join(root, f.path)) ? 'EXISTS ' : 'CREATE ') + f.path);
  const ex = lines.filter(l => l.startsWith('EXISTS')).length;
  return { text: [...lines, `PLAN ${root} create=${files.length - ex} exists=${ex}`].join('\n') };
}

export function apply({ root, answers }) {
  guard(root);
  const files = buildFiles(answers);
  let created = 0, skipped = 0;
  for (const f of files) {
    const dst = path.join(root, f.path);
    if (exists(dst)) { skipped++; continue; }
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, f.content, { flag: 'wx' });
    created++;
  }
  return { text: `OK ${root} created=${created} skipped=${skipped}`, created, skipped, files };
}

// ---------- selftest: 임시 폴더에 만들고 지운다 ----------
export async function selftest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-init-'));
  let n = 0;
  const ok = (cond, label) => { if (!cond) throw new Fail('selftest FAIL: ' + label, 1); n++; };
  const throws = (fn, label) => { let t = false; try { fn(); } catch (e) { t = e instanceof Fail; } ok(t, label); };
  const walk = (dir, out = []) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p, out); else out.push(p); } return out; };
  const texts = dir => walk(dir).filter(f => !f.endsWith('.gitkeep')).map(f => [f, fs.readFileSync(f, 'utf8')]);
  try {
    // 1. ko · 대상 2개 + 공용 · 타입 전부
    const r1 = path.join(tmp, 'ko');
    const A1 = normalize({ lang: 'ko', targets: [{ dir: 'work', kind: 'work' }, { dir: 'home', kind: 'personal' }], shared: 'common' }, r1);
    const res1 = apply({ root: r1, answers: A1 });
    ok(res1.created === buildFiles(A1).length && res1.skipped === 0, 'apply creates every planned file');
    for (const p of ['CLAUDE.md', 'README.md', '.gitignore', '.claude/kb-dashboard.json', '.claude/skills/todo/SKILL.md',
      'work/CLAUDE.md', 'work/할일.md', 'work/아티팩트.md', 'home/팁/.gitkeep', 'home/보관/.gitkeep', 'common/참고/.gitkeep', 'common/프롬프트/.gitkeep'])
      ok(exists(path.join(r1, p)), 'created: ' + p);
    // 2. 남은 템플릿 표시 없음
    ok(texts(r1).every(([, t]) => !t.includes('{{') && !t.includes('<!--if') && !t.includes('<!--endif')), 'no template markers left');
    ok(fs.readFileSync(path.join(r1, 'work/CLAUDE.md'), 'utf8').includes('회사 정보 취급') && !fs.readFileSync(path.join(r1, 'home/CLAUDE.md'), 'utf8').includes('회사 정보 취급'), 'work-only block only in work target');
    // 3. 거부
    throws(() => apply({ root: r1, answers: A1 }), 'second apply refused (root CLAUDE.md)');
    const r3 = path.join(tmp, 'cfg-only');
    fs.mkdirSync(path.join(r3, '.claude'), { recursive: true }); fs.writeFileSync(path.join(r3, '.claude/kb-dashboard.json'), '{}');
    throws(() => plan({ root: r3, answers: A1 }), 'existing dashboard config refused');
    // 4. 있는 파일은 건드리지 않는다
    const r4 = path.join(tmp, 'keep');
    fs.mkdirSync(r4); fs.writeFileSync(path.join(r4, '.gitignore'), 'mine\r\n');
    const res4 = apply({ root: r4, answers: normalize({ lang: 'ko' }, r4) });
    ok(fs.readFileSync(path.join(r4, '.gitignore'), 'utf8') === 'mine\r\n' && res4.skipped >= 1, 'existing file left byte-identical');
    ok(plan({ root: path.join(tmp, 'fresh'), answers: normalize({ lang: 'ko' }, tmp) }).text.split('\n').pop().startsWith('PLAN '), 'plan on a missing folder');
    ok(!exists(path.join(tmp, 'fresh')), 'plan writes nothing');
    // 5. 대시보드 설정
    const cfg = JSON.parse(fs.readFileSync(path.join(r1, '.claude/kb-dashboard.json'), 'utf8'));
    ok(cfg.types.join() === TYPE_KEYS.map(k => PRESET.ko.types[k][0]).join() && cfg.tipType === '팁' && cfg.todo && cfg.todo.file === '할일.md', 'dashboard config types, tip, todo');
    ok(cfg.targets.join() === 'work,home,common' && cfg.targets.every(t => isDir(path.join(r1, t))), 'dashboard targets exist');
    // 6. 분류 표
    const root1 = fs.readFileSync(path.join(r1, 'CLAUDE.md'), 'utf8');
    ok(TYPE_KEYS.every(k => root1.includes(`| \`${PRESET.ko.types[k][0]}\` |`)) && root1.includes('| `할일` |') && root1.includes('| `아티팩트` |'), 'classification table rows');
    ok(root1.includes('`<대상>/회의/`') && root1.includes('어느 쪽인지 묻는다'), 'multi-target wording');
    ok(root1.includes('| `산출물` | 밖으로 내는 결과물') && root1.includes('(`산출물`만 예외)') && !cfg.types.includes('산출물') && cfg.types.includes('정책') && isDir(path.join(r1, 'home/정책')), 'outputs row in the table but not in types; policy type');
    ok(exists(path.join(r1, '.claude/skills/refresh/SKILL.md')) && !exists(path.join(r1, '.claude/skills/sync')) && !fs.readFileSync(path.join(r1, 'README.md'), 'utf8').includes('/sync'), 'refresh comes with todos, sync only with todos and inventory');
    // 7. en · 루트 하나 · 가벼운 타입 · 할일 없음
    const r7 = path.join(tmp, 'en');
    const A7 = normalize({ lang: 'en', types: ['howto', 'tip', 'reference'], todo: false }, r7);
    apply({ root: r7, answers: A7 });
    ok(!exists(path.join(r7, 'todo.md')) && !exists(path.join(r7, '.claude/skills/todo')), 'todo off: no todo file or skill');
    ok(exists(path.join(r7, 'howto/.gitkeep')) && exists(path.join(r7, 'artifacts.md')) && !exists(path.join(r7, 'meeting')), 'en single-folder layout');
    ok(texts(r7).every(([, t]) => !/[가-힣]/.test(t)), 'en output has no Hangul');
    ok(!exists(path.join(r7, '.claude/skills/refresh')) && texts(r7).every(([, t]) => !/\/(todo|refresh|sync)\b|`todo`|`inventory`|`policy`/.test(t)), 'nothing left of the features that were not chosen');
    const cfg7 = JSON.parse(fs.readFileSync(path.join(r7, '.claude/kb-dashboard.json'), 'utf8'));
    ok(cfg7.targets.length === 0 && !cfg7.todo && cfg7.types.join() === 'howto,tip,reference', 'en dashboard config');
    // 8. 짝 대조
    const keys = o => Object.keys(o).sort().join();
    ok(keys(PRESET.ko) === keys(PRESET.en) && keys(PRESET.ko.types) === keys(PRESET.en.types), 'ko/en preset keys match');
    const names = l => fs.readdirSync(path.join(TEMPLATES, l)).sort().join();
    ok(names('ko') === names('en') && names('ko') === [...TEMPLATE_FILES].sort().join(), 'ko/en template file sets match');
    // 9. 잘못된 답
    throws(() => normalize({ lang: 'jp' }, tmp), 'bad lang');
    throws(() => normalize({ lang: 'ko', targets: [{ dir: 'a/b', kind: 'work' }] }, tmp), 'dir with a slash');
    throws(() => normalize({ lang: 'ko', shared: 'common' }, tmp), 'shared without targets');
    throws(() => normalize({ lang: 'ko', types: ['diary'] }, tmp), 'unknown type key');
    throws(() => normalize({ lang: 'ko', commandPrefix: 'KB_' }, tmp), 'bad prefix');
    ok(normalize({ lang: 'ko', types: ['tip'] }, tmp).types.join() === 'tip,reference', 'reference always added');
    // 10. 접두사
    const r10 = path.join(tmp, 'prefix');
    apply({ root: r10, answers: normalize({ lang: 'ko', commandPrefix: 'kb-' }, r10) });
    ok(/^name: kb-log$/m.test(fs.readFileSync(path.join(r10, '.claude/skills/kb-log/SKILL.md'), 'utf8')), 'prefixed skill name');
    ok(fs.readFileSync(path.join(r10, 'README.md'), 'utf8').includes('`/kb-find <질문>`'), 'prefixed command in README');
    ok(fs.readFileSync(path.join(r10, 'CLAUDE.md'), 'utf8').includes('`/kb-refresh`가 쓴다') && /^name: kb-refresh$/m.test(fs.readFileSync(path.join(r10, '.claude/skills/kb-refresh/SKILL.md'), 'utf8')), 'prefix reaches the refresh skill');
    ok(buildFiles(normalize({ lang: 'ko', dashboardCmd: '/some-plugin:board' }, tmp)).find(f => f.path === 'CLAUDE.md').content.includes('skills/board/scripts/'), 'script folder follows the dashboard skill name');
    // 11. kb-dashboard 교차 검증(형제 폴더에 있을 때만)
    const dashJs = path.join(HERE, '..', '..', 'kb-dashboard', 'scripts', 'kb-dashboard.mjs');
    let skipped = false;
    if (exists(dashJs)) {
      const D = await import(pathToFileURL(dashJs).href);
      for (const r of [r1, r7, r10]) {
        const c = JSON.parse(D.check({ root: r }).text);
        ok(c.missingTargets.length === 0 && c.targets.every(t => t.warningList.length === 0), 'kb-dashboard check clean: ' + path.basename(r));
      }
      ok(D.addArtifact({ root: r1, cfg: D.loadConfig(r1), target: 'work', url: 'https://example.com/a', title: 't' }).status === 'OK', 'kb-dashboard add-artifact on generated file');
      const c1 = JSON.parse(D.check({ root: r1 }).text);
      ok(c1.targets[0].artifacts === 1 && c1.targets[0].warningList.length === 0, 'artifact line scanned');
    } else skipped = true;
    // 12. 인벤토리(기본 해제)
    ok(!exists(path.join(r1, 'work/인벤토리.md')) && !JSON.parse(fs.readFileSync(path.join(r1, '.claude/kb-dashboard.json'), 'utf8')).inventory && !root1.includes('인벤토리 관리'), 'inventory off by default');
    const r12 = path.join(tmp, 'inv');
    const A12 = normalize({ lang: 'ko', targets: [{ dir: 'work', kind: 'work' }], inventory: true }, r12);
    apply({ root: r12, answers: A12 });
    const cfg12 = JSON.parse(fs.readFileSync(path.join(r12, '.claude/kb-dashboard.json'), 'utf8'));
    const root12 = fs.readFileSync(path.join(r12, 'CLAUDE.md'), 'utf8');
    ok(exists(path.join(r12, 'work/인벤토리.md')) && cfg12.inventory.file === '인벤토리.md' && cfg12.todo.sinceKey === '대기', 'inventory on: file and config');
    ok(root12.includes('| `인벤토리` |') && root12.includes('## 인벤토리 관리'), 'inventory on: table row and section');
    const r12e = path.join(tmp, 'inv-en');
    apply({ root: r12e, answers: normalize({ lang: 'en', inventory: true }, r12e) });
    ok(exists(path.join(r12e, 'inventory.md')) && texts(r12e).every(([, t]) => !/[가-힣]/.test(t)), 'en inventory has no Hangul');
    ok(exists(path.join(r12, '.claude/skills/sync/SKILL.md')) && exists(path.join(r12e, '.claude/skills/sync/SKILL.md')) && root12.includes('단 `할일`·`아티팩트`·`인벤토리`·`산출물`은'), 'sync skill with todos and inventory; list files kept out of types');
    throws(() => normalize({ lang: 'ko', inventory: 'yes' }, tmp), 'inventory must be boolean');
    if (exists(dashJs)) {
      const D = await import(pathToFileURL(dashJs).href);
      for (const r of [r12, r12e]) {
        const c = JSON.parse(D.check({ root: r }).text);
        ok(c.targets.every(t => t.warningList.length === 0 && t.inventory === 0), 'kb-dashboard check clean with inventory: ' + path.basename(r));
      }
    }
    // 13. 공유 모드
    const r13 = path.join(tmp, 'shared');
    apply({ root: r13, answers: normalize({ lang: 'ko', mode: 'shared', targets: [{ dir: 'pc-one', kind: 'personal' }], shared: 'common', inventory: true }, r13) });
    const cfg13 = JSON.parse(fs.readFileSync(path.join(r13, '.claude/kb-dashboard.json'), 'utf8'));
    ok(cfg13.mode === 'shared' && cfg13.share.common === 'common' && cfg13.share.dir === 'dashboard', 'shared mode: dashboard config');
    ok(exists(path.join(r13, 'common/회의/.gitkeep')) && exists(path.join(r13, 'common/인벤토리.md')) && exists(path.join(r13, 'pc-one/할일.md')), 'shared mode: common gets every type folder and the inventory file');
    const root13 = fs.readFileSync(path.join(r13, 'CLAUDE.md'), 'utf8');
    ok(root13.includes('PC 폴더와 common') && root13.includes('kb-dashboard.pc') && !root13.includes('어느 쪽인지 묻는다'), 'shared mode: root CLAUDE.md wording');
    ok(fs.readFileSync(path.join(r13, 'README.md'), 'utf8').includes('git sparse-checkout set .claude dashboard common'), 'shared mode: README sparse line');
    ok(texts(r13).every(([, t]) => !t.includes('{{') && !t.includes('<!--if') && !t.includes('<!--endif')), 'shared mode: no template markers left');
    const r13e = path.join(tmp, 'shared-en');
    apply({ root: r13e, answers: normalize({ lang: 'en', mode: 'shared', targets: [{ dir: 'pc-one', kind: 'work' }], shared: 'common' }, r13e) });
    ok(texts(r13e).every(([, t]) => !/[가-힣]/.test(t)), 'shared mode en has no Hangul');
    throws(() => normalize({ lang: 'ko', mode: 'shared', targets: [{ dir: 'a', kind: 'work' }, { dir: 'b', kind: 'work' }], shared: 'c' }, tmp), 'shared mode needs exactly one target');
    throws(() => normalize({ lang: 'ko', mode: 'shared', targets: [{ dir: 'a', kind: 'work' }] }, tmp), 'shared mode needs a common folder');
    throws(() => normalize({ lang: 'ko', mode: 'x' }, tmp), 'bad mode');
    ok(normalize({ lang: 'ko' }, tmp).mode === 'local' && !('mode' in cfg) && !('share' in cfg), 'no mode means local, config unchanged');
    // 14. 합류
    const before13 = fs.readFileSync(path.join(r13, 'CLAUDE.md'), 'utf8');
    ok(join({ root: r13, pc: 'pc-two', kind: 'work', dry: true }).text.split('\n').pop().startsWith('PLAN ') && !exists(path.join(r13, 'pc-two')), 'join --dry writes nothing');
    const j = join({ root: r13, pc: 'pc-two', kind: 'work' });
    ok(j.created > 0 && fs.readFileSync(path.join(r13, 'pc-two/CLAUDE.md'), 'utf8').includes('회사 정보 취급') && exists(path.join(r13, 'pc-two/할일.md'))
      && exists(path.join(r13, 'pc-two/회의/.gitkeep')) && exists(path.join(r13, 'pc-two/인벤토리.md')), 'join creates one PC folder');
    ok(fs.readFileSync(path.join(r13, 'CLAUDE.md'), 'utf8') === before13 && join({ root: r13, pc: 'pc-two', kind: 'work' }).created === 0, 'join leaves root files alone and is repeatable');
    throws(() => join({ root: r1, pc: 'pc-two', kind: 'work' }), 'join refuses a local-mode knowledge base');
    throws(() => join({ root: r13, pc: 'common', kind: 'work' }), 'join refuses the common folder name');
    if (exists(dashJs)) {
      const D = await import(pathToFileURL(dashJs).href);
      ok(D.loadConfig(r13).mode === 'shared', 'kb-dashboard reads shared mode');
      const c13 = JSON.parse(D.check({ root: r13 }).text);
      ok(c13.targets.every(t => t.warningList.length === 0), 'kb-dashboard check clean on a shared knowledge base');
    }
    // 15. 갱신 — 읽기 전용이 기본, 빠진 것만 더한다
    const snap = dir => JSON.stringify(walk(dir).sort().map(f => [f, createHash('sha256').update(fs.readFileSync(f)).digest('hex')]));
    for (const r of [r1, r7, r10, r12, r12e, r13, r13e]) {
      const b = snap(r);
      const u = update({ root: r });
      ok(snap(r) === b && !u.items.some(i => i.state === 'MISSING' || i.state === 'DIFFERS' || i.state === 'COMMAND'), 'update on a fresh knowledge base finds nothing and writes nothing: ' + path.basename(r) + ' ' + u.items.filter(i => i.state !== 'OPTIONAL').map(i => i.state + ' ' + i.id).join());
    }
    const r15 = path.join(tmp, 'old');
    fs.mkdirSync(path.join(r15, '.claude', 'commands'), { recursive: true });
    fs.writeFileSync(path.join(r15, '.claude/commands/refresh.md'), 'mine\n');
    fs.writeFileSync(path.join(r15, '.claude/kb-dashboard.json'), JSON.stringify({ lang: 'ko', targets: [], types: ['절차', '참고'], custom: 1, todo: { file: '할일.md', states: ['할일', '완료'], done: '완료' }, artifacts: { outputsDir: '산출물' } }));
    fs.writeFileSync(path.join(r15, 'CLAUDE.md'), '# old\r\n\r\n## 분류 체계\r\n\r\n| type | 무엇 |\r\n| --- | --- |\r\n| `절차` | 내 설명 |\r\n| `참고` | 나머지 |\r\n\r\n### 할일 관리 (내 방식)\r\n\r\n내 규칙\r\n\r\n## 문서 작성 원칙\r\n\r\n내 원칙\r\n');
    const b15 = snap(r15);
    const u15 = update({ root: r15 });
    const st15 = id => (u15.items.find(i => i.id === id) || {}).state;
    ok(snap(r15) === b15 && st15('row:산출물') === 'MISSING' && st15('type:정책') === 'OPTIONAL' && st15('section:할일 관리') === 'DIFFERS' && st15('section:비밀 정보') === 'MISSING'
      && st15('skill:refresh') === 'COMMAND' && st15('skill:log') === 'MISSING' && st15('config:todo.dueKey') === 'MISSING' && st15('remote') === 'OPTIONAL', 'update on an unmarked knowledge base: differences only');
    throws(() => update({ root: r15, apply: 'section:할일 관리' }), 'update never overwrites an edited section');
    throws(() => update({ root: r15, apply: 'skill:refresh' }), 'update does not duplicate a command');
    update({ root: r15, apply: 'row:산출물,type:정책,section:대시보드 스크립트,section:종합 화면,section:비밀 정보,skill:log,config:todo.dueKey' });
    const md15 = fs.readFileSync(path.join(r15, 'CLAUDE.md'), 'utf8');
    const cfg15 = JSON.parse(fs.readFileSync(path.join(r15, '.claude/kb-dashboard.json'), 'utf8'));
    ok(!/[^\r]\n/.test(md15) && md15.includes('| `절차` | 내 설명 |') && md15.includes('내 규칙') && md15.includes('내 원칙') && md15.indexOf('| `산출물`') < md15.indexOf('| `참고`')
      && md15.indexOf('## 대시보드 스크립트') < md15.indexOf('## 문서 작성 원칙') && md15.indexOf('## 비밀 정보') > md15.indexOf('## 문서 작성 원칙'), 'update adds in place and keeps the user\'s text and line endings');
    ok(cfg15.types.join() === '절차,정책,참고' && cfg15.custom === 1 && cfg15.todo.dueKey === '기한' && exists(path.join(r15, '.claude/skills/log/SKILL.md')) && fs.readFileSync(path.join(r15, '.claude/commands/refresh.md'), 'utf8') === 'mine\n', 'update keeps other config keys and files');
    ok(md15.indexOf('## 대시보드 스크립트') < md15.indexOf('## 종합 화면') && md15.indexOf('## 종합 화면') < md15.indexOf('## 문서 작성 원칙') && md15.includes('pin --root') && !md15.includes('그 파일을 커밋할지 묻는다'), 'update adds the overview section in its place');
    for (const [l, h] of [['ko', '## 종합 화면'], ['en', '## Overview page']]) { const c = tpl(l, 'claude-root.md'); ok(c.includes(h) && ['pin --root', 'unpin', 'project --root'].every(x => c.includes(x)), l + ' template tells how to pin and describe'); }
    const u15b = update({ root: r15 });
    ok(!u15b.items.some(i => ['row:산출물', 'type:정책', 'section:비밀 정보', 'skill:log'].includes(i.id)), 'applied items are gone from the next check');
    fs.appendFileSync(path.join(r7, 'CLAUDE.md'), '\n<!-- some-tool: note -->\n');
    ok(!update({ root: r7 }).items.some(i => i.state === 'DIFFERS'), 'an HTML comment is not a difference');
    // 16. 연결 — 가짜 홈
    const H = path.join(tmp, 'fake-home');
    const setF = path.join(H, '.claude', 'settings.json');
    fs.mkdirSync(path.dirname(setF), { recursive: true });
    fs.writeFileSync(setF, JSON.stringify({ model: 'x', permissions: { deny: ['Read(**/.env)'] } }, null, 2) + '\n');
    const set0 = fs.readFileSync(setF, 'utf8');
    const con = (action, a = {}) => connect({ root: r1, action, home: H, ...a });
    throws(() => con('on', { target: 'home', after: 'none' }), 'connect needs the rules in the knowledge base first');
    update({ root: r1, apply: 'remote' });
    const root1b = fs.readFileSync(path.join(r1, 'CLAUDE.md'), 'utf8');
    ok(root1b.includes('## 다른 폴더 세션의 할일 기록') && root1b.includes('## 다른 폴더 세션의 아티팩트 기록') && !root1b.includes('다른 폴더 세션의 인벤토리 기록') && !update({ root: r1 }).items.some(i => i.state !== 'OPTIONAL'), 'remote rules only for the chosen files');
    throws(() => con('on', { target: 'nope', after: 'none' }), 'connect needs an existing target');
    throws(() => con('on', { target: 'home' }), 'connect asks what to do after recording');
    ok(con('on', { target: 'home', after: 'commit', dry: true }).text.includes('PLAN') && fs.readFileSync(setF, 'utf8') === set0 && !exists(path.join(H, '.claude/rules')), 'connect --dry writes nothing');
    con('on', { target: 'home', after: 'commit' });
    const rule = fs.readFileSync(path.join(H, '.claude/rules/kb-ko.md'), 'utf8');
    const set1 = JSON.parse(fs.readFileSync(setF, 'utf8'));
    ok(rule.includes('기록 뒤: `커밋`') && rule.includes('할일 기록') && !rule.includes('인벤토리') && set1.permissions.additionalDirectories.length === 1 && set1.permissions.deny.length === 1 && set1.model === 'x', 'connect writes the rule file and one folder entry');
    ok(fs.readdirSync(path.join(H, '.claude')).some(f => f.startsWith('settings.json.bak-kb-')) && JSON.parse(con('status').text).connected, 'settings backed up, status connected');
    con('on', { target: 'work', after: 'push' });
    ok(JSON.parse(fs.readFileSync(setF, 'utf8')).permissions.additionalDirectories.length === 1 && fs.readFileSync(path.join(H, '.claude/rules/kb-ko.md'), 'utf8').includes('`work`'), 'connecting again replaces its own file only');
    fs.writeFileSync(setF, JSON.stringify({ ...JSON.parse(fs.readFileSync(setF, 'utf8')), later: true }, null, 2) + '\n');
    con('off');
    ok(fs.readFileSync(setF, 'utf8') === JSON.stringify({ ...JSON.parse(set0), later: true }, null, 2) + '\n' && !exists(path.join(H, '.claude/rules/kb-ko.md')), 'disconnect removes only its own entry and keeps later changes');
    fs.writeFileSync(path.join(H, '.claude/rules/mine.md'), `notes go to ${r1}\n`);
    throws(() => con('on', { target: 'home', after: 'none' }), 'connect refuses when the PC is already wired by hand');
    ok(JSON.parse(con('status').text).writtenByHand.length === 1, 'status shows the hand-written link');
    return `selftest OK (${n} checks${skipped ? ', dashboard cross-check skipped' : ''})`;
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
    if (k === 'dry') { o.dry = true; continue; }
    if (i + 1 >= argv.length) fail(`missing value for --${k}`);
    o[k] = argv[++i];
  }
  return o;
}

async function main() {
  const o = parseArgs(process.argv.slice(3));
  const cmd = process.argv[2];
  if (cmd === 'selftest') return selftest();
  if (cmd === 'plan' || cmd === 'apply') {
    if (!o.root) fail('--root <folder> is required');
    const root = path.resolve(o.root);
    const answers = readAnswers(o.answers, root);
    return (cmd === 'plan' ? plan : apply)({ root, answers }).text;
  }
  if (cmd === 'update') {
    if (!o.root) fail('--root <folder> is required');
    return update({ root: path.resolve(o.root), apply: o.apply, show: o.show, dashboardCmd: o['dashboard-cmd'] }).text;
  }
  if (cmd === 'connect') {
    if (!o.root) fail('--root <folder> is required');
    return connect({ root: path.resolve(o.root), action: o._[0], target: o.target, after: o.after, dry: o.dry }).text;
  }
  if (cmd === 'join') {
    if (!o.root) fail('--root <folder> is required');
    return join({ root: path.resolve(o.root), pc: o.pc, kind: o.kind, dry: o.dry }).text;
  }
  fail('usage: node kb-init.mjs <plan|apply|selftest> --root <folder> --answers <json file> | update --root <folder> [--apply <ids|missing>] [--show <id>] | connect <on|off|status> --root <folder> [--target <name>] [--after none|commit|push] [--dry] | join --root <folder> --pc <name> --kind <work|personal> [--dry]');
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  main().then(t => console.log(t), e => {
    if (e instanceof Fail) { console.error(e.message); process.exit(e.code); }
    console.error(e); process.exit(1);
  });
}
