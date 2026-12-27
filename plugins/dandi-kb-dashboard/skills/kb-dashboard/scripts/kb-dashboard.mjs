#!/usr/bin/env node
// kb-dashboard — 마크다운 지식 베이스를 로컬 HTML 한 장으로 모아 본다(보기 전용).
// 사용: node kb-dashboard.mjs <build|add-artifact|add-inventory|set-todo|pin|unpin|project|skill|repos|check|mode|pc-add|share-check|selftest> --root <저장소> [옵션]
// 원칙: 저장소 규칙은 <저장소>/.claude/kb-dashboard.json만 믿는다 · 외부 패키지 없음(Node 18+) ·
//       한 줄 기록(add-artifact·add-inventory·set-todo)과 설정의 overview(pin·unpin·project) 외에는 저장소에 쓰지 않는다 · 페이지는 저장소 밖에만 만든다 · 외부 리소스를 싣지 않는다.
//       예외는 공유 모드(mode: "shared")다 — <저장소>/dashboard/ 두 파일만 쓰고 커밋·푸시한다(share.mjs).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { probe, readClaude, worktrees, judgeTask, dateFlags, isUserTask, parseEvery, everyOfTask } from './inventory.mjs';
import { SHARE_SCHEMA, HIDE_KEYS, DEFAULT_HIDE, OPT_IN, hiddenOf, validPcName, runGit, classifyGit, getPcName, setPcName, readPcs, writePc, sanitize, redact,
  scanSecrets, reviewStrings, syncState, pullRebase, commitAndPush } from './share.mjs';
import { OT, hasOverview, shapeOverview, aggregate, buildOverviewHtml, shortRole, jobKind } from './overview.mjs';
import { gatherSkills as readSkills, parseSkillMeta, ORIGINS } from './skills.mjs';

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
    badInv: '인벤토리 줄 형식이 아님', badArt: '아티팩트 줄에 URL이 없음', inv: '인벤토리', invCare: '챙길 것', invUnrec: '미기록 (이 PC)', invSnap: '이 PC 실물',
    invOther: '다른 PC — 기록만', invNoProbe: '실물을 읽지 못했습니다', invUnrecHint: '이 PC에서 사용자가 만든 것으로 보이는데 어느 인벤토리에도 없습니다. 스킬의 「인벤토리」로 등록할 수 있습니다.',
    fFailed: '결과 코드 {x}', fStale: '{n}일째 미실행', fMissing: '실물 없음', fDisabled: '사용 안 함', fNoExe: '실행 파일 없음',
    fNoScript: '스크립트 없음', fVersioned: '버전이 든 경로', fOverdue: '{n}일 경과', fSoon: 'D-{n}', fWaiting: '대기 {n}일',
    lastRun: '마지막 실행', nextRun: '다음 실행', days: '{n}일', sEnv: '환경변수 이름', sStartup: '시작 앱', sMcp: 'MCP 서버',
    sPlugins: '플러그인·마켓·업데이트 채널', sPluginHooks: '플러그인 hook', sWorktrees: '남은 작업 트리',
    wStop: '멈춤 의심', wOver: '기한 경과', wSoon: '7일 안 만료', wFail: '점검 실패', wTail: '이 내용을 사용자에게 한 줄로 알리고 /dandi-kb-dashboard:kb-dashboard 로 확인하라고 안내한다.',
    ag: '직원', agGlobal: '전역 (~/.claude/agents)', agLines: '이 팀의 인벤토리 줄', agNone: '직원 파일 없음',
    textSize: '글자 크기', sizeM: '보통', sizeL: '크게', sizeXL: '아주 크게', unit: '건', homeTitle: '오늘의 현황',
    weekdays: ['일', '월', '화', '수', '목', '금', '토'],
    agGlobalShort: '전역', agCards: '카드', agTable: '표', agViewAs: '보기 방식', agTeams: '팀', agMix: '모델 구성', agName: '이름', agModel: '모델',
    agEffort: '생각 깊이', agDesc: '맡은 일', agInherit: '기본값', agMore: '더 보기', agLess: '접기', agAuto: '이 팀의 자동화', unitP: '명',
    agHint: '각 저장소의 .claude/agents 아래 *.md 머리말(name·description·model·effort)만 읽습니다. 본문은 싣지 않습니다. 인벤토리 줄에 「프로젝트:<저장소 폴더명>」을 적으면 그 팀 아래에 함께 보입니다.',
    sk: '스킬', skMix: '출처', skCall: '부르는 말', skWhere: '있는 곳', skWho: '부르는 쪽', skDate: '바뀐 날', skDesc: '하는 일', skFrom: '받은 곳', unitS: '개',
    skO_dandi: '단디', skO_own: '직접 추가', skO_installed: '설치', skW_personal: '이 PC 전체', skW_project: '저장소', skW_plugin: '플러그인', skW_account: 'claude.ai 계정',
    skC_both: '나와 Claude', skC_user: '나만', skC_claude: 'Claude만', skC_off: '꺼짐',
    skHint: 'Claude가 기본으로 주는 스킬은 빼고, 머리말(이름·설명·인수)만 읽습니다. 본문은 싣지 않습니다. 단디 스킬은 이름으로, 설치한 스킬은 설치 기록으로 가립니다. 내려받은 파일을 손으로 넣은 것처럼 기록이 없는 스킬은 「직접 추가」로 나옵니다. 출처가 틀리면 Claude에게 말해 바로잡을 수 있습니다.',
    noBody: '공유 대시보드에는 본문을 싣지 않습니다. 저장소의 이 파일을 여십시오.', pcUpdated: '이 PC가 올린 시각',
    pcNever: '이 PC는 아직 대시보드를 올린 적이 없습니다.', sharedFoot: '공유 대시보드 — 보기 전용입니다. 각 PC에서 스킬을 호출할 때 그 PC의 탭이 갱신됩니다.',
    fShared: '스크립트 {n}개가 이 자리에 함께 걸림', fSameName: '이름이 같은 스크립트가 {n}개', dueSoon: '기한 임박',
    linkOn: '다른 폴더 기록 연결됨', linkOff: '다른 폴더 기록 연결 안 됨',
    ago: '{n}일 전', hiddenSecs: '이 PC가 공유하지 않기로 한 구획이 있습니다.',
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
    badInv: 'not an inventory line', badArt: 'artifact line has no URL', inv: 'Inventory', invCare: 'Needs attention', invUnrec: 'Not recorded (this PC)', invSnap: 'On this PC',
    invOther: 'Other PC — record only', invNoProbe: 'Could not read this PC', invUnrecHint: 'These look user-made on this PC but are in no inventory. Record them with the skill\'s "inventory" argument.',
    fFailed: 'exit code {x}', fStale: 'not run for {n} days', fMissing: 'not found on this PC', fDisabled: 'disabled', fNoExe: 'program missing',
    fNoScript: 'script missing', fVersioned: 'version-pinned path', fOverdue: '{n} days overdue', fSoon: 'due in {n} days', fWaiting: 'waiting {n} days',
    lastRun: 'Last run', nextRun: 'Next run', days: '{n}d', sEnv: 'Environment variable names', sStartup: 'Startup apps', sMcp: 'MCP servers',
    sPlugins: 'Plugins, marketplaces, update channel', sPluginHooks: 'Plugin hooks', sWorktrees: 'Leftover worktrees',
    wStop: 'possibly stopped', wOver: 'overdue', wSoon: 'expiring within 7 days', wFail: 'check failed', wTail: 'Tell the user in one line and suggest running /dandi-kb-dashboard:kb-dashboard.',
    ag: 'Agents', agGlobal: 'Global (~/.claude/agents)', agLines: 'Inventory lines for this team', agNone: 'No agent files',
    textSize: 'Text size', sizeM: 'Normal', sizeL: 'Large', sizeXL: 'Extra large', unit: '', homeTitle: 'Today',
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    agGlobalShort: 'Global', agCards: 'Cards', agTable: 'Table', agViewAs: 'View as', agTeams: 'Teams', agMix: 'Model mix', agName: 'Name', agModel: 'Model',
    agEffort: 'Effort', agDesc: 'Role', agInherit: 'default', agMore: 'More', agLess: 'Less', agAuto: 'Automation for this team', unitP: '',
    agHint: 'Reads only the frontmatter (name, description, model, effort) of *.md files under each repository\'s .claude/agents. The body is never included. An inventory line with "project:<repository folder name>" is shown under that team.',
    sk: 'Skills', skMix: 'Origin', skCall: 'Command', skWhere: 'Location', skWho: 'Called by', skDate: 'Changed', skDesc: 'What it does', skFrom: 'Source', unitS: '',
    skO_dandi: 'Dandi', skO_own: 'Added by hand', skO_installed: 'Installed', skW_personal: 'This PC', skW_project: 'Repository', skW_plugin: 'Plugin', skW_account: 'claude.ai account',
    skC_both: 'you and Claude', skC_user: 'you only', skC_claude: 'Claude only', skC_off: 'off',
    skHint: 'Skills that come with Claude are left out, and only the frontmatter (name, description, arguments) is read. The body is never included. Dandi skills are recognized by name and installed ones by their install record. A skill with no record, such as a downloaded file copied by hand, is listed as "Added by hand". If an origin is wrong, ask Claude to correct it.',
    noBody: 'The shared dashboard does not carry note text. Open this file in the repository.', pcUpdated: 'Last published by this PC',
    pcNever: 'This PC has not published to the dashboard yet.', sharedFoot: 'Shared dashboard — view-only. Each PC updates its own tab when the skill is called there.',
    fShared: '{n} scripts share this slot', fSameName: '{n} scripts have this name', dueSoon: 'Due soon',
    linkOn: 'connected for other folders', linkOff: 'not connected for other folders',
    ago: '{n}d ago', hiddenSecs: 'Some sections are not shared by this PC.',
  },
};
// 인벤토리 줄의 필드 이름 — 읽을 때는 두 언어 모두 받고, 쓸 때는 설정 lang을 따른다.
const IK = {
  ko: { kind: '종류', pc: 'PC', live: '실물', every: '주기', expires: '만료', ends: '종료', revert: '해제', since: '대기', check: '점검', project: '프로젝트', added: '등록', off: '끔', type: '인벤토리', heading: '인벤토리' },
  en: { kind: 'kind', pc: 'pc', live: 'live', every: 'every', expires: 'expires', ends: 'ends', revert: 'revert', since: 'since', check: 'check', project: 'project', added: 'added', off: 'off', type: 'inventory', heading: 'Inventory' },
};
const IK_FIELDS = ['kind', 'pc', 'live', 'every', 'expires', 'ends', 'revert', 'since', 'check', 'added', 'project'];
// 할일 줄의 필드 이름 — set-todo가 쓴다. 읽을 때는 두 언어 모두 받는다. (기한·대기 이름은 설정 todo.dueKey·sinceKey)
const TK = {
  ko: { project: '프로젝트', added: '등록', note: '현황', doneOn: '완료', checked: '확인', type: '할일', heading: '할일' },
  en: { project: 'project', added: 'added', note: 'status', doneOn: 'done', checked: 'checked', type: 'todo', heading: 'Todo' },
};
const tkIs = (k, name) => k === TK.ko[name] || k === TK.en[name];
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
  // 스킬 화면은 기본으로 켠다. 끄려면 "skills": false.
  if (cfg.skills != null && cfg.skills !== false) {
    const sk = cfg.skills;
    if (typeof sk !== 'object' || Array.isArray(sk)) fail('config "skills" must be an object, or false to turn it off');
    if (sk.repos != null) strArr(sk.repos, 'skills.repos', true);
    if (sk.origins != null && (typeof sk.origins !== 'object' || Array.isArray(sk.origins) || Object.values(sk.origins).some(v => !ORIGINS.includes(v)))) fail(`config "skills.origins" must look like { "<skill name>": "${ORIGINS.join('|')}" }`);
  }
  cfg.skills = cfg.skills === false ? null : { ...cfg.skills, repos: (cfg.skills && cfg.skills.repos) || [], origins: (cfg.skills && cfg.skills.origins) || {} };
  if (cfg.overview != null) {
    const ov = cfg.overview;
    const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
    if (!isObj(ov)) fail('config "overview" must be an object');
    if (ov.projects != null && (!isObj(ov.projects) || Object.values(ov.projects).some(p => !isObj(p) || ['alias', 'desc'].some(k => p[k] != null && typeof p[k] !== 'string')))) fail('config "overview.projects" must look like { "<name>": { "alias": "…", "desc": "…" } }');
    if (ov.pinned != null) strArr(ov.pinned, 'overview.pinned', true);
    for (const k of ['newDays', 'staleDays']) if (ov[k] != null && !(Number.isFinite(ov[k]) && ov[k] >= 0)) fail(`config "overview.${k}" must be a number of days`);
  }
  if (cfg.mode != null && !['local', 'shared'].includes(cfg.mode)) fail('config "mode" must be "local" or "shared"');
  if (cfg.share != null) {
    const sh = cfg.share;
    if (typeof sh !== 'object' || Array.isArray(sh)) fail('config "share" must be an object');
    if (sh.dir != null && !plainDir(sh.dir)) fail('config "share.dir" must be a plain folder name');
    if (sh.common != null && !plainDir(sh.common)) fail('config "share.common" must be a plain folder name');
    if (sh.redact != null) strArr(sh.redact, 'share.redact', true);
  }
  const out = { title: path.basename(path.resolve(root)), exclude: [], tipType: null, todo: null, artifacts: null, inventory: null, agents: null, overview: null, output: null, ...cfg, mode: cfg.mode || 'local', share: null };
  if (out.mode === 'shared') {
    out.share = { dir: 'dashboard', common: null, redact: [], ...cfg.share };
    const pcs = readPcs(path.join(root, out.share.dir, 'pcs')).filter(p => !p.bad && plainDir(p.dir));
    const seen = new Set();
    out.targets = [...pcs.map(p => p.dir), out.share.common, ...cfg.targets].filter(t => t && !seen.has(normCase(t)) && seen.add(normCase(t)));
  }
  return out;
}
const plainDir = s => typeof s === 'string' && !!s && s.trim() === s && s !== '..' && !s.startsWith('.') && !/[\\/<>:"|?*\x00-\x1f]/.test(s);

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

// 제목과 필드가 갈리는 자리 — 첫 「키:값」 앞의 「 — 」. 그 앞의 「 — 」는 제목의 일부다.
// 「 · 키:값」이 먼저 나오거나(「제목 — 메모 · 키:값」) 키가 없으면 첫 「 — 」에서 나눈다. 없으면 -1.
export function cutAt(s) {
  const dash = s.search(/ — (?=[^\s:]{1,12}:(?!\/\/))/), dot = s.search(/ · (?=[^\s:]{1,12}:(?!\/\/))/);
  return dash >= 0 && (dot < 0 || dash < dot) ? dash : s.indexOf(' — ');
}
// 「- 제목 — 키:값 · …」 → [제목, 필드]. 나눌 자리가 없으면 null.
function splitItem(line) {
  const m = String(line).match(/^- (.*)$/);
  const cut = m ? cutAt(m[1]) : -1;
  return cut > 0 ? [m[1].slice(0, cut).trim(), splitFields(m[1].slice(cut + 3))] : null;
}

const dateIn = v => (String(v || '').match(/\d{4}-\d{2}-\d{2}/) || [])[0] || '';
const todoField = (fields, is) => (fields.find(f => is(f[0])) || [])[1] || '';
// 할일의 날짜 판정 — 줄을 읽을 때와 종합 화면이 올라온 자료를 오늘 기준으로 다시 볼 때 같이 쓴다.
export function judgeTodo({ state, fields }, todoCfg, now = today()) {
  const open = state !== todoCfg.done;
  const daysTo = d => Math.round((Date.parse(d) - Date.parse(now)) / 86400000);
  const dueDate = todoCfg.dueKey ? dateIn(todoField(fields, k => k === todoCfg.dueKey)) : '';
  const overdue = !!(dueDate && dueDate < now && open);
  const left = dueDate && open && !overdue ? daysTo(dueDate) : null;
  const dueIn = left != null && left <= (todoCfg.soonDays == null ? 7 : todoCfg.soonDays) ? left : null; // 임박할 때만 값이 있다
  const checked = dateIn(todoField(fields, k => tkIs(k, 'checked')));
  const since = todoCfg.sinceKey ? dateIn(todoField(fields, k => k === todoCfg.sinceKey)) : '';
  return { overdue, waitDays: since && open ? -daysTo(since) : null, dueIn, checkedDays: checked && open ? -daysTo(checked) : null };
}

export function parseTodoLine(line, todoCfg, now = today()) {
  const m = String(line).match(/^- \[([^\]]+)\] (.*)$/);
  if (!m) return null;
  const cut = cutAt(m[2]);
  const title = (cut < 0 ? m[2] : m[2].slice(0, cut)).trim();
  const fields = cut < 0 ? [] : splitFields(m[2].slice(cut + 3));
  const state = m[1].trim();
  return { state, known: todoCfg.states.includes(state), title, fields, ...judgeTodo({ state, fields }, todoCfg, now) };
}

// 인벤토리 한 줄 — `- <이름> — 종류:… · PC:… · 실물:… · …`. 「종류」가 없으면 인벤토리 줄이 아니다.
export function parseInventoryLine(line) {
  const it = splitItem(line);
  if (!it) return null;
  const [title, fields] = it;
  const get = k => (fields.find(f => f[0] === IK.ko[k] || f[0].toLowerCase() === IK.en[k]) || [])[1] || '';
  const kind = get('kind');
  if (!kind) return null;
  const o = { title, fields };
  for (const k of IK_FIELDS) o[k] = get(k);
  return o;
}

export function parseArtifactLine(line) {
  const it = splitItem(line);
  if (!it) return null;
  const [title, fields] = it;
  const get = (...keys) => (fields.find(f => keys.includes(f[0])) || [])[1] || '';
  const url = get('URL', 'url');
  if (!url) return null;
  return { title, url, purpose: get(AK.ko.purpose, AK.en.purpose), project: get(AK.ko.project, AK.en.project), date: get(AK.ko.added, AK.en.added) };
}

// ---------- 저장소 위치(PC마다 다르다) ----------
// 설정의 repos에는 절대 경로나 저장소 이름을 쓴다. 이 PC에 그 경로가 없으면 이름으로 <상태 폴더>/repos.json을 본다.
// repos.json: { "<이름>": "<절대 경로>" | null } — null은 "이 PC에는 없다"(알리지 않는다). 커밋되지 않는 PC별 파일이다.
const reposFile = () => path.join(stateDir(), 'repos.json');
function readRepos() {
  if (!isFile(reposFile())) return {};
  let j;
  try { j = JSON.parse(readText(reposFile())); } catch (e) { fail(`not valid JSON: ${reposFile()} (${e.message})`); }
  if (!j || typeof j !== 'object' || Array.isArray(j)) fail(`must be a JSON object of name: path — ${reposFile()}`);
  return j;
}
const isAbs = p => path.isAbsolute(p) || path.win32.isAbsolute(p);
const homePath = p => String(p).replace(/^~(?=$|[\\/])/, () => os.homedir());
export function resolveRepos(entries, map = readRepos()) {
  const found = [], missing = [];
  for (const e of entries || []) {
    const name = path.win32.basename(e.replace(/[\\/]+$/, ''));
    if (isAbs(homePath(e)) && isDir(homePath(e))) { found.push({ name, path: path.resolve(homePath(e)) }); continue; }
    const k = Object.keys(map).find(x => lower(x) === lower(name));
    if (k !== undefined && map[k] === null) continue;
    const p = k !== undefined ? homePath(map[k]) : '';
    if (p && isAbs(p) && isDir(p)) found.push({ name, path: path.resolve(p) });
    else if (!missing.includes(name)) missing.push(name);
  }
  return { found, missing };
}
const configuredRepos = cfg => [...((cfg.inventory && cfg.inventory.repos) || []), ...((cfg.agents && cfg.agents.repos) || []), ...((cfg.skills && cfg.skills.repos) || [])];
const missingLine = cfg => { const m = resolveRepos(configuredRepos(cfg)).missing; return m.length ? `REPOS not found on this PC: ${m.join(', ')} (repos --set <name>=<path>, or --absent <name>)` : ''; };

export function reposCmd({ root, config, set, absent, unset }) {
  const cfg = loadConfig(root, config);
  const map = readRepos();
  const drop = name => { for (const k of Object.keys(map)) if (lower(k) === lower(name)) delete map[k]; };
  if (set) {
    const m = String(set).match(/^([^=]+)=(.+)$/);
    if (!m) fail('--set must look like name=path');
    const p = homePath(m[2].trim());
    if (!isAbs(p) || !isDir(p)) fail(`--set needs an existing absolute folder: ${m[2]}`);
    drop(m[1].trim()); map[m[1].trim()] = slash(p);
  }
  if (absent) { drop(absent); map[absent] = null; }
  if (unset) drop(unset);
  if (set || absent || unset) { fs.mkdirSync(stateDir(), { recursive: true }); fs.writeFileSync(reposFile(), JSON.stringify(map, null, 2) + '\n'); }
  const { found, missing } = resolveRepos(configuredRepos(cfg), map);
  return { text: JSON.stringify({ file: reposFile(), repos: map, configured: [...new Map(found.map(f => [normCase(f.path), { name: f.name, path: slash(f.path) }])).values()], missing }, null, 2) };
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
  for (const { name, path: abs } of [{ name: path.basename(path.resolve(root)), path: path.resolve(root) }, ...resolveRepos(cfg.agents.repos).found]) {
    if (seen.has(normCase(abs))) continue;
    seen.add(normCase(abs));
    teams.push({ name, key: name.toLowerCase(), global: false, agents: read(path.join(abs, '.claude', 'agents')) });
  }
  teams.push({ name: '', key: '', global: true, agents: read(path.join(home, '.claude', 'agents')) });
  return teams;
}

// ---------- 스킬 — 지식 베이스 저장소와 설정에 적힌 모든 저장소, 그리고 이 PC의 것 ----------
let testHome = null; // selftest가 이 PC의 실제 스킬을 읽지 않게 한다
export function gatherSkills(root, cfg, home = testHome || os.homedir()) {
  if (!cfg.skills) return null;
  return readSkills({ home, repos: [{ name: path.basename(path.resolve(root)), path: path.resolve(root) }, ...resolveRepos(configuredRepos(cfg)).found], origins: cfg.skills.origins });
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
      if (!a) { if (/^- /.test(line)) res.warnings.push({ path: rel(artFile), why: 'badArt', detail: line.slice(2, 62) }); continue; }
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

// 할일 한 줄을 맞춘다 — 같은 제목(프로젝트를 주면 프로젝트까지)의 줄이 있으면 고치고, 없으면 더한다.
// 확인 조각은 한 줄에 하나만 남긴다(옛 표기 「YYYY-MM-DD 확인:…」도 이때 걷어 낸다).
export function setTodo({ root, cfg, target, title, project, state, note, checked, due, existing }) {
  if (!cfg.todo) fail('config "todo.file" is not set');
  if (!title || !String(title).trim()) fail('--title is required');
  if (state != null && !cfg.todo.states.includes(state)) fail(`--state must be one of: ${cfg.todo.states.join(', ')}`);
  if (due != null && !cfg.todo.dueKey) fail('config "todo.dueKey" is not set');
  if (due != null && !/^\d{4}-\d{2}-\d{2}$/.test(due)) fail('--due needs a YYYY-MM-DD date');
  const { tgt, dir } = targetDir(root, cfg, target);
  const file = path.join(dir, cfg.todo.file);
  const K = TK[cfg.lang];
  const day = today();
  const ttl = cleanField(title);
  const prj = project ? cleanField(project) : '';
  const legacy = p => /^\d{4}-\d{2}-\d{2} (확인|checked):/.test(p);
  const keyOf = p => { const m = p.match(/^([^\s:]{1,12}):(?!\/\/)/); return m ? m[1] : null; };
  // 조각 배열에서 필드 하나를 지운다(값에 이어진 조각까지 — 옛 확인 조각은 남긴다). 지운 자리를 돌려준다.
  const drop = (ps, is) => {
    let at = -1;
    for (let i = 0; i < ps.length;) {
      const k = keyOf(ps[i]);
      if (k == null || !is(k)) { i++; continue; }
      if (at < 0) at = i;
      ps.splice(i, 1);
      for (let j = i; j < ps.length && keyOf(ps[j]) == null;) { if (legacy(ps[j])) j++; else ps.splice(j, 1); }
    }
    return at;
  };
  const put = (ps, is, piece) => { const at = drop(ps, is); if (at < 0) ps.push(piece); else ps.splice(at, 0, piece); };
  const edit = (ps, st) => {
    if (due != null) put(ps, k => k === cfg.todo.dueKey, `${cfg.todo.dueKey}:${due}`);
    if (note != null) put(ps, k => tkIs(k, 'note'), `${K.note}:${cleanField(note)}`);
    if (checked != null) {
      for (let i = ps.length - 1; i >= 0; i--) if (legacy(ps[i])) ps.splice(i, 1);
      drop(ps, k => tkIs(k, 'checked'));
      ps.push(`${K.checked}:${day} ${cleanField(checked)}`.trim());
    }
    if (state != null && cfg.todo.done) {
      const isDone = k => tkIs(k, 'doneOn');
      if (st !== cfg.todo.done) drop(ps, isDone);
      else if (!ps.some(p => isDone(keyOf(p)))) ps.push(`${K.doneOn}:${day}`);
    }
    return ps;
  };
  const raw = isFile(file) ? fs.readFileSync(file, 'utf8') : null;
  const lines = raw == null ? [] : raw.split(/\r?\n/);
  const hits = [];
  lines.forEach((l, i) => {
    if (/-->\s*$/.test(l)) return;
    const td = parseTodoLine(l, cfg.todo, day);
    if (!td || cleanField(td.title) !== ttl) return; // 줄의 제목에 「 — 」가 그대로 들어 있어도 같은 제목으로 본다
    const p = (td.fields.find(f => tkIs(f[0], 'project')) || [])[1] || '';
    if (!prj || p === prj) hits.push(i);
  });
  if (hits.length > 1) fail(`${hits.length} lines have this title — add --project, or edit by hand: ${ttl}`);
  if (!hits.length) {
    if (existing) fail(`no line has this title${prj ? ' and project' : ''}: ${ttl}`);
    const st = state || cfg.todo.states[0];
    const ps = edit([...(prj ? [`${K.project}:${prj}`] : []), `${K.added}:${day}`], st);
    const head = `---\ntype: ${K.type}\nupdated: ${day}\n---\n\n# ${K.heading} (${tgt || cfg.title})\n\n`;
    return { ...appendLine(file, `- [${st}] ${ttl} — ${ps.join(' · ')}`, head, () => false), status: 'ADDED' };
  }
  const old = lines[hits[0]];
  const m = old.match(/^- \[([^\]]+)\] (.*)$/);
  const cut = cutAt(m[2]);
  const st = state || m[1];
  const ps = edit(cut < 0 ? [] : m[2].slice(cut + 3).split(' · '), st);
  const next = `- [${st}] ${cut < 0 ? m[2] : m[2].slice(0, cut)}${ps.length ? ' — ' + ps.join(' · ') : ''}`;
  if (next === old) return { status: 'SAME', file };
  let n = -1;
  const body = raw.replace(/[^\r\n]*(\r?\n|$)/g, (all, eol) => (++n === hits[0] ? next + eol : all));
  fs.writeFileSync(file, body.replace(/^(---\r?\n[\s\S]*?^updated:[ \t]*)\S*/m, `$1${day}`));
  return { status: 'UPDATED', file };
}

// ---------- HTML ----------
const ICON = {
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  todo: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>',
  inv: '<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>',
  sk: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  ag: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18 14.8c1.8.7 3 2.4 3.5 5.2"/>',
  art: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  tip: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  rec: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  warn: '<path d="M12 3L2 20h20z"/><path d="M12 10v4"/><path d="M12 17h.01"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6"/><path d="M12 16.5h.01"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  next: '<path d="M9 6l6 6-6 6"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 10v10"/>',
  team: '<path d="M4 21V8l8-5 8 5v13"/><path d="M9 21v-6h6v6"/>',
  sort: '<path d="M8 9l4-4 4 4"/><path d="M16 15l-4 4-4-4"/>',
};
const ico = k => (ICON[k] ? `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>` : '');
// 상세와 종합 화면이 함께 쓰는 CSS — 토큰·바탕·글자 크기 단추
const BASE_CSS = String.raw`
:root{
--slate-50:#F9FAFB;--slate-100:#F2F4F6;--slate-200:#E5E8EB;--slate-400:#B0B8C1;--slate-600:#6B7684;--slate-800:#333D4B;--slate-900:#191F28;--white:#FFFFFF;
--space-1:4px;--space-2:8px;--space-3:12px;--space-4:16px;--space-5:20px;--space-6:24px;--space-8:32px;--space-10:40px;--space-12:48px;
--radius-xs:4px;--radius-sm:8px;--radius-md:12px;--radius-lg:16px;--radius-xl:20px;--radius-full:9999px;
--elevation-1:0 1px 3px rgba(0,0,0,.04),0 2px 6px rgba(0,0,0,.02);--elevation-2:0 4px 16px rgba(0,0,0,.06);
--duration-fast:150ms;--easing-standard:cubic-bezier(.16,1,.3,1);
--fs-caption:.8125rem;--fs-body-2:.9375rem;--fs-body-1:1rem;--fs-headline:1.0625rem;--fs-title-2:1.25rem;--fs-title-1:1.5rem;--fs-display:2rem;
--touch:48px;--gutter:var(--space-8);
--sans:Pretendard,-apple-system,BlinkMacSystemFont,system-ui,Roboto,"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;
--mono:ui-monospace,Consolas,"D2Coding","Courier New",monospace;
--bg:var(--slate-100);--surface:var(--white);--raised:var(--slate-100);--ink:var(--slate-900);--ink2:#4E5968;
--line:var(--slate-200);--line2:var(--slate-400);--field:var(--slate-600);--on-fill:#FFFFFF;
--brand:#1B64DA;--brand-soft:#E8F1FD;--err:#C5221F;--err-soft:#FDECEA;--ok:#0B6E45;--ok-soft:#E3F4EA;--warn:#8F5200;--warn-soft:#FFF1DC}
@media (prefers-color-scheme:dark){:root{--bg:#0F1317;--surface:#191F28;--raised:#232B36;--ink:#FFFFFF;--ink2:#C9D0D8;
--line:#252C37;--line2:#333D4B;--field:#8B95A1;--on-fill:#191F28;
--brand:#7DB0FF;--brand-soft:#1C2C45;--err:#FF9C94;--err-soft:#3A1F1E;--ok:#62D3A2;--ok-soft:#16332A;--warn:#F2B866;--warn-soft:#3A2C14;
--elevation-1:none;--elevation-2:none}}
html{color-scheme:light dark;font-size:112.5%}
html[data-fs="m"]{font-size:100%}html[data-fs="l"]{font-size:112.5%}html[data-fs="xl"]{font-size:125%}
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;background:var(--bg);color:var(--ink);font:400 var(--fs-body-1)/1.6 var(--sans);letter-spacing:-.01em;-webkit-text-size-adjust:100%;word-break:keep-all;overflow-wrap:anywhere}
button,input{font:inherit;color:inherit;letter-spacing:inherit}
a{color:var(--brand);text-underline-offset:3px}
.ico{width:1.25em;height:1.25em;flex:none;vertical-align:-.25em}
button,.stat,.navbtn,.tab,.chip-f,#q,.row,.todo,.art{transition:background-color var(--duration-fast) var(--easing-standard),border-color var(--duration-fast) var(--easing-standard),color var(--duration-fast) var(--easing-standard),box-shadow var(--duration-fast) var(--easing-standard),transform var(--duration-fast) var(--easing-standard)}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
button:focus-visible,input:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid var(--brand);outline-offset:2px}
.fs{display:flex;align-items:center;gap:var(--space-1)}
.fs-l{font-size:var(--fs-caption);color:var(--ink2);font-weight:600;margin-right:var(--space-1);white-space:nowrap}
.sz{display:grid;place-items:center;min-width:var(--touch);min-height:var(--touch);border:2px solid var(--line);background:var(--surface);border-radius:var(--radius-md);cursor:pointer;font-weight:700;color:var(--ink2);line-height:1}
.sz[data-fs="m"]{font-size:.875rem}.sz[data-fs="l"]{font-size:1.0625rem}.sz[data-fs="xl"]{font-size:1.3125rem}
.sz:hover{border-color:var(--field);color:var(--ink)}
.sz.on{border-color:var(--brand);background:var(--brand-soft);color:var(--brand)}
`;
const CSS = BASE_CSS + String.raw`
/* 상단 바 */
.top{position:sticky;top:0;z-index:5;background:var(--surface);border-bottom:1px solid var(--line);box-shadow:var(--elevation-1)}
.top-in{max-width:1200px;margin:0 auto;padding:var(--space-3) var(--gutter);display:flex;align-items:center;gap:var(--space-5)}
h1{display:flex;align-items:center;gap:var(--space-2);font-size:var(--fs-title-2);line-height:1.45;margin:0;font-weight:800;white-space:nowrap;letter-spacing:-.02em}
.logo{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:var(--radius-md);background:var(--brand);color:var(--on-fill);font-size:var(--fs-headline);font-weight:800;text-transform:uppercase}
.tabs{display:flex;gap:var(--space-1);padding:var(--space-1);background:var(--raised);border-radius:var(--radius-full)}
.tab{border:0;background:none;min-height:40px;padding:0 var(--space-5);border-radius:var(--radius-full);cursor:pointer;color:var(--ink2);font-size:var(--fs-body-2);font-weight:600;flex:none;white-space:nowrap}
.tab:hover{color:var(--ink)}
.tab.on{background:var(--surface);color:var(--ink);font-weight:800;box-shadow:var(--elevation-2);outline:1px solid var(--line)}
.sbox{position:relative;flex:1;min-width:180px;max-width:440px;margin-left:auto}
.sbox .ico{position:absolute;left:var(--space-4);top:50%;transform:translateY(-50%);color:var(--ink2);pointer-events:none}
#q{width:100%;min-height:var(--touch);padding:var(--space-2) var(--space-4) var(--space-2) var(--space-12);border:2px solid var(--line);border-radius:var(--radius-full);background:var(--raised);font-size:var(--fs-body-1)}
#q::placeholder{color:var(--ink2);opacity:1}
#q:hover{border-color:var(--field)}
#q:focus{background:var(--surface);border-color:var(--brand);outline:none;box-shadow:0 0 0 4px var(--brand-soft)}
.ovl{display:inline-flex;align-items:center;min-height:var(--touch);padding:0 var(--space-3);border-radius:var(--radius-md);font-size:var(--fs-body-2);font-weight:700;white-space:nowrap}
.ovl:hover{background:var(--raised)}
/* 본문 틀 */
.target{max-width:1200px;margin:0 auto;padding:var(--space-8) var(--gutter);display:grid;grid-template-columns:232px minmax(0,1fr);gap:var(--space-8);align-items:start}
nav{position:sticky;top:96px;display:flex;flex-direction:column;gap:var(--space-1);background:var(--surface);border-radius:var(--radius-xl);padding:var(--space-3);box-shadow:var(--elevation-1);border:1px solid var(--line)}
.navbtn{display:flex;align-items:center;gap:var(--space-3);min-height:var(--touch);text-align:left;border:0;background:none;padding:var(--space-2) var(--space-3);white-space:nowrap;border-radius:var(--radius-md);cursor:pointer;color:var(--ink2);font-size:var(--fs-body-1);font-weight:600}
.navbtn>span:first-of-type{flex:1}
.navbtn:hover{background:var(--raised);color:var(--ink)}
.navbtn.on{background:var(--brand);color:var(--on-fill);font-weight:800}
.navbtn .n{font-variant-numeric:tabular-nums;font-size:var(--fs-caption);font-weight:700;min-width:2em;text-align:center;padding:0 var(--space-2);border-radius:var(--radius-full);background:var(--raised);color:var(--ink2)}
.navbtn.on .n{background:var(--surface);color:var(--brand)}
.navbtn.alert .n{background:var(--err);color:var(--on-fill)}
.navbtn.alert .n::before{content:"! "}
main{min-width:0}
h2{display:flex;align-items:center;gap:var(--space-3);font-size:var(--fs-title-1);line-height:1.4;letter-spacing:-.02em;margin:0 0 var(--space-6);font-weight:800}
h2 .ico{color:var(--brand)}
.hero{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:var(--space-2) var(--space-4);margin:0 0 var(--space-6)}
.hero h2{margin:0;font-size:var(--fs-display);line-height:1.35;letter-spacing:-.025em}
.hero-d{margin:0 0 var(--space-1);color:var(--ink2);font-size:var(--fs-body-1);font-weight:600;font-variant-numeric:tabular-nums}
.hero-g{color:var(--ink2);font-size:var(--fs-body-2);font-variant-numeric:tabular-nums}
h3.sec{display:flex;align-items:center;gap:var(--space-2);font-size:var(--fs-headline);line-height:1.5;margin:var(--space-8) 0 var(--space-3);color:var(--ink);font-weight:800}
h3.sec .n,.card-h .n{font-variant-numeric:tabular-nums;font-size:var(--fs-body-2);font-weight:700;color:var(--ink2);background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-full);padding:0 var(--space-2)}
h2+h3.sec,.empty+h3.sec,h3.sec:first-child{margin-top:0}
/* 요약 숫자 */
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:var(--space-3);margin:0 0 var(--space-6)}
.stat{display:grid;grid-template-columns:1fr;grid-template-areas:"ic" "l" "v";row-gap:var(--space-1);align-items:center;min-height:var(--touch);padding:var(--space-4) var(--space-5);border:2px solid transparent;border-radius:var(--radius-xl);background:var(--surface);box-shadow:var(--elevation-1);cursor:pointer;text-align:left}
.stat:hover{border-color:var(--brand);box-shadow:var(--elevation-2);transform:translateY(-2px)}
.stat .ic{grid-area:ic;display:grid;place-items:center;width:48px;height:48px;margin-bottom:var(--space-2);border-radius:var(--radius-lg);background:var(--raised);color:var(--ink2)}
.stat .ic .ico{width:28px;height:28px}
.stat .l{grid-area:l;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:var(--fs-body-2);line-height:1.4;color:var(--ink2);font-weight:600}
.stat .v{grid-area:v;font-size:var(--fs-title-1);font-weight:800;line-height:1.3;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.stat .v small{font-size:var(--fs-body-2);font-weight:600;color:var(--ink2);margin-left:2px}
.stat.t-blue .ic{background:var(--brand-soft);color:var(--brand)}
.stat.t-green .ic{background:var(--ok-soft);color:var(--ok)}
.stat.t-warn .ic{background:var(--warn-soft);color:var(--warn)}
.stat.alert{border-color:var(--err);background:var(--err-soft)}
.stat.alert .ic{background:var(--err);color:var(--on-fill)}
.stat.alert .l,.stat.alert .v,.stat.alert .v small{color:var(--err)}
.stat.alert .l::before{content:"! ";font-weight:800}
/* 카드 */
.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-5);align-items:start}
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-xl);padding:var(--space-6);min-width:0;box-shadow:var(--elevation-1)}
.card.wide{grid-column:1/-1}
.card-h{display:flex;align-items:center;justify-content:space-between;gap:var(--space-2);margin-bottom:var(--space-3)}
.card-h h3{display:flex;align-items:center;gap:var(--space-2);font-size:var(--fs-title-2);line-height:1.45;letter-spacing:-.015em;margin:0;font-weight:800}
.card-h h3 .ico{color:var(--brand)}
.card.alert{border:2px solid var(--err)}
.card.alert .card-h h3,.card.alert .card-h h3 .ico{color:var(--err)}
.go{display:inline-flex;align-items:center;gap:2px;border:0;background:var(--raised);color:var(--ink);cursor:pointer;min-height:40px;padding:0 var(--space-2) 0 var(--space-4);font-size:var(--fs-body-2);font-weight:700;white-space:nowrap;border-radius:var(--radius-full)}
.go:hover{background:var(--brand-soft);color:var(--brand)}
.card .list{gap:0}
.card .todo{grid-template-columns:minmax(0,1fr)}
.card .todo .badge{justify-self:start}
.card .todo .chips,.card .todo details.long{grid-column:1}
.card .list>*{border-top:1px solid var(--line)}
.card .list>*:first-child{border-top:0}
.card .art .meta{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.card .tags{flex-basis:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cnt{color:var(--ink2);font-size:var(--fs-body-2);font-weight:600;margin:0 0 var(--space-3);font-variant-numeric:tabular-nums}
details.more>summary{cursor:pointer;color:var(--brand);font-size:var(--fs-body-2);font-weight:700;min-height:var(--touch);display:flex;align-items:center;width:max-content}
.list{display:flex;flex-direction:column;gap:var(--space-2)}
.panel{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-xl);padding:var(--space-2) var(--space-5);box-shadow:var(--elevation-1)}
.panel>.list{gap:0}
.panel>.list>*{border-bottom:1px solid var(--line)}
.panel>.list>*:last-child{border-bottom:0}
.empty{color:var(--ink2);margin:var(--space-2) 0 var(--space-4);font-size:var(--fs-body-2)}
.card .empty,.panel .empty{text-align:center;padding:var(--space-6) 0;margin:0}
/* 행 */
.row{min-width:0}
.rowbtn{position:relative;display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--space-1) var(--space-3);width:100%;min-height:var(--touch);text-align:left;border:0;background:none;padding:var(--space-4) var(--space-10) var(--space-4) 0;cursor:pointer;border-radius:var(--radius-md)}
.rowbtn::after{content:"";position:absolute;right:var(--space-3);top:calc(var(--space-4) + .45em);width:10px;height:10px;border-right:2.5px solid var(--ink2);border-bottom:2.5px solid var(--ink2);transform:rotate(45deg)}
.rowbtn[aria-expanded="true"]::after{transform:rotate(-135deg);top:calc(var(--space-4) + .7em);border-color:var(--brand)}
.rowbtn:hover .ttl,.rowbtn[aria-expanded="true"] .ttl{color:var(--brand)}
.ttl{font-size:var(--fs-headline);font-weight:700;overflow-wrap:anywhere;line-height:1.5}
.meta,.tags{color:var(--ink2);font-size:var(--fs-body-2);line-height:1.5}
.tags{color:var(--brand)}
.body{margin:0 0 var(--space-4);padding:var(--space-4) var(--space-5);background:var(--raised);border-radius:var(--radius-lg)}
.path{font:var(--fs-caption)/1.4 var(--mono);letter-spacing:0;color:var(--ink2);margin:0 0 var(--space-2);overflow-wrap:anywhere}
.todo{padding:var(--space-4) 0;display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--space-2) var(--space-3);align-items:center}
.badge{display:inline-flex;align-items:center;gap:var(--space-1);font-size:var(--fs-caption);line-height:1.4;font-weight:800;padding:var(--space-1) var(--space-3);border-radius:var(--radius-full);border:2px solid var(--line2);color:var(--ink2);background:var(--surface);white-space:nowrap;letter-spacing:0}
.badge::before{content:"○"}
.badge.s1{color:var(--on-fill);border-color:var(--brand);background:var(--brand)}
.badge.s1::before{content:"▶"}
.badge.s2{color:var(--warn);border-color:var(--warn);background:var(--warn-soft)}
.badge.s2::before{content:"Ⅱ"}
.badge.done{color:var(--ok);border-color:var(--ok);background:var(--ok-soft)}
.badge.done::before{content:"✓"}
.badge.over{color:var(--on-fill);border-color:var(--err);background:var(--err)}
.badge.over::before{content:"!"}
.chips{grid-column:2;display:flex;flex-wrap:wrap;gap:var(--space-2);font-size:var(--fs-body-2);color:var(--ink2)}
.chip{background:var(--raised);border-radius:var(--radius-sm);padding:2px var(--space-2);overflow-wrap:anywhere}
.chip b{font-weight:700;color:var(--ink);margin-right:var(--space-1)}
.chip.over{background:var(--err-soft)}
.chip.over b,.chip.over{color:var(--err)}
.chip.soon{background:var(--warn-soft)}
.chip.soon b,.chip.soon{color:var(--warn)}
details.long{grid-column:2;font-size:var(--fs-body-2);color:var(--ink2)}
details.long summary{cursor:pointer;overflow-wrap:anywhere;padding:var(--space-2) 0}
details.long div{padding:var(--space-2) 0 0;overflow-wrap:anywhere;color:var(--ink)}
details.fold{margin-top:var(--space-8)}
details.fold>summary{cursor:pointer;font-size:var(--fs-headline);font-weight:800;color:var(--ink);padding:var(--space-3) var(--space-4);min-height:var(--touch);background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-lg);margin-bottom:var(--space-3)}
.art{padding:var(--space-4) 0;display:flex;flex-wrap:wrap;gap:var(--space-1) var(--space-3);align-items:baseline}
.art a{font-size:var(--fs-headline);font-weight:700;overflow-wrap:anywhere}
.art a::after{content:" ↗";font-weight:700}
.filters{display:flex;flex-wrap:wrap;gap:var(--space-2);margin:0 0 var(--space-3)}
.chip-f{min-height:40px;border:2px solid var(--field);background:var(--surface);border-radius:var(--radius-full);padding:0 var(--space-4);cursor:pointer;font-size:var(--fs-body-2);font-weight:600;color:var(--ink)}
.chip-f .n{color:var(--ink2);font-variant-numeric:tabular-nums}
.chip-f:hover{background:var(--raised)}
.chip-f.on{background:var(--brand);border-color:var(--brand);color:var(--on-fill);font-weight:800}
.chip-f.on .n{color:inherit}
.chip-f.on::before{content:"✓ "}
@media (pointer:coarse){.chip-f{min-height:var(--touch)}}
.warnrow{padding:var(--space-3) 0;font-size:var(--fs-body-2)}
.warnrow code{font:var(--fs-caption)/1.4 var(--mono);letter-spacing:0;overflow-wrap:anywhere}
.foot{max-width:1200px;margin:0 auto;padding:0 var(--gutter) var(--space-10);color:var(--ink2);font-size:var(--fs-body-2);line-height:1.5}
.foot span{font-variant-numeric:tabular-nums}
.md{overflow-wrap:anywhere;font-size:var(--fs-body-1)}
.md h3,.md h4,.md h5,.md h6{margin:var(--space-5) 0 var(--space-2);line-height:1.5;font-weight:700}
.md h3{font-size:var(--fs-title-2)}.md h4{font-size:var(--fs-headline)}.md h5,.md h6{font-size:var(--fs-body-1)}
.md p{margin:var(--space-2) 0}.md ul,.md ol{margin:var(--space-2) 0;padding-left:var(--space-6)}
.md li{margin:var(--space-1) 0}
.md code{font:var(--fs-body-2) var(--mono);letter-spacing:0;background:var(--surface);padding:1px var(--space-1);border-radius:var(--radius-xs)}
.md pre{background:var(--surface);padding:var(--space-3);border-radius:var(--radius-sm);overflow:auto}
.md pre code{background:none;padding:0}
.md blockquote{margin:var(--space-2) 0;padding:var(--space-1) var(--space-3);border-left:4px solid var(--brand);color:var(--ink2)}
.md .tbl{overflow:auto}
.md table{border-collapse:collapse;font-size:var(--fs-body-2);background:var(--surface)}
.md th,.md td{border:1px solid var(--line2);padding:var(--space-2) var(--space-3);text-align:left;vertical-align:top}
.md th{background:var(--raised);font-weight:700}
.md hr{border:0;border-top:1px solid var(--line2);margin:var(--space-4) 0}
@media (min-width:1440px){.top-in,.target,.foot{max-width:1400px}}
@media (max-width:1180px){.fs-l{display:none}}
@media (max-width:1023px){:root{--gutter:var(--space-6)}.cards{grid-template-columns:minmax(0,1fr)}.target{grid-template-columns:200px minmax(0,1fr);gap:var(--space-6)}
.top-in{flex-wrap:wrap}.sbox{order:3;flex-basis:100%;max-width:none;margin-left:0}.fs{margin-left:auto}}
@media (max-width:767px){
:root{--gutter:var(--space-4)}
.top-in{gap:var(--space-2) var(--space-3);padding:var(--space-2) var(--gutter)}
h1 .ttxt{display:none}
.tabs{min-width:0;overflow-x:auto;scrollbar-width:none}
.tab{padding:0 var(--space-4)}
.target{grid-template-columns:minmax(0,1fr);gap:var(--space-4);padding:var(--space-4) var(--gutter)}
.hero h2{font-size:var(--fs-title-1)}
h2{font-size:var(--fs-title-2);margin-bottom:var(--space-4)}
nav{position:static;flex-direction:row;gap:var(--space-2);overflow-x:auto;scrollbar-width:none;margin:0 calc(var(--gutter) * -1);padding:var(--space-1) var(--gutter);background:none;border:0;box-shadow:none;border-radius:0}
.navbtn{flex:none;gap:var(--space-2);border:1px solid var(--line);background:var(--surface);border-radius:var(--radius-full);padding:var(--space-2) var(--space-4)}
.stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-3)}
.stat{padding:var(--space-4)}
.stat .ic{width:44px;height:44px}
.card,.panel{padding-left:var(--space-4);padding-right:var(--space-4)}
.card{padding-top:var(--space-5);padding-bottom:var(--space-5)}
.body{padding:var(--space-3) var(--space-4)}
}
@media print{.top{position:static}nav,.sbox,.fs{display:none}.target{display:block}.card,.stat,.panel,.top{box-shadow:none}}
/* 직원 */
:root{--purple:#5B2EC2;--purple-soft:#F0EBFF;--m-other:#6B7684}
@media (prefers-color-scheme:dark){:root{--purple:#B9A3FF;--purple-soft:#2A2145;--m-other:#8B95A1}}
.stat.t-purple .ic{background:var(--purple-soft);color:var(--purple)}
.m-opus{--mc:var(--purple);--ms:var(--purple-soft)}.m-sonnet{--mc:var(--brand);--ms:var(--brand-soft)}.m-haiku{--mc:var(--ok);--ms:var(--ok-soft)}
.m-fable{--mc:var(--warn);--ms:var(--warn-soft)}.m-other{--mc:var(--m-other);--ms:var(--raised)}
.m-dandi{--mc:var(--purple);--ms:var(--purple-soft)}.m-own{--mc:var(--brand);--ms:var(--brand-soft)}.m-installed{--mc:var(--ok);--ms:var(--ok-soft)}
@media (min-width:768px){.ag-sum.sk-sum{grid-template-columns:auto minmax(0,1fr)}}
.sk-t td.k{white-space:nowrap}.sk-t td:first-child{white-space:normal;min-width:170px}.sk-t td.d{min-width:320px}.sk-t td.d span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.sk-c{font-size:var(--fs-body-2);color:var(--ink2);overflow-wrap:anywhere}
.ag-sum{display:grid;grid-template-columns:auto auto minmax(0,1fr);gap:var(--space-4);margin:0 0 var(--space-5)}
.ag-k,.ag-mix{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-xl);padding:var(--space-5);box-shadow:var(--elevation-1)}
.ag-k{display:grid;grid-template-columns:auto auto;grid-template-areas:"ic l" "ic v";column-gap:var(--space-3);align-items:center;min-width:150px}
.ag-k .ic{grid-area:ic;display:grid;place-items:center;width:48px;height:48px;border-radius:var(--radius-lg);background:var(--purple-soft);color:var(--purple)}
.ag-k .ic .ico{width:28px;height:28px}
.ag-k .l,.ag-mix .l{grid-area:l;font-size:var(--fs-body-2);color:var(--ink2);font-weight:600}
.ag-k .v{grid-area:v;font-size:var(--fs-title-1);font-weight:800;line-height:1.3;font-variant-numeric:tabular-nums}
.ag-k .v small{font-size:var(--fs-body-2);font-weight:600;color:var(--ink2);margin-left:2px}
.mixbar{display:flex;gap:3px;height:16px;margin:var(--space-2) 0 var(--space-3);border-radius:var(--radius-full);overflow:hidden}
.mixbar span{background:var(--mc)}
.legend{display:flex;flex-wrap:wrap;gap:var(--space-1) var(--space-5);list-style:none;margin:0;padding:0;font-size:var(--fs-body-2);color:var(--ink2)}
.legend li{display:flex;align-items:center;gap:var(--space-2)}
.legend i{width:14px;height:14px;border-radius:var(--radius-xs);background:var(--mc)}
.legend b{color:var(--ink);font-variant-numeric:tabular-nums}
.ag-tools{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--space-3);margin:0 0 var(--space-6)}
.ag-tools .filters{margin:0}
.agf{min-height:var(--touch);border:2px solid var(--field);background:var(--surface);border-radius:var(--radius-full);padding:0 var(--space-4);cursor:pointer;font-size:var(--fs-body-2);font-weight:600;color:var(--ink)}
.agf .n{color:var(--ink2);font-variant-numeric:tabular-nums}
.agf:hover{background:var(--raised)}
.agf.on{background:var(--brand);border-color:var(--brand);color:var(--on-fill);font-weight:800}
.agf.on .n{color:inherit}
.agf.on::before{content:"✓ "}
.seg{display:flex;gap:var(--space-1);padding:var(--space-1);background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-full)}
.agv{display:inline-flex;align-items:center;gap:var(--space-2);min-height:44px;padding:0 var(--space-4);border:0;background:none;border-radius:var(--radius-full);cursor:pointer;font-size:var(--fs-body-2);font-weight:600;color:var(--ink2)}
.agv:hover{color:var(--ink);background:var(--raised)}
.agv.on{background:var(--ink);color:var(--surface);font-weight:800}
.ag-team{margin:0 0 var(--space-8)}
.ag-team h3.sec .ico{color:var(--brand)}
.agc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:var(--space-4)}
.agc{display:flex;flex-direction:column;gap:var(--space-3);background:var(--surface);border:1px solid var(--line);border-top:6px solid var(--mc);border-radius:var(--radius-xl);padding:var(--space-5);box-shadow:var(--elevation-1);min-width:0}
.agc:hover{box-shadow:var(--elevation-2)}
.agc-h{display:flex;align-items:center;gap:var(--space-3);min-width:0}
.av{display:grid;place-items:center;flex:none;width:52px;height:52px;border-radius:var(--radius-full);background:var(--ms);color:var(--mc);border:2px solid var(--mc);font-weight:800;font-size:var(--fs-headline);letter-spacing:0}
.av.sm{width:36px;height:36px;font-size:var(--fs-caption)}
.agc-id{min-width:0}
.agc-id h4{margin:0;font-size:var(--fs-title-2);line-height:1.35;font-weight:800;overflow-wrap:anywhere}
.agc-t{font-size:var(--fs-body-2);color:var(--ink2)}
.agc-m{display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-2) var(--space-4)}
.mdl{display:inline-flex;align-items:center;font-size:var(--fs-body-2);font-weight:800;padding:2px var(--space-3);border-radius:var(--radius-full);background:var(--ms);color:var(--mc);border:2px solid var(--mc);white-space:nowrap;letter-spacing:0}
.eff{display:inline-flex;align-items:center;gap:var(--space-2);font-size:var(--fs-body-2);font-weight:700;color:var(--ink);white-space:nowrap}
.bars{display:inline-flex;gap:3px;align-items:flex-end}
.bars i{width:7px;border-radius:2px;background:var(--line);border:1px solid var(--line2)}
.bars i:nth-child(1){height:8px}.bars i:nth-child(2){height:11px}.bars i:nth-child(3){height:14px}.bars i:nth-child(4){height:17px}.bars i:nth-child(5){height:20px}
.bars i.f{background:var(--ink);border-color:var(--ink)}
.agc-d{margin:0;font-size:var(--fs-body-1);line-height:1.6;color:var(--ink);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
.agc.open .agc-d{display:block}
.agc-more{align-self:flex-start;min-height:40px;padding:0 var(--space-3);margin:calc(var(--space-2) * -1) 0 0 calc(var(--space-3) * -1);border:0;background:none;color:var(--brand);font-size:var(--fs-body-2);font-weight:700;cursor:pointer;border-radius:var(--radius-sm)}
.agc-more:hover{background:var(--brand-soft)}
details.ag-auto{margin-top:var(--space-4)}
details.ag-auto>summary{cursor:pointer;font-weight:700;color:var(--ink);min-height:var(--touch);display:flex;align-items:center;gap:var(--space-2)}
details.ag-auto>summary .n{font-size:var(--fs-caption);background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-full);padding:0 var(--space-2)}
.tblbox{overflow-x:auto;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-xl);box-shadow:var(--elevation-1)}
.agt{width:100%;border-collapse:collapse;font-size:var(--fs-body-1)}
.agt th{position:sticky;top:0;background:var(--raised);text-align:left;font-size:var(--fs-body-2);font-weight:800;color:var(--ink);padding:0 var(--space-4);height:var(--touch);white-space:nowrap;border-bottom:2px solid var(--line2)}
.agt td{padding:var(--space-4);border-bottom:1px solid var(--line);vertical-align:top}
.agt tbody tr:nth-child(even){background:var(--slate-50)}
.agt tbody tr:hover{background:var(--brand-soft)}
.agt tbody tr:last-child td{border-bottom:0}
.agt td.t{white-space:nowrap;color:var(--ink2)}
.agt td.d{min-width:240px;color:var(--ink);line-height:1.6}
.agt .agn{display:flex;align-items:center;gap:var(--space-3);white-space:nowrap}
.sort{display:inline-flex;align-items:center;gap:var(--space-1);min-height:var(--touch);border:0;background:none;padding:0;cursor:pointer;font-weight:800;color:inherit}
.sort .ico{color:var(--ink2);width:1em;height:1em}
th[aria-sort="ascending"] .sort,th[aria-sort="descending"] .sort{color:var(--brand)}
th[aria-sort="ascending"] .sort .ico,th[aria-sort="descending"] .sort .ico{display:none}
th[aria-sort="ascending"] .sort::after{content:"▲";font-size:.75em}
th[aria-sort="descending"] .sort::after{content:"▼";font-size:.75em}
.hint{color:var(--ink2);font-size:var(--fs-body-2);margin:var(--space-6) 0 0}
@media (prefers-color-scheme:dark){.agt tbody tr:nth-child(even){background:#1E252F}}
@media (max-width:1023px){.ag-sum{grid-template-columns:1fr 1fr}.ag-mix{grid-column:1/-1}}
@media (max-width:767px){.agc-grid{grid-template-columns:minmax(0,1fr)}.ag-tools{flex-direction:column;align-items:stretch}.seg{align-self:flex-start}.ag-k{min-width:0}}
@media print{.ag-tools{display:none}.ag-table,.ag-cards{display:block!important}}
`;

const JS = String.raw`
try{document.documentElement.dataset.fs=localStorage.getItem('kbd-fs')||'l'}catch(e){document.documentElement.dataset.fs='l'}
document.addEventListener('DOMContentLoaded',()=>{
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
const szs=$$('.sz');
function setSz(k){if(!['m','l','xl'].includes(k))k='l';document.documentElement.dataset.fs=k;szs.forEach(x=>{const on=x.dataset.fs===k;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on?'true':'false');});try{localStorage.setItem('kbd-fs',k)}catch(e){}}
setSz(document.documentElement.dataset.fs);
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.classList.contains('sz'))setSz(b.dataset.fs);
  else if(b.classList.contains('tab'))target(b.dataset.t);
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
function agView(k){
  $$('.agv',cur).forEach(x=>{const on=x.dataset.agv===k;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on?'true':'false');});
  $$('.ag-cards',cur).forEach(x=>{x.hidden=k!=='cards';});$$('.ag-table',cur).forEach(x=>{x.hidden=k!=='table';});
  try{localStorage.setItem('kbd-agv',k)}catch(e){}
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.classList.contains('agv'))agView(b.dataset.agv);
  else if(b.classList.contains('agf')){
    const v=b.closest('.view'),m=b.dataset.m;
    $$('.agf',v).forEach(x=>{x.classList.toggle('on',x===b);});
    $$('[data-m]:not(.agf)',v).forEach(x=>{if(x.matches('.agc,tr'))x.hidden=m!=='all'&&x.dataset.m!==m;});
    $$('.ag-team',v).forEach(sec=>{const cs=$$('.agc',sec);sec.hidden=cs.length>0&&cs.every(c=>c.hidden);});
  }
  else if(b.classList.contains('agc-more')){
    const c=b.closest('.agc'),open=!c.classList.contains('open');
    c.classList.toggle('open',open);b.setAttribute('aria-expanded',open?'true':'false');b.textContent=open?b.dataset.less:b.dataset.more;
  }
  else if(b.classList.contains('sort')){
    const th=b.closest('th'),tbl=b.closest('table'),k=+b.dataset.k,asc=th.getAttribute('aria-sort')!=='ascending';
    $$('th',tbl).forEach(x=>{if(x.hasAttribute('aria-sort'))x.setAttribute('aria-sort','none');});
    th.setAttribute('aria-sort',asc?'ascending':'descending');
    const tb=tbl.tBodies[0],rows=[...tb.rows];
    const val=r=>{const v=r.cells[k].dataset.o;return v!==''&&!isNaN(v)?+v:String(v).toLowerCase();};
    rows.sort((x,y)=>{const a=val(x),c=val(y);return (a<c?-1:a>c?1:0)*(asc?1:-1);});
    rows.forEach(r=>tb.appendChild(r));
  }
});
let agv0='cards';try{agv0=localStorage.getItem('kbd-agv')||'cards'}catch(e){}
target(secs[0].dataset.t);
secs.forEach(sc=>{cur=sc;agView(agv0==='table'?'table':'cards');});cur=secs.find(sc=>!sc.hidden)||secs[0];
});
`;

export function buildHtml(targets, cfg, generatedAt, pc = null, teams = null, opts = {}) {
  const t = T[cfg.lang];
  const templates = [];
  const byDate = (a, b) => (a.updated < b.updated ? 1 : a.updated > b.updated ? -1 : a.title.localeCompare(b.title));
  const row = (r, label) => {
    const meta = [label || r.type, r.project, r.updated].filter(Boolean).join(' · ');
    return `<div class="row" data-s data-id="${r.id}" data-tags="${esc('|' + r.tags.join('|') + '|')}" data-proj="${esc(r.project)}">`
      + `<button type="button" class="rowbtn" aria-expanded="false"><span class="ttl">${esc(r.title)}</span><span class="meta">${esc(meta)}</span>`
      + (r.tags.length ? `<span class="tags">${r.tags.map(x => '#' + esc(x)).join(' ')}</span>` : '') + `</button><div class="body" hidden></div></div>`;
  };
  const tpl = r => templates.push(r.html == null
    ? `<template id="t-${r.id}"><p class="path"><a href="../${esc(encodeURI(r.path))}">${esc(r.path)}</a></p><p class="empty">${esc(t.noBody)}</p></template>`
    : `<template id="t-${r.id}"><p class="path">${esc(r.path)}</p><div class="md">${r.html}${r.truncated ? `<p><em>${esc(t.truncated)}</em></p>` : ''}</div></template>`);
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
      else if (td.dueIn != null && k === cfg.todo.dueKey) chips.push(`<span class="chip soon"><b>${esc(k)}</b>${esc(v)} (${esc(t.fSoon.replace('{n}', td.dueIn))})</span>`);
      else if (td.checkedDays != null && td.checkedDays >= 0 && tkIs(k, 'checked')) {
        const old = td.checkedDays >= (cfg.todo.checkDays == null ? 30 : cfg.todo.checkDays);
        chips.push(`<span class="chip${old ? ' soon' : ''}"><b>${esc(k)}</b>${esc(v)}${td.checkedDays ? ` (${esc(t.ago.replace('{n}', td.checkedDays))})` : ''}</span>`);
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
  const card = (title, n, items, go, cls = '', icon = go) => `<section class="card ${cls}"><div class="card-h"><h3>${ico(cls.includes('alert') ? 'alert' : icon)}${esc(title)}<span class="n">${n}</span></h3>`
    + (go ? `<button type="button" class="go" data-v="${go}">${esc(t.more)}${ico('next')}</button>` : '') + `</div>`
    + (items.length ? `<div class="list">${items.join('')}</div>` : `<p class="empty">${esc(t.none)}</p>`) + `</section>`;

  // 인벤토리 — 판정(flags)은 applyAssessment가 붙인다. 여기서는 그리기만 한다.
  const flagText = f => {
    const map = { failed: t.fFailed, stale: t.fStale, missing: t.fMissing, disabled: t.fDisabled, noExe: t.fNoExe, noScript: t.fNoScript,
      versioned: t.fVersioned, overdue: t.fOverdue, soon: t.fSoon, waiting: t.fWaiting, shared: t.fShared, sameName: t.fSameName };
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
  const skWhere = s => (s.where === 'project' ? `${t.skW_project}: ${s.repo}` : t['skW_' + s.where] || s.where);
  const skillHtml = s => `<div class="todo" data-s><span class="badge">${esc(t['skO_' + s.origin] || s.origin)}</span><span class="ttl">${esc(s.call)}</span>`
    + chipsOf([kv('', skWhere(s)), kv(t.skWho, t['skC_' + s.who] || s.who)]) + (s.description ? `<div class="chips"><span>${esc(s.description)}</span></div>` : '') + `</div>`;
  // 공유 모드의 탭은 PC마다 자기 실물 블록(tg.pc)·직원(tg.teams)을 갖는다. 키가 없으면(로컬 모드) 인수를 쓴다.
  // 공유하지 않기로 한 구획은 null로 온다 — 그 줄은 그리지 않는다.
  const invSharedOf = pc => {
    if (!cfg.inventory || !pc) return { unrec: [], unrecAlert: 0, html: '' };
    const un = pc.unrecorded || {};
    const tasks = un.tasks || [], hooks = un.hooks || [];
    const unrec = [...tasks.map(unrecTaskHtml), ...hooks.map(unrecHookHtml)];
    const unrecAlert = tasks.filter(u => levelOf(u.flags) === 'alert').length;
    const s = pc.snapshot || {};
    let hidden = un.tasks == null;
    const line = (label, list) => {
      if (list == null) { hidden = true; return ''; }
      return `<h3 class="sec">${esc(label)} <span class="n">${list.length}</span></h3>${list.length ? chipsOf(list.map(x => kv('', x))) : `<p class="empty">${esc(t.none)}</p>`}`;
    };
    const both = (a, b) => (a == null && b == null ? null : [...(a || []), ...(b || [])]);
    let html = '';
    if (!pc.probeOk && pc.probeWhy !== 'off') html += `<p class="empty">${esc(t.invNoProbe)} (${esc(pc.probeWhy)})</p>`;
    if (un.tasks != null) html += `<h3 class="sec">${esc(t.invUnrec)} <span class="n">${unrec.length}</span></h3>`
      + (unrec.length ? `<p class="empty">${esc(t.invUnrecHint)}</p>` : '') + panel(unrec);
    html += `<details class="fold"><summary>${esc(t.invSnap)} — ${esc(pc.host)}</summary>`
      + line(t.sEnv, s.env) + line(t.sStartup, both(s.run, s.startup)) + line(t.sMcp, s.mcp)
      + line(t.sPlugins, s.plugins == null ? null : [...s.plugins, ...(s.marketplaces || []).map(m => 'marketplace:' + m), ...(s.channel ? ['autoUpdatesChannel:' + s.channel] : [])])
      + line(t.sPluginHooks, s.pluginHooks == null ? null : s.pluginHooks.map(h => h.id))
      + line(t.sWorktrees, s.worktrees == null ? null : s.worktrees.map(w => `${w.path} [${w.branch || '?'}] ${w.last}`));
    html += (hidden ? `<p class="empty">${esc(t.hiddenSecs)}</p>` : '') + `</details>`;
    return { unrec, unrecAlert, html };
  };

  const day = String(generatedAt).slice(0, 10);
  const wd = /^\d{4}-\d{2}-\d{2}$/.test(day) ? t.weekdays[new Date(day + 'T00:00:00').getDay()] : '';
  const daysBetween = (a, b) => Math.round((Date.parse(b + 'T00:00:00') - Date.parse(a + 'T00:00:00')) / 86400000);
  const heroOf = tg => {
    let g = `${esc(t.generated)} ${esc(generatedAt)}`;
    if (tg.never) g = esc(t.pcNever);
    else if (tg.generatedAt) {
      const n = daysBetween(String(tg.generatedAt).slice(0, 10), day);
      g = `${esc(t.pcUpdated)} ${esc(tg.generatedAt)}${n >= 1 ? ` · ${esc(t.ago.replace('{n}', n))}` : ''}`;
    }
    // 연결한 PC가 하나라도 있을 때만 보인다 — 쓰지 않는 기능을 "안 됨"으로 알리지 않는다
    if (typeof tg.link === 'boolean' && targets.some(x => x.link === true)) g += ` · ${esc(tg.link ? t.linkOn : t.linkOff)}`;
    return `<div class="hero"><div><p class="hero-d">${esc(day)}${wd ? ` (${esc(wd)})` : ''}</p><h2>${esc(t.homeTitle)}</h2></div><span class="hero-g">${g}</span></div>`;
  };
  const sections = targets.map(tg => {
    const teamsT = 'teams' in tg ? tg.teams : teams;
    const skillsT = 'skills' in tg ? tg.skills : opts.skills;
    const invShared = invSharedOf('pc' in tg ? tg.pc : pc);
    const hero = heroOf(tg);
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
    const soon = live.filter(x => x.dueIn != null).sort((a, b) => a.dueIn - b.dueIn);
    const views = [];
    const invItems = cfg.inventory ? tg.inventory : [];
    const rank = it => { const lv = levelOf(it.flags || []); return lv === 'alert' ? 0 : lv === 'warn' ? 1 : 2; };
    const care = invItems.filter(it => rank(it) < 2).sort((a, b) => rank(a) - rank(b));
    const careAlert = care.some(it => rank(it) === 0) || invShared.unrecAlert > 0;

    // 홈
    // 홈: 위에 숫자 요약, 아래 카드. 0건 카드는 요약 숫자로 갈음하고 자리를 차지하지 않는다.
    const home = [];
    const stats = [];
    const stat = (label, n, v, alert, icon, tone = '') => `<button type="button" class="stat${alert ? ' alert' : tone ? ' t-' + tone : ''}" data-v="${v}"><span class="ic">${ico(icon)}</span><span class="l">${esc(label)}</span><span class="v">${n}${t.unit ? `<small>${esc(t.unit)}</small>` : ''}</span></button>`;
    if (cfg.todo) {
      stats.push(stat(t.overdue, over.length, 'todo', over.length > 0, 'alert'));
      stats.push(stat(t.active, active.length, 'todo', false, 'clock', 'blue'));
      stats.push(stat(t.open, live.filter(x => x.state !== cfg.todo.done).length, 'todo', false, 'list'));
      if (over.length) home.push(card(t.overdue, over.length, over.slice(0, 5).map(todoHtml), 'todo', 'alert'));
      if (soon.length) home.push(card(t.dueSoon, soon.length, soon.slice(0, 5).map(todoHtml), 'todo', '', 'clock'));
      home.push(card(t.active, active.length, active.slice(0, 5).map(todoHtml), 'todo', '', 'clock'));
    }
    if (cfg.inventory) {
      const nCare = care.length + invShared.unrec.length;
      stats.push(stat(t.invCare, nCare, 'inv', careAlert, 'bell', nCare ? 'warn' : ''));
      if (nCare) home.push(card(t.invCare, nCare, [...care.map(invHtml), ...invShared.unrec], 'inv', careAlert ? 'alert' : '', 'bell'));
    }
    stats.push(stat(t.rec, recs.filter(r => r.type !== cfg.tipType).length, 'rec', false, 'rec', 'green'));
    if (teamsT) stats.push(stat(t.ag, teamsT.reduce((n, tm) => n + tm.agents.length, 0), 'ag', false, 'ag', 'purple'));
    if (skillsT) stats.push(stat(t.sk, skillsT.length, 'sk', false, 'sk', 'blue'));
    if (cfg.artifacts) home.push(card(t.recentArt, arts.length, arts.slice(0, 5).map(artHtml), 'art'));
    if (cfg.tipType && tips.length) home.push(card(t.recentTip, tips.length, tips.slice(0, 5).map(r => row(r)), 'tip'));
    home.push(card(t.recentChange, recs.length, recs.slice(0, 10).map(r => row(r)), 'rec', 'wide'));
    views.push(['home', t.home, null, `${hero}<div class="stats">${stats.join('')}</div><div class="cards">${home.join('')}</div>`]);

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
      const kindKey = k => lower(k).replace(/\s+/g, ''); // 띄어쓰기만 다른 종류는 한 묶음 — 이름은 먼저 나온 표기
      const kinds = [...new Map([...invItems].reverse().map(it => [kindKey(it.kind), it.kind]))].map(([, k]) => k).reverse();
      for (const k of kinds) {
        const items = invItems.filter(it => kindKey(it.kind) === kindKey(k));
        h += `<h3 class="sec">${esc(k)} <span class="n">${items.length}</span></h3>${panel(items.map(invHtml))}`;
      }
      h += invShared.html;
      views.push(['inv', t.inv, invItems.length, h, careAlert]);
    }
    // 직원 — 팀(저장소)별. 그 팀에 묶인 이 대상의 인벤토리 줄(「프로젝트:<저장소 폴더명>」)을 함께 보인다.
    // 카드 보기(팀별 직원 카드)와 표 보기(정렬 가능) 두 가지. 모델 칩으로 둘 다 거른다.
    let agentRows = [];
    if (teamsT) {
      const bound = tm => (tm.global ? [] : invItems.filter(it => lower(it.project) === tm.key));
      const shown = teamsT.filter(tm => tm.agents.length || bound(tm).length);
      agentRows = shown.flatMap(tm => tm.agents.map(agentHtml));
      const teamName = tm => (tm.global ? t.agGlobal : tm.name);
      const teamShort = tm => (tm.global ? t.agGlobalShort : tm.name);
      const mk = m => { const k = lower(m); return k.includes('opus') ? 'opus' : k.includes('sonnet') ? 'sonnet' : k.includes('haiku') ? 'haiku' : k.includes('fable') ? 'fable' : 'other'; };
      const EFF = ['low', 'medium', 'high', 'xhigh', 'max'];
      const effHtml = e => {
        const i = EFF.indexOf(lower(e));
        if (i < 0) return `<span class="eff">${esc(e || '—')}</span>`;
        return `<span class="eff"><span class="bars" aria-hidden="true">${EFF.map((_, j) => `<i${j <= i ? ' class="f"' : ''}></i>`).join('')}</span>${esc(e)}</span>`;
      };
      const mdl = m => `<span class="mdl m-${mk(m)}">${esc(m || t.agInherit)}</span>`;
      const initials = n => String(n).split(/[-_\s]+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase() || '?';
      const all = shown.flatMap(tm => tm.agents.map(a => ({ a, tm })));
      const total = all.length;
      const mix = ['opus', 'sonnet', 'haiku', 'fable', 'other'].map(k => [k, all.filter(x => mk(x.a.model) === k).length]).filter(([, n]) => n);
      const mixLabel = k => (k === 'other' ? t.agInherit : k);
      const cardOf = ({ a, tm }) => `<article class="agc m-${mk(a.model)}" data-m="${mk(a.model)}"><div class="agc-h"><span class="av m-${mk(a.model)}" aria-hidden="true">${esc(initials(a.name))}</span>`
        + `<div class="agc-id"><h4>${esc(a.name)}</h4><span class="agc-t">${esc(teamShort(tm))}</span></div></div>`
        + `<div class="agc-m">${mdl(a.model)}${effHtml(a.effort)}</div>`
        + (a.description ? `<p class="agc-d">${esc(a.description)}</p>${a.description.length > 50 ? `<button type="button" class="agc-more" aria-expanded="false" data-more="${esc(t.agMore)}" data-less="${esc(t.agLess)}">${esc(t.agMore)}</button>` : ''}` : '')
        + `</article>`;
      const summary = `<div class="ag-sum"><div class="ag-k"><span class="ic">${ico('ag')}</span><span class="l">${esc(t.ag)}</span><span class="v">${total}${t.unitP ? `<small>${esc(t.unitP)}</small>` : ''}</span></div>`
        + `<div class="ag-k"><span class="ic">${ico('team')}</span><span class="l">${esc(t.agTeams)}</span><span class="v">${shown.filter(tm => tm.agents.length).length}</span></div>`
        + `<div class="ag-mix"><span class="l">${esc(t.agMix)}</span><div class="mixbar" aria-hidden="true">${mix.map(([k, n]) => `<span class="m-${k}" style="flex:${n}"></span>`).join('')}</div>`
        + `<ul class="legend">${mix.map(([k, n]) => `<li><i class="m-${k}"></i>${esc(mixLabel(k))} <b>${n}</b></li>`).join('')}</ul></div></div>`;
      const tools = `<div class="ag-tools"><div class="filters" role="group" aria-label="${esc(t.agModel)}"><button type="button" class="agf on" data-m="all">${esc(t.all)} <span class="n">${total}</span></button>`
        + mix.map(([k, n]) => `<button type="button" class="agf" data-m="${k}">${esc(mixLabel(k))} <span class="n">${n}</span></button>`).join('') + `</div>`
        + `<div class="seg" role="group" aria-label="${esc(t.agViewAs)}"><button type="button" class="agv on" data-agv="cards" aria-pressed="true">${ico('grid')}${esc(t.agCards)}</button><button type="button" class="agv" data-agv="table" aria-pressed="false">${ico('table')}${esc(t.agTable)}</button></div></div>`;
      const cardsView = `<div class="ag-cards">` + shown.map(tm => {
        const lines = bound(tm);
        return `<section class="ag-team"><h3 class="sec">${ico('team')}${esc(teamName(tm))} <span class="n">${tm.agents.length}</span></h3>`
          + (tm.agents.length ? `<div class="agc-grid">${tm.agents.map(a => cardOf({ a, tm })).join('')}</div>` : `<p class="empty">${esc(t.agNone)}</p>`)
          + (lines.length ? `<details class="ag-auto"><summary>${esc(t.agAuto)} <span class="n">${lines.length}</span></summary>${panel(lines.map(invHtml))}</details>` : '')
          + `</section>`;
      }).join('') + `</div>`;
      const th = (k, label) => `<th scope="col" aria-sort="none"><button type="button" class="sort" data-k="${k}">${esc(label)}${ico('sort')}</button></th>`;
      const tableView = `<div class="ag-table" hidden><div class="tblbox"><table class="agt"><thead><tr>${th(0, t.agName)}${th(1, t.agTeams)}${th(2, t.agModel)}${th(3, t.agEffort)}<th scope="col">${esc(t.agDesc)}</th></tr></thead><tbody>`
        + all.map(({ a, tm }) => `<tr data-m="${mk(a.model)}"><td data-o="${esc(a.name)}"><span class="agn"><span class="av sm m-${mk(a.model)}" aria-hidden="true">${esc(initials(a.name))}</span><b>${esc(a.name)}</b></span></td>`
          + `<td class="t" data-o="${esc(teamShort(tm))}">${esc(teamShort(tm))}</td><td data-o="${['opus', 'sonnet', 'haiku', 'fable', 'other'].indexOf(mk(a.model))}">${mdl(a.model)}</td>`
          + `<td data-o="${EFF.indexOf(lower(a.effort))}">${effHtml(a.effort)}</td><td class="d">${esc(a.description || '')}</td></tr>`).join('')
        + `</tbody></table></div></div>`;
      const h = (shown.length ? summary + tools + cardsView + tableView : `<p class="empty">${esc(t.none)}</p>`) + `<p class="hint">${esc(t.agHint)}</p>`;
      views.push(['ag', t.ag, agentRows.length, h]);
    }
    // 스킬 — 출처(단디·직접 추가·설치)별 카드와 표. 거르기·보기 전환은 직원 화면과 같은 단추를 쓴다.
    if (skillsT) {
      const of = o => skillsT.filter(s => s.origin === o);
      const have = ORIGINS.filter(o => of(o).length);
      const oName = o => t['skO_' + o], who = s => t['skC_' + s.who] || s.who;
      const tagO = s => `<span class="mdl m-${esc(s.origin)}">${esc(oName(s.origin))}</span>`;
      const cardOf = s => `<article class="agc m-${esc(s.origin)}" data-m="${esc(s.origin)}"><div class="agc-id"><h4>${esc(s.call)}</h4><span class="agc-t">${esc(skWhere(s))}</span></div>`
        + (s.hint ? `<span class="sk-c">${esc(s.hint)}</span>` : '')
        + (s.description ? `<p class="agc-d">${esc(s.description)}</p>${s.description.length > 50 ? `<button type="button" class="agc-more" aria-expanded="false" data-more="${esc(t.agMore)}" data-less="${esc(t.agLess)}">${esc(t.agMore)}</button>` : ''}` : '')
        + chipsOf([kv(t.skWho, who(s)), s.from && kv(t.skFrom, s.from), s.updated && kv(t.skDate, s.updated)].filter(Boolean)) + `</article>`;
      const th = (k, label) => `<th scope="col" aria-sort="none"><button type="button" class="sort" data-k="${k}">${esc(label)}${ico('sort')}</button></th>`;
      const h = (skillsT.length ? `<div class="ag-sum sk-sum"><div class="ag-k"><span class="ic">${ico('sk')}</span><span class="l">${esc(t.sk)}</span><span class="v">${skillsT.length}${t.unitS ? `<small>${esc(t.unitS)}</small>` : ''}</span></div>`
        + `<div class="ag-mix"><span class="l">${esc(t.skMix)}</span><div class="mixbar" aria-hidden="true">${have.map(o => `<span class="m-${o}" style="flex:${of(o).length}"></span>`).join('')}</div>`
        + `<ul class="legend">${have.map(o => `<li><i class="m-${o}"></i>${esc(oName(o))} <b>${of(o).length}</b></li>`).join('')}</ul></div></div>`
        + `<div class="ag-tools"><div class="filters" role="group" aria-label="${esc(t.skMix)}"><button type="button" class="agf on" data-m="all">${esc(t.all)} <span class="n">${skillsT.length}</span></button>`
        + have.map(o => `<button type="button" class="agf" data-m="${o}">${esc(oName(o))} <span class="n">${of(o).length}</span></button>`).join('') + `</div>`
        + `<div class="seg" role="group" aria-label="${esc(t.agViewAs)}"><button type="button" class="agv on" data-agv="cards" aria-pressed="true">${ico('grid')}${esc(t.agCards)}</button><button type="button" class="agv" data-agv="table" aria-pressed="false">${ico('table')}${esc(t.agTable)}</button></div></div>`
        + `<div class="ag-cards">${have.map(o => `<section class="ag-team"><h3 class="sec">${ico('sk')}${esc(oName(o))} <span class="n">${of(o).length}</span></h3><div class="agc-grid">${of(o).map(cardOf).join('')}</div></section>`).join('')}</div>`
        + `<div class="ag-table" hidden><div class="tblbox"><table class="agt sk-t"><thead><tr>${th(0, t.skCall)}<th scope="col">${esc(t.skDesc)}</th>${th(2, t.skMix)}${th(3, t.skWhere)}${th(4, t.skWho)}${th(5, t.skDate)}</tr></thead><tbody>`
        + skillsT.map(s => `<tr data-m="${esc(s.origin)}"><td class="k" data-o="${esc(s.call)}"><b>${esc(s.call)}</b></td><td class="d"><span title="${esc(s.description)}">${esc(s.description)}</span></td><td data-o="${ORIGINS.indexOf(s.origin)}">${tagO(s)}</td><td class="t" data-o="${esc(skWhere(s))}">${esc(skWhere(s))}</td>`
          + `<td data-o="${esc(s.who)}">${esc(who(s))}</td><td class="k" data-o="${esc(s.updated)}">${esc(s.updated || '—')}</td></tr>`).join('')
        + `</tbody></table></div></div>` : `<p class="empty">${esc(t.none)}</p>`) + `<p class="hint">${esc(t.skHint)}</p>`;
      views.push(['sk', t.sk, skillsT.length, h]);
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
    const all = [...recs.map(r => row(r)), ...outs.filter(o => o.record).map(outHtml), ...live.map(todoHtml), ...invItems.map(invHtml), ...agentRows, ...(skillsT || []).map(skillHtml), ...arts.map(artHtml), ...outs.filter(o => !o.record).map(outHtml)];
    const searchView = `<div class="view" data-v="search" hidden><h2>${ico('search')}${esc(t.searchPh)}</h2><p class="cnt" aria-live="polite" data-f="${esc(t.found)}"></p><p class="empty" hidden>${esc(t.noResult)}</p><div class="panel"><div class="list">${all.join('')}</div></div></div>`;

    const navOrder = [...views].sort((x, y) => (x[0] === 'home' ? -2 : x[0] === 'ag' ? -1 : 0) - (y[0] === 'home' ? -2 : y[0] === 'ag' ? -1 : 0));
    const nav = navOrder.map(([v, label, n, , alert]) => `<button type="button" class="navbtn${alert ? ' alert' : ''}" data-v="${v}">${ico(v)}<span>${esc(label)}</span>${n == null ? '' : `<span class="n">${n}</span>`}</button>`).join('');
    const body = views.map(([v, label, , html]) => `<div class="view" data-v="${v}" hidden>${v === 'home' ? '' : `<h2>${ico(v)}${esc(label)}</h2>`}${html}</div>`).join('');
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
<script>${JS}</script>
</head>
<body>
<header class="top"><div class="top-in"><h1><span class="logo" aria-hidden="true">${esc(String(cfg.title).slice(0, 1))}</span><span class="ttxt">${esc(cfg.title)}</span></h1><div class="tabs" role="tablist" aria-label="${esc(t.targets)}">${tabs}</div>
<div class="sbox">${ico('search')}<input id="q" type="search" placeholder="${esc(t.searchPh)} ( / )" aria-label="${esc(t.searchPh)}" title="${esc(t.searchKey)}" autocomplete="off"></div>
${opts.overview ? `<a class="ovl" href="${esc(opts.overview)}">${esc(OT[cfg.lang].page)}</a>` : ''}<div class="fs" role="group" aria-label="${esc(t.textSize)}"><span class="fs-l">${esc(t.textSize)}</span>${[['m', t.sizeM], ['l', t.sizeL], ['xl', t.sizeXL]].map(([k, l]) => `<button type="button" class="sz" data-fs="${k}" aria-label="${esc(t.textSize)} ${esc(l)}" title="${esc(l)}" aria-pressed="false">가</button>`).join('')}</div></div></header>
${sections.join('\n')}
<p class="foot">${esc(opts.foot || t.viewOnly)}</p>
${templates.join('\n')}
</body>
</html>
`;
}

// ---------- 명령 ----------
function resolveOut(root, cfg, outArg) {
  const expand = p => (p.startsWith('~') ? path.join(os.homedir(), p.slice(1)) : p);
  const out = path.resolve(expand(outArg || cfg.output || path.join(stateDir(), path.basename(path.resolve(root)) + '.html')));
  if (isInside(out, root)) fail(`output must be outside the repository (it would put a copy of your notes under version control): ${out}`);
  return out;
}

// 종합 화면 — 상세와 같은 탭 자료로 저장소 밖에 만든다. 실패해도 상세는 그대로다(사유 한 줄).
// 반환: { file, lines }. file이 없으면 만들지 않은 것이다.
function writeOverview({ root, cfg, out, tabs, pc, teams, skills, me, detail }) {
  try {
    if (!hasOverview(cfg)) return { file: null, lines: [] };
    const file = resolveOut(root, cfg, out).replace(/(\.html?)?$/i, '-overview.html');
    const ov = cfg.overview || {};
    // 이름·설명·고정 주소도 공유본과 같은 규칙으로 가린다(값만 가려지므로 이름을 값으로 옮긴 뒤에)
    const raw = { projects: Object.entries(ov.projects || {}).map(([name, p]) => ({ name, alias: p.alias || '', desc: p.desc || '' })), pinned: ov.pinned || [] };
    const view = { ...(cfg.share ? redactOrFail(raw, cfg.share.redact) : raw), newDays: ov.newDays == null ? 14 : ov.newDays, staleDays: ov.staleDays == null ? 3 : ov.staleDays };
    const data = shapeOverview({ tabs, cfg, view, pc, teams, skills, me, key: path.basename(path.resolve(root)), now: today(), stamp: stamp(), detail: pathToFileURL(detail).href,
      judgeTodo, todoField: (fields, name) => todoField(fields, k => tkIs(k, name)) });
    const t = T[cfg.lang];
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, buildOverviewHtml(data, BASE_CSS, [t.textSize, [['m', t.sizeM], ['l', t.sizeL], ['xl', t.sizeXL]]]));
    const a = aggregate(data, ''), k = a.kpi;
    const nodesc = a.projects.filter(p => !p.desc).map(p => p.name);
    return { file, data, lines: [`OVERVIEW ${file} projects=${a.projects.length} attention=${a.care.length} jobs=${k.jobs} bad=${k.bad} unchecked=${k.unk} agents=${k.agents} skills=${k.skills} pinned=${a.pinned.length} new=${a.fresh.length}`,
      ...(nodesc.length ? [`NODESC ${nodesc.slice(0, 10).join(', ')}${nodesc.length > 10 ? `, … (${nodesc.length})` : ''}`] : [])] };
  } catch (e) { return { file: null, lines: [`OVERVIEW failed — ${String((e && e.message) || e).split('\n')[0]}`] }; }
}

// 설정 파일의 한 부분만 고친다 — 나머지 키와 줄바꿈은 그대로 둔다.
function editConfig(root, config, edit) {
  const cfg = loadConfig(root, config);
  const file = config ? path.resolve(config) : path.join(root, '.claude', 'kb-dashboard.json');
  const src = fs.readFileSync(file, 'utf8');
  const raw = JSON.parse(readText(file));
  const before = JSON.stringify(raw);
  edit(raw, cfg);
  if (JSON.stringify(raw) === before) return { text: `SAME ${file}` };
  fs.writeFileSync(file, (JSON.stringify(raw, null, 2) + '\n').replace(/\n/g, src.includes('\r\n') ? '\r\n' : '\n'));
  return { text: [`OK ${file}`, ...(cfg.mode === 'shared' ? ['COMMIT this file before the next build — an uncommitted change stops the shared dashboard from publishing'] : [])].join('\n') };
}
const editOverview = (root, config, edit) => editConfig(root, config, (raw, cfg) => {
  raw.overview = { ...(raw.overview || {}) };
  edit(raw.overview, cfg);
  if (!Object.keys(raw.overview).length) delete raw.overview;
});
export function pin({ root, config, url, off }) {
  if (!/^https:\/\/\S+$/.test(String(url || ''))) fail('--url must be an https:// address');
  return editOverview(root, config, (ov, cfg) => {
    const list = ov.pinned || [];
    if (off) { if (!list.includes(url)) fail(`not pinned: ${url}`); ov.pinned = list.filter(u => u !== url); if (!ov.pinned.length) delete ov.pinned; return; }
    if (list.includes(url)) return;
    // 이 PC에 받은 폴더와, 공유 모드면 다른 PC가 올린 목록에서 찾는다
    const known = [...collect(root, cfg), ...(cfg.mode === 'shared' ? readPcs(sharePaths(root, cfg).pcsDir).map(p => p.target || {}) : [])].some(t => asArr(t.artifacts).some(a => a && a.url === url));
    if (!known) fail(`this address is in no artifact list — record it first with add-artifact: ${url}`);
    ov.pinned = [...list, url];
  });
}
export function projectInfo({ root, config, name, desc, alias }) {
  if (!name) return { text: JSON.stringify({ projects: (loadConfig(root, config).overview || {}).projects || {} }, null, 2) };
  if (desc == null && alias == null) fail('project --name needs --desc or --alias (an empty value removes it)');
  return editOverview(root, config, ov => {
    const all = { ...(ov.projects || {}) };
    const key = Object.keys(all).find(k => lower(k) === lower(name)) || String(name).trim();
    const p = { ...(all[key] || {}) };
    for (const [k, v] of [['alias', alias], ['desc', desc]]) if (v != null) { const x = String(v).replace(/[\r\n]+/g, ' ').trim(); if (x) p[k] = x; else delete p[k]; }
    if (Object.keys(p).length) all[key] = p; else delete all[key];
    if (Object.keys(all).length) ov.projects = all; else delete ov.projects;
  });
}

// 스킬 출처 바로잡기 — 설정의 skills.origins만 고친다. auto면 바로잡은 것을 지운다.
export function skillOrigin({ root, config, name, origin }) {
  const cfg = loadConfig(root, config);
  if (!cfg.skills) fail('config "skills" is off');
  if (!name) return { text: JSON.stringify({ origins: cfg.skills.origins, skills: gatherSkills(root, cfg).map(({ call, origin: o, where, repo, from, who }) => ({ call, origin: o, where, repo, from, who })) }, null, 2) };
  if (![...ORIGINS, 'auto'].includes(origin)) fail(`--origin must be one of: ${[...ORIGINS, 'auto'].join(', ')}`);
  const key = String(name).trim().replace(/^\//, '');
  return editConfig(root, config, raw => {
    const sk = { ...(raw.skills || {}) }, all = { ...(sk.origins || {}) };
    for (const k of Object.keys(all)) if (lower(k) === lower(key)) delete all[k];
    if (origin !== 'auto') {
      const known = [...gatherSkills(root, cfg), ...(cfg.mode === 'shared' ? readPcs(sharePaths(root, cfg).pcsDir).flatMap(p => asArr(p.skills)) : [])];
      if (!known.some(s => s && [lower(s.name), lower(s.call).slice(1)].includes(lower(key)))) fail(`no skill has this name: ${key}`);
      all[key] = origin;
    }
    if (Object.keys(all).length) sk.origins = all; else delete sk.origins;
    if (Object.keys(sk).length) raw.skills = sk; else delete raw.skills;
  });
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
  const repos = [root, ...resolveRepos(cfg.inventory && cfg.inventory.repos).found.map(r => r.path)];
  return { host: os.hostname(), probe: probed || probe(), claude: readClaude(root, home), worktrees: worktrees(repos) };
}

const lower = s => String(s || '').toLowerCase();
// hook 식별자: <범위>/<이벤트>/<매처>(자리) · <범위>#<스크립트 파일>(그 스크립트의 모든 이벤트) · <범위>/<이벤트>/<매처>#<스크립트 파일>.
const scriptKey = h => (h.file ? `${h.scope}#${lower(h.file)}#${h.nth || 0}` : `${h.id}#${h.label}`);
function hookRef(ref, hooks) {
  const i = ref.lastIndexOf('#');
  if (i < 0 || hooks.some(h => h.id === 'hook:' + ref)) return { file: '', match: h => h.id === 'hook:' + ref };
  const head = ref.slice(0, i), file = lower(ref.slice(i + 1));
  return { file, match: h => lower(h.file) === file && (head.includes('/') ? h.id === 'hook:' + head : h.scope === head) };
}
// 미기록 hook을 스크립트마다 한 줄로. 이름이 같은 다른 스크립트가 있으면 자리까지 적은 식별자로 나눈다.
function groupHooks(list, all) {
  const out = new Map();
  for (const h of list) {
    const dup = h.file && all.some(x => x.scope === h.scope && lower(x.file) === lower(h.file) && (x.nth || 0) !== (h.nth || 0));
    const id = !h.file ? h.id : dup ? `${h.id}#${h.file}` : `hook:${h.scope}#${h.file}`;
    if (!out.has(id)) out.set(id, { id, label: h.label, events: [] });
    const g = out.get(id);
    if (h.event && !g.events.includes(h.event)) g.events.push(h.event);
  }
  return [...out.values()].map(g => (g.id.includes('#') ? { ...g, label: `${g.label} (${g.events.join(', ')})` } : g));
}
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
  const hooks = live ? live.claude.hooks : [];
  const recTasks = new Set(), recHooks = new Set();
  const named = new Set(); // 스크립트 이름을 적은 줄이 기록한 것
  const byEvent = []; // 스크립트 이름 없이 자리(이벤트·매처)만 적은 줄 — 이름을 적은 줄을 다 본 뒤에 판정한다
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
      const ref = hookRef(m[2], hooks);
      const hit = hooks.filter(ref.match);
      hit.forEach(h => { recHooks.add(h); if (ref.file) named.add(scriptKey(h)); });
      if (off(it.check)) { if (!ref.file) byEvent.push({ it, hit, quiet: true }); continue; }
      if (!hit.length) it.flags.push({ code: 'missing', level: 'alert' });
      else if (!ref.file) byEvent.push({ it, hit });
      else { const n = new Set(hit.map(h => h.nth || 0)).size; if (n > 1) it.flags.push({ code: 'sameName', level: 'warn', days: n }); }
    }
  }
  for (const { it, hit, quiet } of byEvent) {
    const keys = new Set(hit.map(scriptKey));
    if (keys.size === 1 && hit[0].file) hooks.filter(h => scriptKey(h) === scriptKey(hit[0])).forEach(h => recHooks.add(h)); // 그 자리의 스크립트가 하나면 도구를 기록한 것으로 본다
    else if (keys.size > 1 && !quiet && ![...keys].every(k => named.has(k))) it.flags.push({ code: 'shared', level: 'warn', days: keys.size });
  }
  const ignore = new Set((inv.ignore || []).map(lower));
  const unTasks = pr ? pr.tasks.filter(tk => isUserTask(tk, pr.host, pr.user) && !recTasks.has(lower(tk.name)) && !ignore.has(lower(tk.name)))
    .map(tk => ({ task: tk, flags: judgeTask(tk, { now: nowDate }) })) : [];
  const unHooks = groupHooks(hooks.filter(h => ['user', 'project', 'local'].includes(h.scope) && !recHooks.has(h) && !ignore.has(lower(h.id))), hooks).filter(h => !ignore.has(lower(h.id)));
  const items = targets.flatMap(tg => tg.inventory);
  const lv = flags => (flags.some(f => f.level === 'alert') ? 'alert' : flags.some(f => f.level === 'warn') ? 'warn' : '');
  for (const it of items) it.level = lv(it.flags);
  return {
    host, probeOk: !!pr, probeWhy: !live ? 'off' : pr ? '' : (live.probe && live.probe.why) || 'run',
    unrecorded: { tasks: unTasks, hooks: unHooks },
    snapshot: {
      env: pr ? pr.env : [], run: pr ? pr.run : [], startup: pr ? pr.startup : [],
      mcp: live ? live.claude.mcp : [], plugins: live ? live.claude.plugins : [], marketplaces: live ? live.claude.marketplaces : [],
      channel: live ? live.claude.channel : '', pluginHooks: [...new Map(hooks.filter(h => h.scope.startsWith('plugin:')).map(h => [h.id, { id: h.id }])).values()],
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

// 이 PC의 다른 폴더 세션이 이 지식 베이스에 기록하도록 연결돼 있나 — 전역 CLAUDE.md·rules/*.md에 저장소 경로가 적혀 있는지만 본다.
export function linkState(root, home = os.homedir()) {
  const base = path.join(home, '.claude');
  let files = [];
  try { files = fs.readdirSync(path.join(base, 'rules')).filter(f => f.endsWith('.md')).map(f => path.join(base, 'rules', f)); } catch { /* 없음 */ }
  const re = new RegExp(lower(slash(root)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w.-])');
  return [path.join(base, 'CLAUDE.md'), ...files].some(f => { try { return re.test(lower(readText(f).replace(/[\\/]+/g, '/'))); } catch { return false; } });
}

// ---------- 공유 모드 ----------
// <저장소>/<share.dir>/pcs/<PC>.json(PC마다 그 PC만 쓴다)과 그것을 합친 index.html. 본문은 싣지 않는다.
function sharePaths(root, cfg) {
  const dirRel = cfg.share.dir;
  const dirAbs = path.join(root, dirRel);
  return { dirRel, dirAbs, pcsDir: path.join(dirAbs, 'pcs'), indexAbs: path.join(dirAbs, 'index.html'), indexRel: `${dirRel}/index.html` };
}
const needShared = cfg => { if (cfg.mode !== 'shared') fail('this knowledge base is not in shared mode (mode --set shared)'); };
const asStr = v => (typeof v === 'string' ? v : v == null ? '' : String(v));
const asArr = v => (Array.isArray(v) ? v : []);
const asNum = v => (Number.isFinite(v) ? v : null);
const normFlags = fl => asArr(fl).map(f => ({ code: asStr(f && f.code), level: asStr(f && f.level), detail: asStr(f && f.detail), days: asNum(f && f.days) }));
const strList = v => (v == null ? null : asArr(v).map(asStr));

// 다른 PC가 올린 JSON은 바깥 입력이다 — 모양을 고치고, 본문·로컬 링크는 버리고, 링크는 http(s)와 저장소 상대 경로만 남긴다.
function normTarget(src, name, ids) {
  const s = src || {};
  return {
    name,
    records: asArr(s.records).map(r => ({ id: 'r' + (++ids.n), path: asStr(r.path), type: asStr(r.type), title: asStr(r.title), project: asStr(r.project),
      tags: asArr(r.tags).map(asStr), updated: asStr(r.updated).slice(0, 10), html: null, truncated: false })),
    todos: asArr(s.todos).map(x => ({ state: asStr(x.state), known: !!x.known, title: asStr(x.title), fields: asArr(x.fields).map(f => [asStr(f && f[0]), asStr(f && f[1])]),
      overdue: !!x.overdue, waitDays: asNum(x.waitDays), dueIn: asNum(x.dueIn), checkedDays: asNum(x.checkedDays), archived: !!x.archived })),
    artifacts: asArr(s.artifacts).filter(a => isHttp(a && a.url)).map(a => ({ title: asStr(a.title), url: asStr(a.url), purpose: asStr(a.purpose), project: asStr(a.project), date: asStr(a.date) })),
    outputs: asArr(s.outputs).map(o => ({ title: asStr(o.title), date: asStr(o.date), path: asStr(o.path), href: '../' + encodeURI(asStr(o.path)), record: null })),
    inventory: asArr(s.inventory).map(it => {
      const o = { title: asStr(it.title), fields: asArr(it.fields).map(f => [asStr(f && f[0]), asStr(f && f[1])]), target: name };
      for (const k of IK_FIELDS) o[k] = asStr(it[k]);
      o.flags = normFlags(it.flags);
      o.liveInfo = it.liveInfo ? { last: asStr(it.liveInfo.last), next: asStr(it.liveInfo.next), result: it.liveInfo.result } : null;
      o.scope = asStr(it.scope); o.level = asStr(it.level);
      return o;
    }),
    warnings: asArr(s.warnings).map(w => ({ path: asStr(w.path), why: asStr(w.why), detail: asStr(w.detail) })),
  };
}
function normLive(L) {
  if (!L || typeof L !== 'object') return null;
  const un = L.unrecorded || {}, s = L.snapshot || {};
  return {
    host: asStr(L.host), probeOk: !!L.probeOk, probeWhy: asStr(L.probeWhy),
    unrecorded: {
      tasks: un.tasks == null ? null : asArr(un.tasks).map(u => ({ task: { name: asStr(u.task && u.task.name), exe: asStr(u.task && u.task.exe), last: asStr(u.task && u.task.last), next: asStr(u.task && u.task.next) }, flags: normFlags(u.flags) })),
      hooks: un.hooks == null ? null : asArr(un.hooks).map(h => ({ id: asStr(h.id), label: asStr(h.label) })),
    },
    snapshot: {
      env: strList(s.env), run: strList(s.run), startup: strList(s.startup), mcp: strList(s.mcp), plugins: strList(s.plugins), marketplaces: strList(s.marketplaces),
      channel: asStr(s.channel), pluginHooks: s.pluginHooks == null ? null : asArr(s.pluginHooks).map(h => ({ id: asStr(h.id) })),
      worktrees: s.worktrees == null ? null : asArr(s.worktrees).map(w => ({ path: asStr(w.path), branch: asStr(w.branch), last: asStr(w.last) })),
    },
    counts: {},
  };
}
function normTeams(T0) {
  if (!Array.isArray(T0)) return null;
  return T0.map(tm => ({ name: asStr(tm.name), key: asStr(tm.key || tm.name).toLowerCase(), global: !!tm.global,
    agents: asArr(tm.agents).map(a => ({ name: asStr(a.name), description: asStr(a.description), model: asStr(a.model), effort: asStr(a.effort) })) }));
}
// 바로잡은 출처는 다른 PC가 올린 목록에도 적용한다
const normSkills = (L, origins) => (Array.isArray(L) ? L.filter(s => s && typeof s === 'object' && asStr(s.call)).map(s => ({ name: asStr(s.name), call: asStr(s.call), description: asStr(s.description), hint: asStr(s.hint),
  origin: (Object.entries(origins).find(([k]) => [lower(s.call).slice(1), lower(s.name)].includes(lower(k))) || [])[1] || (ORIGINS.includes(s.origin) ? s.origin : 'own'), where: asStr(s.where), repo: asStr(s.repo), from: asStr(s.from), who: asStr(s.who), updated: asStr(s.updated) })) : null);
const secretFail = (list, prefix = '') => fail(`refusing to share: secret-like values found — ${list.slice(0, 10).map(x => `${prefix}${x.where} (${x.pattern})`).join(', ')}${list.length > 10 ? ', …' : ''}. Remove them, or add a pattern to "share.redact".`, 4);
const redactOrFail = (v, patterns) => { try { return redact(v, patterns); } catch (e) { return fail(e.message); } };

// common 탭: 이 체크아웃에서 바로 훑고, 같은 규칙으로 본문을 빼고 가린다.
function commonTab(root, cfg, ids) {
  const c = cfg.share.common;
  if (!c || !isDir(path.join(root, c))) return null;
  const raw = scanTarget(root, cfg, c, { n: 0 });
  const t = redactOrFail(sanitize({ target: raw, live: null, teams: null }, []).target, cfg.share.redact);
  return { tab: normTarget(t, c, ids), secrets: scanSecrets(t) };
}

// 탭 목록 = 등록된 PC(올린 순서가 아니라 등록 순서) + common. override는 아직 파일에 쓰지 않은 이 PC의 데이터다.
function sharedTabs(root, cfg, override = null) {
  const { pcsDir } = sharePaths(root, cfg);
  const ids = { n: 0 };
  const tabs = readPcs(pcsDir).filter(p => !p.bad).map(p => {
    const e = override && override.pc === p.pc ? override : p;
    if (!e.target) return { name: e.pc, records: [], todos: [], artifacts: [], outputs: [], inventory: [], warnings: [], never: true, pc: null, teams: null, skills: null };
    return { ...normTarget(e.target, e.pc, ids), link: typeof e.link === 'boolean' ? e.link : null, generatedAt: asStr(e.generatedAt), pc: normLive(e.live), teams: normTeams(e.teams), skills: cfg.skills ? normSkills(e.skills, cfg.skills.origins) : null };
  }).sort((a, b) => Number(!!a.never) - Number(!!b.never)); // 아직 올린 적 없는 PC는 뒤로 — 페이지를 열면 데이터가 있는 탭부터 보인다
  const c = commonTab(root, cfg, ids);
  if (c) {
    if (c.secrets.length) secretFail(c.secrets, cfg.share.common + ':');
    if (cfg.inventory) applyAssessment([c.tab], cfg, null);
    tabs.push({ ...c.tab, pc: null, teams: null, skills: null });
  }
  return tabs;
}
function writeSharedIndex(root, cfg, tabs = sharedTabs(root, cfg)) {
  const { indexAbs } = sharePaths(root, cfg);
  fs.mkdirSync(path.dirname(indexAbs), { recursive: true });
  fs.writeFileSync(indexAbs, buildHtml(tabs, cfg, stamp(), null, null, { foot: T[cfg.lang].sharedFoot }));
  return tabs;
}

// 이 PC가 올릴 데이터 — 이 PC의 폴더만 훑고, 실물·직원은 그 PC 것만, 걸러내고 가린다.
function snapshotMine(root, cfg, mine, { noProbe, live, home } = {}) {
  if (!isDir(path.join(root, mine.dir))) fail(`the folder of PC "${mine.pc}" does not exist: ${mine.dir}`);
  const t = scanTarget(root, cfg, mine.dir, { n: 0 });
  const c = cfg.share.common && isDir(path.join(root, cfg.share.common)) ? [scanTarget(root, cfg, cfg.share.common, { n: 0 })] : [];
  const pc = assess(root, cfg, [t, ...c], { noProbe, live });
  const teams = gatherAgents(root, cfg, home);
  const s = sanitize({ target: t, live: pc, teams, skills: gatherSkills(root, cfg, home) }, hiddenOf(mine));
  s.target.name = mine.pc;
  for (const it of s.target.inventory) it.target = mine.pc;
  const r = redactOrFail(s, cfg.share.redact);
  // 남이 쓴 스킬 설명 한 줄이 공유 전체를 막지 않게, 비밀 값 꼴이 든 설명·인수는 비우고 올린다(올라가지 않는 것은 같다)
  for (const k of r.skills || []) for (const f of ['description', 'hint']) if (scanSecrets(k[f]).length) k[f] = '';
  return r;
}

function minePc(root, cfg, host) {
  const me = getPcName(root);
  const notReg = 'this PC is not registered for the shared dashboard (run pc-add, or join with the knowledge base setup skill)';
  if (!me) fail(notReg);
  const mine = readPcs(sharePaths(root, cfg).pcsDir).find(p => !p.bad && p.pc === me);
  if (!mine) fail(notReg);
  if (mine.host && lower(mine.host) !== lower(host)) fail(`PC name "${me}" is held by another host — run pc-add with --takeover to claim it`);
  return mine;
}

export function modeCmd({ root, config, set, common, dir }) {
  const file = config ? path.resolve(config) : path.join(root, '.claude', 'kb-dashboard.json');
  if (!set) {
    const cfg = loadConfig(root, config);
    const pcs = cfg.mode === 'shared' ? readPcs(sharePaths(root, cfg).pcsDir).filter(p => !p.bad)
      .map(p => ({ pc: p.pc, host: p.host || '', dir: p.dir, kind: p.kind || '', link: typeof p.link === 'boolean' ? p.link : null, generatedAt: p.generatedAt || '' })) : [];
    return { text: JSON.stringify({ mode: cfg.mode, share: cfg.share, pc: getPcName(root), pcs }, null, 2) };
  }
  if (!['shared', 'local'].includes(set)) fail('--set must be "shared" or "local"');
  loadConfig(root, config);
  const raw = JSON.parse(readText(file));
  if (set === 'shared') {
    const top = runGit(root, ['rev-parse', '--show-toplevel']);
    const real = p => { try { return normCase(fs.realpathSync.native(p)); } catch { return normCase(path.resolve(p)); } };
    if (!top.ok || real(top.out.trim()) !== real(root)) fail('shared mode needs the knowledge base to be the root of a git repository');
    raw.share = { ...(raw.share && typeof raw.share === 'object' ? raw.share : {}) };
    if (dir) raw.share.dir = dir;
    if (common) {
      if (!plainDir(common) || !isDir(path.join(root, common))) fail(`--common must be an existing folder in the repository: ${common}`);
      raw.share.common = common;
    }
  }
  raw.mode = set;
  fs.writeFileSync(file, JSON.stringify(raw, null, 2) + '\n');
  loadConfig(root, config);
  return { text: `OK mode ${set} ${file}` };
}

export function pcAdd({ root, config, name, dir, kind, hide, show, placeholder, takeover, host = os.hostname() }) {
  const cfg = loadConfig(root, config);
  needShared(cfg);
  if (!validPcName(name)) fail('--name must be 1-40 characters without \\ / < > : " | ? *, not starting with "." or ending with "." or a space');
  if (!['work', 'personal'].includes(kind)) fail('--kind must be "work" or "personal"');
  if (!plainDir(dir) || !isDir(path.join(root, dir))) fail(`--dir must be an existing folder in the repository: ${dir}`);
  const reserved = [cfg.share.dir, cfg.share.common].filter(Boolean).map(lower);
  if (reserved.includes(lower(dir))) fail(`--dir cannot be the dashboard or the common folder: ${dir}`);
  if (cfg.share.common && lower(name) === lower(cfg.share.common)) fail('--name cannot be the same as the common folder');
  const { pcsDir } = sharePaths(root, cfg);
  const pcs = readPcs(pcsDir).filter(p => !p.bad);
  const same = pcs.find(p => lower(p.pc) === lower(name));
  if (same && same.pc !== name) fail(`a PC named "${same.pc}" already exists (names differ only in case)`);
  const owner = pcs.find(p => p.pc !== name && lower(p.dir) === lower(dir));
  if (owner) fail(`folder ${dir} already belongs to PC "${owner.pc}" — one folder per PC`);
  if (placeholder && same) fail(`PC "${name}" is already registered`);
  if (same && same.host && !placeholder && lower(same.host) !== lower(host) && !takeover) fail(`PC name "${name}" is held by another host — add --takeover to claim it`);
  let hides = same && Array.isArray(same.hide) ? same.hide : DEFAULT_HIDE;
  if (hide != null) {
    hides = String(hide).split(',').map(s => s.trim()).filter(Boolean);
    const badKey = hides.find(h => !HIDE_KEYS.includes(h));
    if (badKey) fail(`--hide accepts: ${HIDE_KEYS.join(', ')} (got ${badKey})`);
  }
  let shows = same && Array.isArray(same.show) ? same.show : undefined;
  if (show != null) {
    shows = String(show).split(',').map(s => s.trim()).filter(Boolean);
    const badKey = shows.find(h => !OPT_IN.includes(h));
    if (badKey) fail(`--show accepts: ${OPT_IN.join(', ')} (got ${badKey})`);
  }
  const obj = same ? { ...same, host, dir, kind, hide: hides, show: shows }
    : { schema: SHARE_SCHEMA, pc: name, host: placeholder ? '' : host, dir, kind, hide: hides, show: shows, registered: today() };
  const file = writePc(pcsDir, obj);
  if (!placeholder) { try { setPcName(root, name); } catch (e) { fail(e.message); } }
  return { text: `OK pc ${name} dir=${dir} kind=${kind} host=${obj.host || '-'} ${file}` };
}

export function shareCheck({ root, config, noProbe, live, home, host = os.hostname() }) {
  const cfg = loadConfig(root, config);
  needShared(cfg);
  const mine = minePc(root, cfg, host);
  const snap = snapshotMine(root, cfg, mine, { noProbe, live, home });
  const n = v => (v == null ? null : v.length);
  const s = snap.live ? snap.live.snapshot : null;
  const sections = {
    records: snap.target.records.length, todos: snap.target.todos.length, artifacts: snap.target.artifacts.length, outputs: snap.target.outputs.length,
    inventory: snap.target.inventory.length, warnings: snap.target.warnings.length,
    unrecordedTasks: snap.live ? n(snap.live.unrecorded.tasks) : null, unrecordedHooks: snap.live ? n(snap.live.unrecorded.hooks) : null,
    env: s ? n(s.env) : null, run: s ? n(s.run) : null, startup: s ? n(s.startup) : null, mcp: s ? n(s.mcp) : null,
    plugins: s ? n(s.plugins) : null, worktrees: s ? n(s.worktrees) : null,
    agents: snap.teams ? snap.teams.reduce((k, tm) => k + tm.agents.length, 0) : null,
    skills: n(snap.skills),
  };
  const c = commonTab(root, cfg, { n: 0 });
  const secrets = [...scanSecrets(snap), ...(c ? c.secrets.map(x => ({ ...x, where: cfg.share.common + ':' + x.where })) : [])];
  return { text: JSON.stringify({ pc: mine.pc, dir: mine.dir, hide: hiddenOf(mine), sections, review: reviewStrings(snap), secrets }, null, 2) };
}

// 순서: 점검 → git pull --rebase → 생성 → 커밋 → 푸시. 동기화가 실패해도 페이지는 만든다(그때는 커밋·푸시하지 않는다).
export function buildShared({ root, config, out, open, noProbe, live, home, noSync, beforePush, host = os.hostname() }) {
  let cfg = loadConfig(root, config);
  needShared(cfg);
  const mine = minePc(root, cfg, host);
  const header = { schema: SHARE_SCHEMA, pc: mine.pc, host, dir: mine.dir, kind: mine.kind, hide: Array.isArray(mine.hide) ? mine.hide : DEFAULT_HIDE, show: Array.isArray(mine.show) ? mine.show : undefined, registered: mine.registered || today() };
  const { dirRel, pcsDir, indexAbs, indexRel } = sharePaths(root, cfg);
  const myRel = `${dirRel}/pcs/${mine.pc}.json`;
  const regen = () => writeSharedIndex(root, loadConfig(root, config));
  let sync = noSync ? 'skipped:no-sync' : null;
  const lines = [];
  if (!noSync) {
    const st = syncState(root, dirRel, mine.pc);
    if (!st.ok) {
      if (st.kind === 'dirty') { sync = 'skipped:dirty'; lines.push(...st.files.slice(0, 20).map(f => 'DIRTY ' + f)); }
      else { sync = 'failed:' + st.kind; lines.push(`SYNC ${st.kind} check — ${st.why}`); }
    } else {
      const pr = pullRebase(root, { indexRel, regen });
      if (!pr.ok) { sync = 'failed:' + pr.kind; lines.push(`SYNC ${pr.kind} pull — ${pr.detail}`); }
    }
  }
  cfg = loadConfig(root, config);
  const snap = snapshotMine(root, cfg, header, { noProbe, live, home });
  const secrets = scanSecrets(snap);
  if (secrets.length) secretFail(secrets);
  const mineObj = { ...header, link: linkState(root, home), generatedAt: stamp(), target: snap.target, live: snap.live, teams: snap.teams, skills: snap.skills };
  const tabs = sharedTabs(root, cfg, mineObj);
  writePc(pcsDir, mineObj);
  writeSharedIndex(root, cfg, tabs);
  if (!sync) {
    const r = commitAndPush(root, { paths: [indexRel, myRel], indexRel, message: `dashboard: update from ${mine.pc} (${stamp()})`, regen, beforePush });
    sync = r.state === 'failed' ? 'failed:' + r.kind : r.state;
    if (r.state === 'failed') lines.push(`SYNC ${r.kind} ${r.stage} — ${r.detail}`);
  }
  // 올린 뒤에 만든다 — 푸시가 밀려 다시 받았으면 그 자료까지 담긴다. 저장소 밖 파일이라 커밋에 섞이지 않는다.
  let ovTabs = tabs;
  try { ovTabs = sharedTabs(root, cfg, mineObj); } catch { /* 새로 받은 자료를 읽지 못하면 방금 만든 것으로 */ }
  const ov = writeOverview({ root, cfg, out, tabs: ovTabs, me: mine.pc, detail: indexAbs });
  if (open) openFile(ov.file || indexAbs);
  const sum = k => tabs.reduce((n, t) => n + asArr(t[k]).filter(x => !(k === 'todos' && x.archived)).length, 0);
  const tips = cfg.tipType ? tabs.reduce((n, t) => n + t.records.filter(r => r.type === cfg.tipType).length, 0) : 0;
  const items = tabs.flatMap(t => t.inventory);
  const inv = cfg.inventory ? ` inventory=${items.length} alerts=${items.filter(i => i.level === 'alert').length} unrecorded=${snap.live && snap.live.counts ? snap.live.counts.unrecorded || 0 : 0}` : '';
  const ag = snap.teams ? ` agents=${snap.teams.reduce((n, tm) => n + tm.agents.length, 0)} teams=${snap.teams.filter(tm => tm.agents.length).length}` : '';
  const code = ['pushed', 'nochange', 'skipped:no-sync'].includes(sync) ? 0 : 3;
  const text = [`OK ${indexAbs} pcs=${tabs.filter(t => 'generatedAt' in t || t.never).length} records=${sum('records')} todos=${sum('todos')} artifacts=${sum('artifacts')} outputs=${sum('outputs')} tips=${tips} warnings=${sum('warnings')}${inv}${ag}${snap.skills ? ` skills=${snap.skills.length}` : ''} sync=${sync}`, ...lines, ...ov.lines, missingLine(cfg)].filter(Boolean).join('\n');
  return { text, file: indexAbs, overview: ov.file, code, sync };
}

export function build({ root, config, out, json, open, noProbe, live, home, local, noSync, beforePush }) {
  const cfg = loadConfig(root, config);
  if (cfg.mode === 'shared' && !local && !json) return buildShared({ root, config, out, open, noProbe, live, home, noSync, beforePush });
  const targets = collect(root, cfg);
  const pc = assess(root, cfg, targets, { noProbe, live });
  const teams = gatherAgents(root, cfg, home);
  const skills = gatherSkills(root, cfg, home);
  if (json) return { text: JSON.stringify({ title: cfg.title, lang: cfg.lang, targets, pc, teams, skills }, null, 2) };
  const file = resolveOut(root, cfg, out);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // 공유 모드의 --local은 가리지 않은 본문 페이지다 — 종합 화면은 가린 자료로만 만들므로 건드리지 않는다.
  const ov = cfg.mode === 'shared' ? { file: null, lines: [] } : writeOverview({ root, cfg, out, tabs: targets, pc, teams, skills, detail: file });
  fs.writeFileSync(file, buildHtml(targets, cfg, stamp(), pc, teams, { skills, overview: ov.file ? pathToFileURL(ov.file).href : '' }));
  const sum = k => targets.reduce((n, t) => n + counts(t)[k], 0);
  if (open) openFile(ov.file || file);
  const tips = cfg.tipType ? targets.reduce((n, t) => n + t.records.filter(r => r.type === cfg.tipType).length, 0) : 0;
  const inv = pc ? ` inventory=${sum('inventory')} alerts=${pc.counts.alert} unrecorded=${pc.counts.unrecorded}` : '';
  const ag = teams ? ` agents=${teams.reduce((n, tm) => n + tm.agents.length, 0)} teams=${teams.filter(tm => tm.agents.length).length}` : '';
  return { text: [`OK ${file} records=${sum('records')} todos=${sum('todos')} artifacts=${sum('artifacts')} outputs=${sum('outputs')} tips=${tips} warnings=${sum('warnings')}${inv}${ag}${skills ? ` skills=${skills.length}` : ''}`, ...ov.lines, missingLine(cfg)].filter(Boolean).join('\n'), file, overview: ov.file };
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
      hooks: pc.unrecorded.hooks.map(h => ({ id: h.id, label: h.label, events: h.events })),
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
  return { text: JSON.stringify({ ok: true, lang: cfg.lang, missingTargets: missing, missingRepos: resolveRepos(configuredRepos(cfg)).missing, targets: targets.map(t => ({ ...counts(t), tips: cfg.tipType ? t.records.filter(r => r.type === cfg.tipType).length : 0, warningList: t.warnings })) }, null, 2) };
}

// 스킬 검사 — 어디서 읽고 무엇을 빼는지, 출처·부르는 쪽 판정, 화면. testHome에 가짜 홈을 만든다.
function skillChecks({ ok, throws, tmp }) {
  const H = testHome, R = path.join(tmp, 'sk-kb'), P = path.join(tmp, 'sk-app');
  const put = (base, rel, text) => { const f = path.join(base, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof text === 'string' ? text : JSON.stringify(text)); };
  const sk = (name, extra = '') => `---\nname: ${name}\ndescription: does ${name}\n${extra}---\nBODY-SECRET-PROMPT\n`;
  const pm = parseSkillMeta('---\r\nname: "a"\r\ndescription: >-\r\n  first: x\r\n\r\n  second # y\r\nargument-hint: "[a | b]"\r\ndisable-model-invocation: true  # note\r\n---\r\nname: body\r\n');
  ok(pm.name === 'a' && pm.description === 'first: x second # y' && pm['argument-hint'] === '[a | b]' && pm['disable-model-invocation'] === 'true' && parseSkillMeta('# none').name === '', 'skill meta: folded text, quotes, comments, no frontmatter ' + JSON.stringify(pm));

  put(H, '.claude/skills/wrap/SKILL.md', sk('wrap'));
  put(H, '.claude/skills/mine/SKILL.md', sk('mine', 'disable-model-invocation: true\nargument-hint: "[x]"\n'));
  put(H, '.claude/skills/leaky/SKILL.md', '---\ndescription: use token: abcdefghij\n---\n');
  put(H, '.claude/skills/hidden/SKILL.md', sk('hidden'));
  put(H, '.claude/skills/bg/SKILL.md', sk('bg', 'user-invocable: false\n'));
  put(H, '.claude/skills/got/SKILL.md', sk('got'));
  put(H, '.claude/skills/.trash/old/SKILL.md', sk('trashed'));
  put(H, '.claude/commands/mine.md', 'same name as a skill');
  put(H, '.claude/commands/team/ship.md', '---\ndescription: old form\n---\n');
  put(H, '.agents/.skill-lock.json', { skills: { got: { source: 'someone/skills' } } });
  put(H, '.claude/skills/synced/acc/manifest.json', { skills: [{ name: 'pdf', source: 'anthropic' }, { name: 'docs', source: 'anthropic-example' }, { name: 'veg', source: 'plugin', isOwn: true, description: 'mine on the web' }, { name: 'shared-one', source: 'plugin', isOwn: false }] });
  put(H, '.claude/skills/synced/acc/pdf/SKILL.md', sk('pdf'));
  const cache = v => path.join(H, '.claude', 'plugins', 'cache', v);
  put(cache('m/tool/2'), 'skills/hud/SKILL.md', sk('hud')); put(cache('m/tool/1'), 'skills/oldhud/SKILL.md', sk('oldhud'));
  put(cache('dandi/dandi-x/1'), 'skills/x/SKILL.md', sk('x')); put(cache('m/off/1'), 'skills/nope/SKILL.md', sk('nope'));
  put(H, '.claude/plugins/installed_plugins.json', { version: 2, plugins: { 'tool@m': [{ installPath: cache('m/tool/2') }], 'dandi-x@dandi': [{ installPath: cache('dandi/dandi-x/1') }], 'off@m': [{ installPath: cache('m/off/1') }] } });
  put(H, '.claude/settings.json', { enabledPlugins: { 'tool@m': true, 'dandi-x@dandi': true, 'off@m': false }, skillOverrides: { hidden: 'off' } });
  put(R, '.claude/kb-init.json', {}); put(R, '.claude/skills/log/SKILL.md', sk('log')); put(R, '.claude/skills/own-kb/SKILL.md', sk('own-kb'));
  put(P, '.claude/skills/log/SKILL.md', sk('log'));
  // 교차 리뷰에서 나온 경우들 — 따로 만든 홈에서 본다
  const H2 = path.join(tmp, 'sk-home2'), R2 = path.join(tmp, 'sk-app2'), c2 = v => path.join(H2, '.claude', 'plugins', 'cache', v);
  put(H2, '.claude/outside/SKILL.md', sk('outside')); put(H2, '.claude/skills/loc/SKILL.md', sk('loc'));
  put(H2, '.claude/skills/synced/a/manifest.json', { skills: [{ name: '', source: 'plugin' }, { name: '../../../outside', source: 'plugin' }, { name: 'both', source: 'plugin' }] });
  put(H2, '.claude/skills/synced/a/both/SKILL.md', sk('both', 'user-invocable: false\ndisable-model-invocation: true\n'));
  put(H2, '.agents/.skill-lock.json', { skills: { deploy: { source: 'x/y' }, loc: { source: 'C:\\Users\\someone\\s' } } });
  put(R2, '.claude/skills/deploy/SKILL.md', sk('deploy'));
  put(c2('a'), 'skills/check/SKILL.md', sk('check')); put(c2('b'), 'commands/check.md', 'x'); put(c2('c'), 'skills/z/SKILL.md', sk('z'));
  put(H2, '.claude/plugins/installed_plugins.json', { plugins: { 'tool-long@dandi': [{ installPath: c2('a') }], 'tool@mkt': [{ installPath: c2('b') }], 'foo@mkt': [{ installPath: c2('c') }] } });
  put(H2, '.claude/settings.json', { enabledPlugins: { 'tool-long@dandi': true, 'tool@mkt': true } });
  put(R2, '.claude/settings.json', { enabledPlugins: { 'foo@mkt': true } }); put(R2, '.claude/settings.local.json', { enabledPlugins: { 'foo@mkt': false } });
  const g2 = readSkills({ home: H2, repos: [{ name: 'app', path: R2 }] }), f2 = c => g2.find(s => s.call === c);
  ok(g2.map(s => s.call).sort().join() === '/both,/deploy,/loc,/tool-long:check,/tool:check', 'skills: odd account names skipped, a longer plugin name hides nothing, local settings turn a plugin off: ' + g2.map(s => s.call).join());
  ok(f2('/both').who === 'off' && f2('/loc').origin === 'installed' && f2('/loc').from === '' && f2('/deploy').origin === 'own', 'skills: nobody can call, a local source path is not shown, the install record is for this PC\'s own folder only');
  ok(sanitize({ skills: g2 }, ['plugins']).skills.map(s => s.call).sort().join() === '/both,/deploy,/loc', 'a PC that withholds plugins shares no plugin skills');
  ok(normSkills([{ name: 'a', call: '/p:a', origin: 'own' }, { name: 'b', call: '/b', origin: 'own' }], { A: 'installed' }).map(s => s.origin).join() === 'installed,own', 'a corrected origin applies to what other PCs published');

  const base = { lang: 'ko', targets: [], types: ['note'], artifacts: { file: 'art.md' } };
  const cf = c => put(R, '.claude/kb-dashboard.json', c);
  cf({ ...base, skills: { repos: [P] } });
  const get = () => gatherSkills(R, loadConfig(R));
  const by = Object.fromEntries(get().map(s => [`${s.repo}${s.call}`, s])), names = Object.keys(by).sort().join();
  ok(names === ['/bg', '/dandi-x:x', '/got', '/hidden', '/leaky', '/mine', '/shared-one', '/team:ship', '/tool:hud', '/veg', '/wrap', 'sk-app/log', 'sk-kb/log', 'sk-kb/own-kb'].sort().join(), 'skills: personal, command, plugin in use, account and repository — nothing Anthropic ships, no trash, no old or disabled plugin: ' + names);
  const o = k => by[k].origin;
  ok(['/wrap', '/dandi-x:x', 'sk-kb/log'].every(k => o(k) === 'dandi') && ['/mine', 'sk-app/log', 'sk-kb/own-kb', '/veg', '/team:ship'].every(k => o(k) === 'own') && ['/got', '/tool:hud', '/shared-one'].every(k => o(k) === 'installed') && by['/got'].from === 'someone/skills', 'skills: origin by name, install record and place');
  ok(by['/mine'].who === 'user' && by['/bg'].who === 'claude' && by['/hidden'].who === 'off' && by['/wrap'].who === 'both' && by['/mine'].hint === '[x]', 'skills: who can call');
  ok(!JSON.stringify(get()).includes('BODY-SECRET-PROMPT') && !JSON.stringify(get()).includes(tmp.replace(/\\/g, '\\\\')), 'skills: no body, no local path');

  skillOrigin({ root: R, name: '/Mine', origin: 'installed' });
  ok(get().find(s => s.call === '/mine').origin === 'installed' && JSON.parse(readText(path.join(R, '.claude', 'kb-dashboard.json'))).skills.repos.length === 1, 'skill origin corrected, other keys kept');
  skillOrigin({ root: R, name: 'mine', origin: 'auto' });
  ok(get().find(s => s.call === '/mine').origin === 'own' && !loadConfig(R).skills.origins.mine, 'skill origin back to automatic');
  throws(() => skillOrigin({ root: R, name: 'no-such', origin: 'own' }), 'skill origin needs a known skill');
  throws(() => skillOrigin({ root: R, name: 'mine', origin: 'x' }), 'skill origin value checked');

  const out = path.join(tmp, 'sk-out', 'kb.html'), b = build({ root: R, out, noProbe: true }), h = fs.readFileSync(out, 'utf8'), ov = fs.readFileSync(b.overview, 'utf8');
  ok(/ skills=14$/m.test(b.text) && /^OVERVIEW .* skills=14 /m.test(b.text), 'build reports the number of skills: ' + b.text);
  const view = h.slice(h.indexOf('<div class="view" data-v="sk"'), h.indexOf('<div class="view" data-v="art"'));
  ok(view.includes('/tool:hud') && view.includes('/mine') && view.includes(T.ko.skHint) && (view.match(/<article/g) || []).length === 14 && (view.match(/<tr data-m/g) || []).length === 14, 'skills view: every skill as a card and a row');
  ok(!h.includes('BODY-SECRET-PROMPT') && !ov.includes('BODY-SECRET-PROMPT') && ov.includes('id="b-skills"') && ov.includes('/tool:hud'), 'skills on both pages, body on neither');
  cf({ ...base, skills: false });
  const off = build({ root: R, out, noProbe: true });
  ok(!off.text.includes(' skills=1') && !fs.readFileSync(out, 'utf8').includes('data-v="sk"') && !fs.readFileSync(off.overview, 'utf8').includes('id="b-skills"'), 'skills: false turns the view off');
  for (const bad of [true, [], { repos: 'x' }, { origins: [] }, { origins: { a: 'x' } }]) { cf({ ...base, skills: bad }); throws(() => loadConfig(R), 'bad skills config: ' + JSON.stringify(bad)); }
  cf({ ...base, skills: { origins: null, repos: null } });
  ok(get().length === 13, 'skills: null values mean the default');
  const list = get.call(null, cf(base));
  ok(sanitize({ skills: list }, []).skills.length === 13 && sanitize({ skills: list }, ['skills']).skills === null && sanitize({ skills: list }, ['agents']).skills === null, 'a PC that withholds skills or agents shares no skills');
}

// 종합 화면 검사 — 집계·필터·상태·이스케이프·설정 명령. 파일은 임시 폴더에만 쓴다.
function overviewChecks({ ok, throws, tmp }) {
  const keys = o => Object.keys(o).sort().join();
  ok(keys(OT.ko) === keys(OT.en), 'overview text tables have the same keys');
  ok(Object.keys(OT.ko).every(k => (OT.ko[k].match(/\{\w\}/g) || []).join() === (OT.en[k].match(/\{\w\}/g) || []).join()), 'overview texts use the same placeholders');
  ok(shortRole('Checks the build. Then more') === 'Checks the build' && shortRole('화면을 점검한다 — 자세히') === '화면을 점검한다' && shortRole('e.g. x') === 'e.g. x', 'role is the first clause, whatever the style');
  ok(jobKind({ live: 'task:a', kind: 'x' }) === 'job' && jobKind({ live: 'task:\\a', kind: 'x' }) === 'job' && jobKind({ live: 'task:\\Vendor\\a', kind: '예약작업' }) === ''
    && jobKind({ live: '', kind: 'Cloud schedule' }) === 'cloud' && jobKind({ live: '', kind: '클라우드 예약' }) === 'cloud' && jobKind({ live: '', kind: '만료' }) === '' && jobKind({ live: 'hook:user#a.js', kind: 'hook' }) === '', 'job kinds in both languages');

  const NOW = '2026-03-11'; // 수요일
  const tf = (fields, name) => todoField(fields, k => tkIs(k, name));
  const mk = (lang, over = {}) => {
    const en = lang === 'en';
    const c = { lang, title: 'kb', mode: 'local', share: null, targets: ['a', 'b'], todo: { file: 't.md', states: en ? ['todo', 'doing', 'hold', 'done'] : ['할일', '진행중', '보류', '완료'], done: en ? 'done' : '완료', dueKey: en ? 'due' : '기한', sinceKey: en ? 'since' : '대기' },
      inventory: { file: 'i.md', warnDays: 30, waitDays: 14 }, artifacts: { file: 'l.md' }, agents: { repos: [] }, ...over };
    const S = c.todo ? c.todo.states : [], P = en ? 'project' : '프로젝트', A = en ? 'added' : '등록', D = en ? 'done' : '완료';
    const td = (l, archived = false) => ({ ...parseTodoLine(l, { states: S, done: S[3], dueKey: en ? 'due' : '기한', sinceKey: en ? 'since' : '대기' }, NOW), archived });
    const iv = (l, x = {}) => ({ ...parseInventoryLine(l), flags: [], liveInfo: null, ...x });
    const K = en ? 'kind' : '종류', X = en ? 'expires' : '만료';
    const a = { name: 'a', artifacts: [{ title: 'new </script>', url: 'https://e.example/1', project: 'P1', date: '2026-03-01' }, { title: 'old', url: 'https://e.example/2', project: '', date: '2026-01-01' }, { title: 'bad', url: 'javascript:alert(1)', date: '2026-03-01' }],
      todos: [td(`- [${S[1]}] left — right — ${P}:P1 · ${c.todo ? c.todo.dueKey : 'x'}:2026-03-10`), td(`- [${S[0]}] soon — ${P}:p1 · ${c.todo ? c.todo.dueKey : 'x'}:2026-03-18`), td(`- [${S[0]}] later — ${c.todo ? c.todo.dueKey : 'x'}:2026-03-19 · ${A}:2026-01-01`),
        td(`- [${S[2]}] waiting — ${P}:p2 · ${c.todo ? c.todo.sinceKey : 'x'}:2026-02-01`), td(`- [${S[3]}] sun — ${D}:2026-03-08`, true), td(`- [${S[3]}] mon — ${D}:2026-03-09`), td(`- [${S[0]}] archived open`, true)],
      inventory: [iv(`- fine — ${K}:x · live:task:fine · ${P}:P1`, { liveInfo: { last: '2026-03-11T09:00:00' } }), iv(`- broken — ${K}:x · live:task:broken`, { flags: [{ code: 'stale', level: 'alert', days: 9 }] }), iv(`- unread — ${K}:x · live:task:unread`),
        iv(`- cloudy — ${K}:${en ? 'cloud schedule' : '클라우드예약'}`), iv(`- token — ${K}:key · ${X}:2026-03-21`, { flags: [{ code: 'soon', level: 'warn', days: 99 }] }), iv(`- vendor — ${K}:x · live:task:\\V\\x`)] };
    const b = { name: 'b', artifacts: [{ title: 'dup', url: 'https://e.example/1', project: '', date: '2026-03-02' }], todos: [td(`- [${S[1]}] b one — ${P}:p3`)], inventory: [] };
    const teams = [{ name: 'P1', key: 'p1', global: false, agents: [{ name: 'dev', description: 'Writes the code. More', model: 'opus', effort: '' }] }, { name: '', key: '', global: true, agents: [] }];
    const pc = { unrecorded: { tasks: [{ task: { name: 'lost' }, flags: [{ code: 'failed', level: 'alert' }] }], hooks: [{ id: 'h' }] } };
    return { cfg: c, tabs: [a, b], teams, pc };
  };
  const view = { projects: [{ name: 'p1', alias: 'One', desc: 'first' }], pinned: ['https://e.example/2'], newDays: 14, staleDays: 3 };
  const shape = (m, v = view, x = {}) => shapeOverview({ ...m, view: v, now: NOW, stamp: NOW + ' 10:00', detail: 'file:///x.html', key: 'kb', judgeTodo, todoField: tf, ...x });
  for (const lang of ['ko', 'en']) {
    const d = shape(mk(lang)), r = aggregate(d, '');
    ok(r.kpi.open === 5 && r.kpi.projects === 2 && r.kpi.states.map(s => s[1]).join() === '2,2,1', lang + ' overview: open todos by state (archived left out) ' + JSON.stringify(r.kpi));
    ok(r.jobs.map(j => j.title + ':' + j.status).join() === 'broken:bad,unread:unk,fine:ok,cloudy:note', lang + ' overview: job states — unread is never called fine: ' + r.jobs.map(j => j.title + ':' + j.status).join());
    ok(r.care.map(x => x.code + ':' + x.days).join() === 'aOver:-1,aJob:null,aJob:null,aDue:7,aExpire:10,aWait:38,aUnrec:2', lang + ' overview: attention order, dates judged today: ' + r.care.map(x => x.code + ':' + x.days).join());
    const p = r.projects[0];
    ok(p.name === 'P1' && p.alias === 'One' && p.desc === 'first' && p.open === 2 && p.jobs === 1 && p.agents === 1 && p.now === 'left — right' && p.due === -1, lang + ' overview: project card joins names in any case ' + JSON.stringify(p));
    ok(r.loose && r.loose.open === 1 && r.projects.every(x => x.name) && r.projects.find(x => x.name === 'p2').desc === '', lang + ' overview: todos without a project get their own card, no invented description');
    ok(r.weeks[6].n === 1 && r.weeks[7].n === 1, lang + ' overview: a week starts on Monday');
    ok(r.pinned.map(a => a.title).join() === 'old' && r.fresh.map(a => a.url).join() === 'https://e.example/1', lang + ' overview: pinned, new, one entry per address, https only');
    const fb = aggregate(d, 'b');
    ok(fb.kpi.open === 1 && fb.jobs.length === 0 && fb.groups.length === 2 && fb.teams.length === 1, lang + ' overview: filter by folder');
    const html = buildOverviewHtml(d, BASE_CSS, ['size', [['m', 'a']]]);
    ok((html.match(/<script/g) || []).length === 3 && (html.match(/<\/script/g) || []).length === 3 && !/<link\b|@import|\bsrc=|url\(/i.test(html) && !html.includes('javascript:') && !/href="https?:/.test(html), lang + ' overview page: self-contained, data cannot close the script');
    ok(html.includes(`<html lang="${lang}">`) && html.includes(OT[lang].care), lang + ' overview page language');
  }
  // 쓰지 않는 기능은 구획이 없다
  const bare = { ...mk('ko', { inventory: null, artifacts: { outputsDir: 'o' }, agents: null }), teams: null, pc: null };
  bare.tabs = [{ ...bare.tabs[0], name: 'kb' }];
  const bh = buildOverviewHtml(shape(bare), '', ['size', []]);
  ok(bh.includes('id="b-projects"') && !/id="b-(jobs|arts|teams)"/.test(bh) && !bh.includes('id="groups"'), 'unused features leave no section, one folder has no filter');
  ok(!hasOverview({ todo: null, inventory: null, agents: null, artifacts: { outputsDir: 'x' } }), 'records-only knowledge base has no overview');
  // 공유 — 오래된 PC·직원 합치기·가린 구획
  const m = mk('ko', { mode: 'shared', share: { common: 'common' } });
  const ag = (d, n = 'dev') => [{ name: 'P1', key: 'p1', global: false, agents: [{ name: n, description: d, model: '', effort: '' }] }];
  m.tabs = [{ ...m.tabs[0], generatedAt: '2026-03-11 09:00', teams: ag('mine description'), pc: { unrecorded: { tasks: null, hooks: null } } }, { ...m.tabs[1], inventory: [m.tabs[0].inventory[0]], generatedAt: '2026-03-05 09:00', teams: [...ag('older description'), ...ag('only on b', 'ops')], pc: null }, { name: 'common', todos: [], inventory: [], artifacts: [], pc: null, teams: null }];
  const sd = shape(m, view, { me: 'a', pc: null, teams: null }), sr = aggregate(sd, '');
  ok(sr.care.some(x => x.code === 'aStale' && x.days === 6) && !sr.care.some(x => x.code === 'aUnrec') && sr.jobs.find(j => j.g === 'b').status === 'old', 'shared overview: a PC not updated lately is flagged, a withheld section stays out');
  ok(sr.kpi.agents === 2 && sd.agents.find(a => a.name === 'dev').full === 'mine description' && sd.agents.find(a => a.name === 'dev').gs.join() === 'a,b' && aggregate(sd, 'a').kpi.agents === 1, 'shared overview: agents merged by name, this PC first');

  // 설정 명령과 build
  const R = path.join(tmp, 'ov'), cf = path.join(R, '.claude', 'kb-dashboard.json');
  fs.mkdirSync(path.dirname(cf), { recursive: true });
  const base = { lang: 'ko', targets: [], types: ['note'], todo: { file: 'todo.md', states: ['할일', '완료'], done: '완료' }, artifacts: { file: 'art.md' }, keep: 1 };
  fs.writeFileSync(cf, JSON.stringify(base));
  fs.writeFileSync(path.join(R, 'todo.md'), '---\ntype: todo\n---\n- [할일] one — 프로젝트:p\n');
  fs.writeFileSync(path.join(R, 'art.md'), '---\ntype: artifact\n---\n- page — URL:https://e.example/p · 등록:2026-01-01\n');
  const list = () => fs.readdirSync(R, { recursive: true }).map(String).sort().join();
  const before = list(), outF = path.join(tmp, 'ov-out', 'kb.html');
  const b = build({ root: R, out: outF, noProbe: true });
  ok(b.overview === path.join(tmp, 'ov-out', 'kb-overview.html') && isFile(b.overview) && isFile(outF) && list() === before && /^OVERVIEW .*projects=1 /m.test(b.text) && /^NODESC p$/m.test(b.text), 'build makes both pages without new keys and adds no file to the repository: ' + b.text);
  ok(fs.readFileSync(outF, 'utf8').includes('-overview.html"') && fs.readFileSync(b.overview, 'utf8').includes(pathToFileURL(outF).href), 'local pages link to each other');
  throws(() => pin({ root: R, url: 'http://e.example/p' }), 'pin takes https only');
  throws(() => pin({ root: R, url: 'https://e.example/none' }), 'pin needs a recorded address');
  ok(pin({ root: R, url: 'https://e.example/p' }).text.startsWith('OK ') && pin({ root: R, url: 'https://e.example/p' }).text.startsWith('SAME '), 'pin once');
  projectInfo({ root: R, name: 'P', desc: 'text', alias: 'x' }); projectInfo({ root: R, name: 'p', alias: '' });
  const j = JSON.parse(readText(cf));
  ok(j.keep === 1 && j.overview.pinned.length === 1 && JSON.stringify(j.overview.projects) === '{"P":{"desc":"text"}}', 'project keeps other keys and one entry per name: ' + JSON.stringify(j.overview));
  pin({ root: R, url: 'https://e.example/p', off: true }); projectInfo({ root: R, name: 'p', desc: '' });
  ok(JSON.stringify(JSON.parse(readText(cf))) === JSON.stringify(base), 'removing the last value leaves the config as it was');
  for (const bad of [[], { projects: [] }, { projects: { a: 'x' } }, { pinned: 'x' }, { newDays: '3' }]) { fs.writeFileSync(cf, JSON.stringify({ ...base, overview: bad })); throws(() => loadConfig(R), 'bad overview config: ' + JSON.stringify(bad)); }
}

// 공유 모드 검사 — 걸러내기·실패 구분은 git 없이, 동기화는 임시 폴더의 bare 저장소와 두 클론으로 본다. git이 없으면 false.
function shareChecks({ ok, throws, tmp }) {
  const cls = [['fatal: Authentication failed for \'https://github.com/x/y.git/\'', 'auth'],
    ['fatal: unable to access \'https://github.com/x/y.git/\': Could not resolve host: github.com', 'network'],
    [' ! [rejected]        main -> main (fetch first)', 'conflict'],
    ['ssh: connect to host github.com port 22: Connection timed out\nPlease make sure you have the correct access rights', 'network'],
    ['git@github.com: Permission denied (publickey).', 'auth'], ['CONFLICT (content): Merge conflict in dashboard/index.html', 'conflict'],
    ['fatal: bad object', 'other'], ['remote: Repository not found.', 'auth'], ['error: RPC failed; curl 56', 'network']];
  ok(cls.every(([e, k]) => classifyGit(e, false) === k) && classifyGit('', true) === 'network', 'git failures are classified');
  ok(validPcName('회사pc') && validPcName('home-pc') && !validPcName('a/b') && !validPcName('.x') && !validPcName('') && !validPcName('x.') && !validPcName('x'.repeat(41)), 'PC name rule');
  const input = {
    target: { name: 'a', records: [{ id: 'r1', path: 'a/x.md', type: 'note', title: 't', project: '', tags: [], updated: '2026-01-01', html: '<p>BODY-TEXT</p>', truncated: false }],
      todos: [], artifacts: [], outputs: [{ title: 'o', date: '2026-01-01', path: 'a/out/o.html', href: 'file:///C:/Users/someone/x.html', record: null }], inventory: [], warnings: [] },
    live: { host: 'h', probeOk: true, probeWhy: '', unrecorded: { tasks: [{ task: { name: 't1', exe: 'C:\\Tools\\run.exe', args: '--key value', last: '', next: '' }, flags: [] }], hooks: [] },
      snapshot: { env: ['MY_TOKEN_NAME'], run: [], startup: [], mcp: [], plugins: [], marketplaces: [], channel: '', pluginHooks: [],
        worktrees: [{ repo: 'D:/work/app', path: 'D:/work/app/.claude/worktrees/wt1', branch: 'x', last: '2026-01-01' }] }, counts: {} },
    teams: null,
  };
  const sn = sanitize(input, ['env']);
  const sj = JSON.stringify(sn);
  ok(!sj.includes('BODY-TEXT') && !sj.includes('file:///') && !sj.includes('Tools') && !sj.includes('D:/work') && !sj.includes('--key')
    && sn.live.snapshot.env === null && sn.live.snapshot.worktrees[0].path === 'app/wt1' && sn.live.unrecorded.tasks[0].task.exe === 'run.exe', 'sanitize drops bodies, local links and absolute paths');
  ok(input.target.records[0].html === '<p>BODY-TEXT</p>', 'sanitize leaves its input alone');
  ok(redact({ a: ['host.internal.example'] }, ['internal\\.example']).a[0] === 'host.▒▒', 'redact replaces matches');
  throws(() => { try { redact({}, ['(']); } catch (e) { throw new Fail(e.message); } }, 'bad redact pattern rejected');
  const sec = scanSecrets({ x: ['ghp_' + 'a'.repeat(36), 'password: hunter2hunter2', '-----BEGIN RSA PRIVATE KEY-----', '위치:비밀번호 관리자', '토큰 만료 2027-01-01'] });
  ok(sec.map(s => s.where).join() === 'x[0],x[1],x[2]' && !JSON.stringify(sec).includes('hunter2'), 'secret-like values found by place, not value');
  const vroot = path.join(tmp, 'share-cfg');
  const vw = obj => { fs.mkdirSync(path.join(vroot, '.claude'), { recursive: true }); fs.writeFileSync(path.join(vroot, '.claude', 'kb-dashboard.json'), JSON.stringify({ lang: 'ko', targets: [], types: ['note'], ...obj })); };
  vw({ mode: 'cloud' }); throws(() => loadConfig(vroot), 'unknown mode rejected');
  vw({ share: [] }); throws(() => loadConfig(vroot), 'share must be an object');
  vw({ mode: 'shared', share: { dir: 'a/b' } }); throws(() => loadConfig(vroot), 'share.dir must be a plain folder');
  vw({}); ok(loadConfig(vroot).mode === 'local' && loadConfig(vroot).share === null, 'no mode means local');

  if (!runGit(tmp, ['--version']).ok) return false;
  const R = path.join(tmp, 'share');
  fs.mkdirSync(R, { recursive: true });
  const G = (dir, ...args) => { const r = runGit(dir, args); if (!r.ok) throw new Fail(`selftest git failed: git ${args.join(' ')} — ${r.err.trim().split('\n').pop()}`, 1); return r.out; };
  const origin = path.join(R, 'origin.git'), A = path.join(R, 'A'), B = path.join(R, 'B');
  G(R, 'init', '-q', '--bare', 'origin.git');
  G(origin, 'symbolic-ref', 'HEAD', 'refs/heads/main');
  const setup = d => { for (const [k, v] of [['user.name', 'selftest'], ['user.email', 'selftest@example.invalid'], ['commit.gpgsign', 'false'], ['core.autocrlf', 'false'], ['core.hooksPath', path.join(R, 'no-hooks')]]) G(d, 'config', k, v); };
  const wf = (d, rel, text) => { const f = path.join(d, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
  const rd = (d, rel) => fs.readFileSync(path.join(d, rel), 'utf8');
  G(R, 'clone', '-q', '-c', 'core.autocrlf=false', origin, A); setup(A); G(A, 'symbolic-ref', 'HEAD', 'refs/heads/main');
  const scfg = { title: 'share', lang: 'ko', targets: ['a', 'b', 'common'], types: ['note'], todo: { file: 'todo.md', states: ['할일', '진행중', '보류', '완료'], done: '완료' }, mode: 'shared', share: { common: 'common' } };
  wf(A, '.claude/kb-dashboard.json', JSON.stringify(scfg));
  for (const d of ['a', 'b', 'common']) { wf(A, `${d}/n.md`, `---\ntype: note\n---\n# ${d} note\n\nBODY-${d}-TEXT\n`); wf(A, `${d}/todo.md`, `---\ntype: todo\n---\n- [할일] ${d}-task — 등록:2026-01-01\n`); }
  G(A, 'add', '-A'); G(A, 'commit', '-q', '-m', 'init'); G(A, 'push', '-q', '-u', 'origin', 'HEAD');
  G(R, 'clone', '-q', '-c', 'core.autocrlf=false', origin, B); setup(B);
  // 등록
  ok(pcAdd({ root: A, name: 'pc-a', dir: 'a', kind: 'personal' }).text.startsWith('OK pc pc-a dir=a'), 'pc-add registers');
  pcAdd({ root: B, name: 'pc-b', dir: 'b', kind: 'work' });
  ok(getPcName(A) === 'pc-a' && getPcName(B) === 'pc-b', 'PC name kept in each clone\'s git config');
  throws(() => pcAdd({ root: A, name: 'pc-x', dir: 'a', kind: 'work' }), 'one folder per PC');
  throws(() => pcAdd({ root: A, name: 'pc-x', dir: 'common', kind: 'work' }), 'common folder is not a PC folder');
  throws(() => pcAdd({ root: A, name: 'pc-x', dir: 'dashboard', kind: 'work' }), 'dashboard folder is not a PC folder');
  throws(() => pcAdd({ root: A, name: 'pc-x', dir: 'missing', kind: 'work' }), 'missing folder rejected');
  throws(() => pcAdd({ root: A, name: 'pc-a', dir: 'a', kind: 'personal', host: 'other-host' }), 'another host cannot take a name without --takeover');
  ok(pcAdd({ root: A, name: 'pc-a', dir: 'a', kind: 'personal', host: 'other-host', takeover: true }).text.includes('host=other-host'), 'takeover');
  pcAdd({ root: A, name: 'pc-a', dir: 'a', kind: 'personal', takeover: true });
  // 첫 PC
  const b1 = build({ root: A, noProbe: true });
  ok(b1.sync === 'pushed' && b1.code === 0, 'first PC publishes: ' + b1.text);
  ok(!JSON.parse(rd(A, 'dashboard/pcs/pc-a.json')).skills && JSON.parse(shareCheck({ root: A, noProbe: true }).text).hide.includes('skills'), 'skills stay on this PC until it opts in');
  throws(() => pcAdd({ root: A, name: 'pc-a', dir: 'a', kind: 'personal', show: 'env' }), '--show accepts only opt-in sections');
  const h1 = rd(A, 'dashboard/index.html');
  ok(h1.includes('data-t="pc-a"') && h1.includes('data-t="common"') && !h1.includes('BODY-a-TEXT') && !h1.includes('BODY-common-TEXT'), 'shared page: PC tab and common tab, no note text');
  ok((h1.match(/<script/g) || []).length === 1 && !/<link\b|@import|\bsrc=|url\(/i.test(h1)
    && [...h1.matchAll(/href="([^"]*)"/g)].every(m => /^(https?:\/\/|\.\.\/)/.test(m[1])), 'shared page: self-contained, links are http(s) or repository-relative');
  ok(b1.overview && !isInside(b1.overview, A) && G(A, 'status', '--porcelain').trim() === '' && !h1.includes('-overview.html') && !h1.includes('file:///'), 'shared overview is outside the repository, and the committed page does not link to it');
  pcAdd({ root: A, name: 'pc-a', dir: 'a', kind: 'personal', show: 'skills' });
  // 두 번째 PC가 이어서
  const b2 = build({ root: B, noProbe: true });
  ok(b2.sync === 'pushed', 'second PC publishes: ' + b2.text);
  ok(rd(B, 'dashboard/index.html').includes('data-t="pc-a"') && rd(B, 'dashboard/index.html').includes('data-t="pc-b"'), 'both PC tabs after the second push');
  ok(G(B, 'log', '-1', '--format=%s').startsWith('dashboard: update from pc-b ('), 'commit message names the PC');
  // 다른 폴더 기록 연결 여부
  const lh = path.join(R, 'home');
  wf(lh, '.claude/rules/kb.md', `- KB: \`${A}\`\n`);
  ok(linkState(A, lh) && !linkState(B, lh) && !linkState(path.join(R, 'no'), lh), 'link state reads the global rules for this path only');
  const lt = (n, link) => ({ name: n, records: [], todos: [], artifacts: [], outputs: [], inventory: [], warnings: [], pc: null, teams: null, link, generatedAt: '2026-01-01 00:00' });
  const lp = l => buildHtml([lt('x', l), lt('y', false)], loadConfig(A), '2026-01-01 00:00');
  ok(lp(true).includes(T.ko.linkOn) && lp(true).includes(T.ko.linkOff) && !lp(false).includes(T.ko.linkOff), 'link state is shown only when some PC is connected');
  // 경합 — A가 올리기 직전에 B가 먼저 올린다
  wf(A, 'a/todo.md', rd(A, 'a/todo.md') + '- [할일] a-second — 등록:2026-01-02\n'); G(A, 'commit', '-q', '-am', 'a todo');
  const race = buildShared({ root: A, noProbe: true, beforePush: () => {
    wf(B, 'b/todo.md', rd(B, 'b/todo.md') + '- [할일] b-second — 등록:2026-01-02\n'); G(B, 'commit', '-q', '-am', 'b todo');
    const rb = build({ root: B, noProbe: true });
    ok(rb.sync === 'pushed', 'racing PC publishes first: ' + rb.text);
  } });
  ok(race.sync === 'pushed', 'rejected push recovers by rebase and rebuild: ' + race.text);
  const stA = G(A, 'status', '--porcelain').trim();
  const rbDir = path.resolve(A, G(A, 'rev-parse', '--git-path', 'rebase-merge').trim());
  ok(stA === '' && !fs.existsSync(rbDir), 'no rebase left behind, clean tree: ' + stA);
  const h3 = rd(A, 'dashboard/index.html');
  ok(h3.includes('data-t="pc-a"') && h3.includes('data-t="pc-b"') && h3.includes('b-second') && h3.includes('a-second'), 'merged page carries both PCs\' latest data');
  // 커밋 안 된 기록이 있으면 올리지 않는다
  wf(A, 'a/n.md', rd(A, 'a/n.md') + 'more\n');
  const d1 = build({ root: A, noProbe: true });
  ok(d1.sync === 'skipped:dirty' && d1.code === 3 && d1.text.includes('DIRTY a/n.md') && isFile(path.join(A, 'dashboard/index.html')), 'dirty tree: page built, not pushed');
  G(A, 'checkout', '--', 'a/n.md');
  // 원격에 닿지 못하면 실패를 알리고 로컬 결과물은 남긴다
  G(A, 'remote', 'set-url', 'origin', path.join(R, 'nope.git'));
  const f1 = build({ root: A, noProbe: true });
  ok(f1.sync.startsWith('failed:') && f1.code === 3 && /^SYNC /m.test(f1.text) && JSON.parse(rd(A, 'dashboard/pcs/pc-a.json')).generatedAt, 'unreachable remote: failure reported, local files kept: ' + f1.text.split('\n').pop());
  G(A, 'remote', 'set-url', 'origin', origin);
  // 비밀 값 꼴이 있으면 아무것도 쓰지 않는다
  wf(B, 'b/todo.md', rd(B, 'b/todo.md') + `- [할일] key ghp_${'Z'.repeat(36)} — 등록:2026-01-03\n`); G(B, 'commit', '-q', '-am', 'oops');
  const before = rd(B, 'dashboard/pcs/pc-b.json');
  let code4 = false;
  try { build({ root: B, noProbe: true }); } catch (e) { code4 = e instanceof Fail && e.code === 4 && !e.message.includes('ZZZZ'); }
  ok(code4 && rd(B, 'dashboard/pcs/pc-b.json') === before, 'secret-like value stops the publish and writes nothing');
  wf(B, '.claude/kb-dashboard.json', JSON.stringify({ ...scfg, share: { common: 'common', redact: ['ghp_[A-Za-z0-9]+'] } })); G(B, 'commit', '-q', '-am', 'redact');
  const r2 = build({ root: B, noProbe: true });
  ok(r2.sync === 'pushed' && rd(B, 'dashboard/pcs/pc-b.json').includes('▒▒') && !rd(B, 'dashboard/pcs/pc-b.json').includes('ZZZZ'), 'share.redact masks before publishing');
  wf(B, '.claude/kb-dashboard.json', JSON.stringify({ ...scfg, overview: { projects: { hush: { desc: 'QUIET-NAME plan' } } }, share: { common: 'common', redact: ['ghp_[A-Za-z0-9]+', 'quiet-name'] } }));
  wf(B, 'b/todo.md', rd(B, 'b/todo.md') + '- [할일] about QUIET-NAME — 프로젝트:hush\n'); G(B, 'commit', '-q', '-am', 'hush');
  const oh = fs.readFileSync(build({ root: B, noProbe: true }).overview, 'utf8');
  ok(oh.includes('▒▒ plan') && oh.includes('about ▒▒') && !/quiet-name/i.test(oh) && !oh.includes('ZZZZ') && !oh.includes('BODY-'), 'overview: redacted text and descriptions stay redacted, no note text');
  // 자리 잡기
  fs.mkdirSync(path.join(A, 'c2'));
  pcAdd({ root: A, name: 'pc-c', dir: 'c2', kind: 'work', placeholder: true });
  ok(JSON.parse(rd(A, 'dashboard/pcs/pc-c.json')).host === '' && getPcName(A) === 'pc-a', 'placeholder holds a name without claiming this clone');
  ok(buildShared({ root: A, noProbe: true, noSync: true }).sync === 'skipped:no-sync' && rd(A, 'dashboard/index.html').includes('data-t="pc-c"')
    && rd(A, 'dashboard/index.html').includes(T.ko.pcNever), 'placeholder tab says it has not published yet');
  // 로컬 페이지는 공유 모드에서도 그대로
  const lo = path.join(tmp, 'share-local.html');
  ok(build({ root: A, local: true, out: lo, noProbe: true }).text.startsWith('OK ') && !isFile(path.join(tmp, 'share-local-overview.html')) && fs.readFileSync(lo, 'utf8').includes('BODY-a-TEXT'), 'build --local keeps the full local page');
  const pj = JSON.parse(rd(A, 'dashboard/pcs/pc-a.json'));
  ok(pj.skills.some(s => s.call === '/mine') && pj.skills.find(s => s.call === '/leaky').description === '' && !JSON.stringify(pj.skills).includes('abcdefghij') && !JSON.stringify(pj).includes('BODY-SECRET-PROMPT')
    && rd(A, 'dashboard/index.html').includes('data-v="sk"'), 'shared: skills published, a secret-like description is left empty instead of stopping everything');
  const sc = JSON.parse(shareCheck({ root: A, noProbe: true }).text);
  ok(sc.sections && sc.review && Array.isArray(sc.secrets) && sc.pc === 'pc-a', 'share-check reports sections, strings to review and secrets');
  return true;
}

// ---------- selftest: 임시 폴더에 픽스처를 만들고 지운다(대상 저장소에 쓰지 않는다) ----------
export function selftest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-dashboard-'));
  const realState = process.env.KB_DASHBOARD_HOME;
  process.env.KB_DASHBOARD_HOME = path.join(tmp, 'state-0'); // 이 PC의 repos.json·watch.json을 읽지 않는다
  testHome = path.join(tmp, 'skill-home'); // 이 PC의 실제 스킬을 읽지 않는다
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
    w('b/artifacts.md', '---\ntype: artifact\n---\n- lost link — 용도:x\n');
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
    // 제목 안의 「 — 」 — 첫 「키:값」 앞에서만 나눈다
    for (const [body, title, nf] of [['A — B — project:x · 기한:2999-01-01', 'A — B', 2], ['A — B · C — project:x', 'A — B · C', 1], ['A — B — C — project:x', 'A — B — C', 1],
      ['A — project:x · note:a — why:b', 'A', 2], ['A — memo', 'A', 1], ['A — memo · project:x · note:a — why:b', 'A', 3], ['A — https://e.example/x — project:x', 'A — https://e.example/x', 1], ['A', 'A', 0]]) {
      const x = parseTodoLine('- [할일] ' + body, tc);
      ok(x.title === title && x.fields.length === nf, 'title cut: ' + body + ' => ' + JSON.stringify(x));
    }
    ok(parseArtifactLine('- A — B — URL:https://e.example/1 · 등록:2026-01-01').title === 'A — B' && parseArtifactLine('- no url — 용도:x') === null, 'artifact title may contain a dash');
    ok(parseInventoryLine('- A — B — 종류:만료 · 만료:2026-01-01').title === 'A — B', 'inventory title may contain a dash');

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
    ok(targets[1].warnings.some(x => x.why === 'badArt' && x.detail.startsWith('lost link')), 'artifact line without a URL is reported');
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
    ok(/ inventory=3 alerts=\d+ unrecorded=2 skills=\d+$/m.test(ib.text), 'build reports inventory counts: ' + ib.text);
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
    // hook 식별 — 한 스크립트가 여러 이벤트에, 한 자리에 스크립트 둘
    const hc = f => ({ type: 'command', command: `node "C:/tools/${f}" --token SECRET-VALUE-123` });
    const hookHome = (dir, hooks) => { fs.mkdirSync(path.join(dir, '.claude'), { recursive: true }); fs.writeFileSync(path.join(dir, '.claude', 'settings.json'), JSON.stringify({ hooks })); return readClaude(root, dir); };
    const hk = hookHome(path.join(tmp, 'home-hooks'), { SessionStart: [{ matcher: 's', hooks: [hc('guard.mjs'), hc('board.mjs')] }], PreToolUse: [{ matcher: 'Agent', hooks: [hc('guard.mjs')] }], Stop: [{ hooks: [hc('guard.mjs')] }] });
    const judge = (claude, ...lives) => {
      const inventory = lives.map(l => parseInventoryLine(`- h — 종류:hook · PC:PCX · 실물:${l}`));
      const r = applyAssessment([{ inventory }], ic, { ...fakeLive, claude: { ...fakeLive.claude, ...claude } });
      return { un: r.unrecorded.hooks.map(h => h.id).join(), flags: inventory.map(i => i.flags.map(f => f.code).join('+')).join() };
    };
    const j0 = judge(hk);
    ok(j0.un === 'hook:user#guard.mjs,hook:user#board.mjs', 'unrecorded hooks: one line per script: ' + j0.un);
    ok(judge(hk, 'hook:user#guard.mjs').un === 'hook:user#board.mjs', 'one line covers every event of a script, not the other script in the same slot');
    const j2 = judge(hk, 'hook:user/Stop/*');
    ok(j2.un === 'hook:user#board.mjs' && j2.flags === '', 'an event line with a single script covers that script: ' + j2.un);
    const j3 = judge(hk, 'hook:user/SessionStart/s');
    ok(j3.un === 'hook:user#guard.mjs' && j3.flags === 'shared', 'an event line shared by two scripts stays valid and is pointed out: ' + JSON.stringify(j3));
    ok(judge(hk, 'hook:user/SessionStart/s', 'hook:user#guard.mjs', 'hook:user#board.mjs').flags === ',,', 'no notice once each script has its own line');
    ok(judge(hk, 'hook:user#gone.mjs').flags === 'missing' && judge(hk, 'hook:user/Stop/x').flags === 'missing', 'a hook that is gone is still reported');
    ok(judge(hk, 'hook:user/SessionStart/s#board.mjs').un === 'hook:user#guard.mjs', 'event and script together');
    const same = hookHome(path.join(tmp, 'home-same'), { Stop: [{ hooks: [hc('a/run.mjs')] }], SessionStart: [{ hooks: [hc('b/run.mjs')] }] });
    ok(judge(same).un === 'hook:user/Stop/*#run.mjs,hook:user/SessionStart/*#run.mjs' && judge(same, 'hook:user#run.mjs').flags === 'sameName', 'two tools with one file name are told apart by event');
    ok(!/tools|SECRET/.test(JSON.stringify([hk, same])), 'hook paths and arguments never leave readClaude');
    // 종류 묶음 — 띄어쓰기 차이는 한 묶음
    const kp = buildHtml([{ ...collect(root, ic)[0], inventory: ['- a — 종류:예약작업', '- b — 종류:예약 작업'].map(l => ({ ...parseInventoryLine(l), flags: [] })) }], ic, '2026-01-01 00:00');
    ok(kp.includes('<h3 class="sec">예약작업 <span class="n">2</span></h3>') && !kp.includes('<h3 class="sec">예약 작업'), 'kinds that differ only in spacing share a group');
    // 할일 — 임박·확인 경과
    const td = (l, c = {}) => parseTodoLine(l, { states: ['할일', '완료'], done: '완료', dueKey: '기한', ...c }, '2026-01-20');
    ok(td('- [할일] a — 기한:2026-01-27').dueIn === 7 && td('- [할일] a — 기한:2026-01-28').dueIn === null && td('- [할일] a — 기한:2026-01-19').dueIn === null
      && td('- [완료] a — 기한:2026-01-21').dueIn === null && td('- [할일] a — 기한:2026-01-22', { soonDays: 1 }).dueIn === null, 'due soon');
    ok(td('- [할일] a — 현황:x · 확인:2026-01-10 진척 없음').checkedDays === 10, 'days since the last check');
    // set-todo
    const tcf = { ...ic, todo: { file: 'set.md', states: ['할일', '진행중', '보류', '완료'], done: '완료', dueKey: '기한' } };
    const st = a => setTodo({ root, cfg: tcf, target: 'a', ...a }).status;
    {
      const df = path.join(root, 'a', 'dash.md');
      fs.writeFileSync(df, '---\ntype: todo\nupdated: 2026-01-01\n---\n\n- [할일] left — right — 프로젝트:x · 등록:2026-01-01\n');
      const dcf = { ...tcf, todo: { ...tcf.todo, file: 'dash.md' } };
      const r = setTodo({ root, cfg: dcf, target: 'a', title: 'left — right', project: 'x', state: '진행중' });
      const got = fs.readFileSync(df, 'utf8');
      ok(r.status === 'UPDATED' && got.includes('- [진행중] left — right — 프로젝트:x · 등록:2026-01-01\n') && got.split('left').length === 2, 'set-todo finds a title with a dash instead of adding a second line');
      fs.rmSync(df);
    }
    const setLines = () => fs.readFileSync(path.join(root, 'a/set.md'), 'utf8').split(/\r?\n/).filter(l => l.startsWith('- '));
    ok(st({ title: '초안', project: 'blog', state: '진행중', note: '목차' }) === 'ADDED' && new RegExp('^- \\[진행중\\] 초안 — 프로젝트:blog · 등록:' + today() + ' · 현황:목차$').test(setLines()[0]), 'set-todo adds a line: ' + setLines()[0]);
    fs.writeFileSync(path.join(root, 'a/set.md'), '---\r\ntype: 할일\r\nupdated: 2020-01-01\r\n---\r\n<!-- - [할일] 초안 — 예시 -->\r\n- [진행중] 초안 — 프로젝트:blog · 등록:2026-01-01 · 메모 한 줄 · 현황:목차 · 이어진 값 · 2026-01-05 확인:옛 것 · 2026-01-06 확인:또\r\n- [할일] 초안 — 프로젝트:site · 등록:2026-01-02');
    ok(st({ title: '초안', project: 'blog', checked: '진척 없음', existing: true }) === 'UPDATED', 'set-todo updates');
    ok(setLines()[0] === `- [진행중] 초안 — 프로젝트:blog · 등록:2026-01-01 · 메모 한 줄 · 현황:목차 · 이어진 값 · 확인:${today()} 진척 없음`, 'one check note per line, old ones folded in: ' + setLines()[0]);
    st({ title: '초안', project: 'blog', state: '완료', note: '발행' });
    ok(setLines()[0] === `- [완료] 초안 — 프로젝트:blog · 등록:2026-01-01 · 메모 한 줄 · 현황:발행 · 확인:${today()} 진척 없음 · 완료:${today()}`, 'done gets a date, the note is replaced in place: ' + setLines()[0]);
    ok(st({ title: '초안', project: 'blog', state: '완료' }) === 'SAME', 'set-todo is repeatable');
    st({ title: '초안', project: 'blog', state: '보류' });
    ok(!setLines()[0].includes('완료:') && setLines()[1] === '- [할일] 초안 — 프로젝트:site · 등록:2026-01-02', 'reopening drops the done date, other lines stay');
    const setRaw = fs.readFileSync(path.join(root, 'a/set.md'), 'utf8');
    ok(setRaw.includes(`updated: ${today()}\r\n`) && !/[^\r]\n/.test(setRaw) && setRaw.includes('<!-- - [할일] 초안 — 예시 -->'), 'line endings and comments kept, updated refreshed');
    throws(() => st({ title: '초안', state: '진행중' }), 'two lines with one title: refuses to guess');
    throws(() => st({ title: '없는 것', checked: 'x', existing: true }), '--existing never adds');
    throws(() => st({ title: 'x', state: '몰라' }), 'unknown state rejected');
    fs.rmSync(path.join(root, 'a/set.md'));
    ok(Object.keys(TK.ko).sort().join() === Object.keys(TK.en).sort().join(), 'todo key tables match');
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
    ok(/ agents=3 teams=2 skills=\d+$/m.test(ab.text) && /^REPOS .*no-such-repo/m.test(ab.text), 'build reports agent counts and the repository it could not find: ' + ab.text);
    // 저장소 위치 — 같은 설정, 경로가 다른 두 PC
    const prevKb = process.env.KB_DASHBOARD_HOME;
    process.env.KB_DASHBOARD_HOME = path.join(tmp, 'state-b');
    try {
      const pcB = path.join(tmp, 'pcB', 'app');
      fs.mkdirSync(path.join(pcB, '.claude', 'agents'), { recursive: true });
      fs.writeFileSync(path.join(pcB, '.claude', 'agents', 'z.md'), '---\nname: z-agent\n---\n');
      w('.claude/kb-dashboard.json', JSON.stringify({ ...icfg, inventory: { file: 'inv.md', repos: ['Q:/elsewhere/app'] }, agents: { repos: ['Q:/elsewhere/app', 'lib'] } }));
      const names = () => gatherAgents(root, loadConfig(root), fh).flatMap(x => x.agents.map(a => a.name));
      ok(!names().includes('z-agent') && JSON.parse(check({ root }).text).missingRepos.join() === 'app,lib', 'check names repositories that are not on this PC');
      reposCmd({ root, set: 'app=' + pcB });
      const rj = JSON.parse(reposCmd({ root, absent: 'lib' }).text);
      ok(names().includes('z-agent') && rj.missing.length === 0 && rj.configured.length === 1, 'repos.json: a moved repository is found by name, an absent one is not reported');
      throws(() => reposCmd({ root, set: 'x=relative/path' }), 'repos --set needs an existing absolute folder');
      w('.claude/kb-dashboard.json', JSON.stringify({ ...icfg, agents: { repos: [teamA] } }));
      ok(names().includes('x-agent'), 'an absolute path that exists still works without repos.json');
    } finally { if (prevKb == null) delete process.env.KB_DASHBOARD_HOME; else process.env.KB_DASHBOARD_HOME = prevKb; }
    const ah = fs.readFileSync(outFile, 'utf8');
    const agView = ah.slice(ah.indexOf('<div class="view" data-v="ag"'), ah.indexOf('<div class="view" data-v="art"'));
    ok(agView.includes('x-agent') && agView.includes('does y') && agView.includes('g-agent') && agView.includes(T.ko.agGlobal), 'agents view: repo team and global team');
    ok(agView.includes('팀 회차') && !agView.includes('IP 알림'), 'agents view: only lines with a matching project field are bound');
    ok(!ah.includes('BODY-SECRET-PROMPT') && (ah.match(/<script/g) || []).length === 1 && !/<link\b|@import|\bsrc=|url\(/i.test(ah), 'agents page: no agent body, still self-contained');
    throws(() => { w('.claude/kb-dashboard.json', JSON.stringify({ ...icfg, agents: [] })); loadConfig(root); }, 'agents must be an object');
    ok(Object.keys(IK.ko).sort().join() === Object.keys(IK.en).sort().join(), 'inventory key tables match');
    skillChecks({ ok, throws, tmp }); // 뒤의 공유 검사가 여기서 만든 스킬을 함께 올린다
    overviewChecks({ ok, throws, tmp });
    const gitRan = shareChecks({ ok, throws, tmp });
    return `selftest OK (${n} checks${gitRan ? '' : ', share sync checks skipped: git not found'})`;
  } finally {
    testHome = null;
    if (realState == null) delete process.env.KB_DASHBOARD_HOME; else process.env.KB_DASHBOARD_HOME = realState;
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
    if (['open', 'json', 'local', 'placeholder', 'takeover', 'existing'].includes(k)) o[k] = true;
    else if (k === 'no-probe') o.noProbe = true;
    else if (k === 'no-sync') o.noSync = true;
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
  if (cmd === 'build') return build({ root: needRoot(), config: o.config, out: o.out, json: o.json, open: o.open, noProbe: o.noProbe, local: o.local, noSync: o.noSync });
  if (cmd === 'mode') return modeCmd({ root: needRoot(), config: o.config, set: o.set, common: o.common, dir: o.dir }).text;
  if (cmd === 'pc-add') return pcAdd({ root: needRoot(), config: o.config, name: o.name, dir: o.dir, kind: o.kind, hide: o.hide, show: o.show, placeholder: o.placeholder, takeover: o.takeover }).text;
  if (cmd === 'share-check') return shareCheck({ root: needRoot(), config: o.config, noProbe: o.noProbe }).text;
  if (cmd === 'check') return check({ root: needRoot(), config: o.config }).text;
  if (cmd === 'inventory') return inventoryReport({ root: needRoot(), config: o.config, json: o.json }).text;
  if (cmd === 'repos') return reposCmd({ root: needRoot(), config: o.config, set: o.set, absent: o.absent, unset: o.unset }).text;
  if (cmd === 'set-todo') {
    const root = needRoot();
    const r = setTodo({ root, cfg: loadConfig(root, o.config), target: o.target, title: o.title, project: o.project, state: o.state, note: o.note, checked: o.checked, due: o.due, existing: o.existing });
    return `${r.status} ${r.file}`;
  }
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
  if (cmd === 'pin' || cmd === 'unpin') return pin({ root: needRoot(), config: o.config, url: o.url, off: cmd === 'unpin' }).text;
  if (cmd === 'project') return projectInfo({ root: needRoot(), config: o.config, name: o.name, desc: o.desc, alias: o.alias }).text;
  if (cmd === 'skill') return skillOrigin({ root: needRoot(), config: o.config, name: o.name, origin: o.origin }).text;
  if (cmd === 'watch-on') return watchOn(needRoot()).text;
  if (cmd === 'watch-off') return watchOff(needRoot()).text;
  if (cmd === 'watch-status') return watchStatus().text;
  fail('usage: node kb-dashboard.mjs <build|check|inventory|add-artifact|add-inventory|set-todo|pin|unpin|project|skill|repos|mode|pc-add|share-check|watch|watch-on|watch-off|watch-status|selftest> --root <repository> [--config <file>] [--out <file>] [--open] [--json] [--no-probe] [--local] [--no-sync]');
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    const out = main();
    if (out && typeof out === 'object') { console.log(out.text); if (out.code) process.exitCode = out.code; }
    else if (out) console.log(out);
  } catch (e) {
    if (process.argv[2] === 'watch') process.exit(0);
    if (e instanceof Fail) { console.error(e.message); process.exit(e.code); }
    throw e;
  }
}
