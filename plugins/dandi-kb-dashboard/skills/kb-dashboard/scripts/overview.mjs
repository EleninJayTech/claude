// overview — 종합 화면. 상세 페이지가 쓰는 탭 자료(공유 모드면 이미 빼고 가린 것)만 받아 한 장으로 줄인다.
// 원칙: 파일을 읽거나 쓰지 않는다(kb-dashboard.mjs가 부른다) · 따로 수집·판정하지 않는다 · 외부 리소스를 싣지 않는다 ·
//       자료는 화면에서 글자로만 넣고 링크는 https만 둔다.
import { dateFlags } from './inventory.mjs';

// ---------- 문구 표 (키 집합은 검사가 대조한다) ----------
export const OT = {
  ko: {
    page: '종합', all: '전체', openN: '열린 할일 {n}건', groups: '보는 범위', detail: '상세 보기', made: '{x}에 만듦', madeOld: '{n}일 전에 만든 화면입니다. 날짜와 상태가 지금과 다를 수 있으니 대시보드를 다시 만드십시오.',
    todayUp: '오늘 갱신', ago: '{n}일 전 갱신', never: '아직 올린 적 없음', shared: '공용 폴더',
    hBad: '무인 작업 {n}개에 이상이 있습니다', hCare: '챙길 것이 {n}건 있습니다', hOk: '지금 챙길 것이 없습니다',
    kProj: '진행 중인 프로젝트', kJobs: '무인 작업', kTeam: '직원', kWeek: '이번 주 완료', uN: '개', uP: '명', uC: '건', lastWeek: '지난주 {n}건', teamsN: '{n}개 팀', weeks: '최근 8주 완료 건수', weekOf: '{d} 주',
    badN: '이상 {n}개', warnN: '주의 {n}개', oldN: '확인 오래됨 {n}개', unkN: '확인 못 함 {n}개', okAll: '이상 없음', none: '없음',
    proj: '프로젝트', noProj: '프로젝트를 적지 않은 할일', now: '지금', noOpen: '열린 할일 없음', cJobs: '무인 {n}', cTeam: '직원 {n}', more: '나머지 {n}개 보기', less: '접기', noProjects: '할일·무인 작업·직원이 있는 프로젝트가 없습니다',
    care: '챙길 것', careMore: '나머지 {n}건은 상세에서 볼 수 있습니다', noCare: '지금 챙길 것이 없습니다',
    aOver: '기한 지남', aDue: '기한', aJob: '무인 작업 이상', aInv: '자동화', aExpire: '만료·종료', aWait: '회신 대기', aStale: '갱신 필요', aUnrec: '미기록',
    late: '{n}일 지남', today: '오늘', left: 'D-{n}', days: '{n}일째', count: '{n}건', daysAgo: '{n}일 전', staleSub: '이 PC에서 대시보드를 다시 만들면 갱신됩니다', unrecT: '기록에 없는 예약 작업·hook', unrecSub: '인벤토리에 등록할지 정하십시오',
    jobs: '무인 작업', cloud: '클라우드', noJobs: '등록된 무인 작업이 없습니다', last: '마지막 실행', sOk: '정상', sOld: '확인 오래됨', sUnk: '확인 못 함', sNote: '실행 여부는 여기서 볼 수 없음', sOff: '점검 안 함',
    failed: '실행 실패', stale: '멈춤', missing: '실물 없음', disabled: '꺼져 있음', noExe: '실행 파일 없음', noScript: '스크립트 없음', versioned: '버전이 든 경로', shared2: '여러 스크립트', sameName: '같은 이름 여럿',
    arts: '아티팩트', pinned: '늘 볼 것', fresh: '이번에 볼 것', noPin: '고정한 것이 없습니다', noFresh: '새로 볼 것이 없습니다', seen: '봤음', seenA: '{x} 봤음으로 표시', unsee: '봤음 {n}개 되돌리기', added: '{x} 등록',
    team: '직원', teamPick: '팀 고르기', global: '전역', teamJobs: '이 팀 저장소의 무인 작업', teamHint: '정의해 둔 목록입니다. 지금 일하는 중인지는 알 수 없습니다.', noTeam: '직원 파일이 없습니다', inherit: '기본값', where: '있는 PC',
    skills: '스킬', o_dandi: '단디', o_own: '직접 추가', o_installed: '설치', skHint: 'Claude가 기본으로 주는 스킬은 뺐습니다. 부르는 쪽과 받은 곳은 상세에서 볼 수 있습니다.', noSkills: '더한 스킬이 없습니다', skPick: '출처 고르기', skOff: '꺼짐',
  },
  en: {
    page: 'Overview', all: 'All', openN: '{n} open todos', groups: 'Scope', detail: 'Open details', made: 'Built {x}', madeOld: 'This page was built {n}d ago. Dates and states may have changed, so rebuild the dashboard.',
    todayUp: 'updated today', ago: 'updated {n}d ago', never: 'never published', shared: 'common folder',
    hBad: 'Unattended jobs with problems: {n}', hCare: 'Needs attention: {n}', hOk: 'Nothing needs attention',
    kProj: 'Projects in progress', kJobs: 'Unattended jobs', kTeam: 'Agents', kWeek: 'Done this week', uN: '', uP: '', uC: '', lastWeek: 'last week {n}', teamsN: 'teams: {n}', weeks: 'Done per week, last 8 weeks', weekOf: 'week of {d}',
    badN: '{n} with problems', warnN: '{n} to check', oldN: '{n} not checked lately', unkN: '{n} could not be checked', okAll: 'no problems', none: 'none',
    proj: 'Projects', noProj: 'Todos without a project', now: 'Now', noOpen: 'No open todos', cJobs: 'jobs {n}', cTeam: 'agents {n}', more: 'Show {n} more', less: 'Show less', noProjects: 'No project has todos, unattended jobs or agents',
    care: 'Needs attention', careMore: '{n} more on the details page', noCare: 'Nothing needs attention',
    aOver: 'Overdue', aDue: 'Due', aJob: 'Job problem', aInv: 'Automation', aExpire: 'Expiry', aWait: 'Waiting for a reply', aStale: 'Out of date', aUnrec: 'Not recorded',
    late: '{n}d late', today: 'today', left: '{n}d left', days: '{n}d', count: '{n}', daysAgo: '{n}d ago', staleSub: 'Rebuild the dashboard on that PC to update it', unrecT: 'Tasks and hooks not in the inventory', unrecSub: 'Decide whether to record them',
    jobs: 'Unattended jobs', cloud: 'Cloud', noJobs: 'No unattended jobs recorded', last: 'Last run', sOk: 'fine', sOld: 'not checked lately', sUnk: 'could not be checked', sNote: 'runs are not visible here', sOff: 'not monitored',
    failed: 'failed', stale: 'stopped', missing: 'not found', disabled: 'disabled', noExe: 'program missing', noScript: 'script missing', versioned: 'version-pinned path', shared2: 'several scripts', sameName: 'same name twice',
    arts: 'Artifacts', pinned: 'Always', fresh: 'New', noPin: 'Nothing pinned', noFresh: 'Nothing new', seen: 'Seen', seenA: 'Mark {x} as seen', unsee: 'Bring back {n} seen', added: 'added {x}',
    team: 'Agents', teamPick: 'Choose a team', global: 'Global', teamJobs: 'Unattended jobs in this repository', teamHint: 'This is the list of defined agents. It does not show whether one is working now.', noTeam: 'No agent files', inherit: 'default', where: 'On',
    skills: 'Skills', o_dandi: 'Dandi', o_own: 'Added by hand', o_installed: 'Installed', skHint: 'Skills that come with Claude are left out. The details page shows who can call each one and where it came from.', noSkills: 'No added skills', skPick: 'Choose an origin', skOff: 'off',
  },
};

const squash = s => String(s || '').toLowerCase().replace(/\s+/g, '');
const dayOf = v => (String(v || '').match(/\d{4}-\d{2}-\d{2}/) || [''])[0];
const DATE_CODES = new Set(['overdue', 'soon', 'waiting']);

// 맡은 일 한 줄 — 첫 문장이나 첫 줄표 앞까지. 너무 짧게 잘리면(약어의 점 등) 자르지 않는다.
export function shortRole(desc) {
  const s = String(desc || '').replace(/\s+/g, ' ').trim();
  const head = s.split(/ [—–] |[.!?。](?= |$)/)[0].trim();
  const r = head.length >= 8 ? head : s;
  return r.length > 90 ? r.slice(0, 89) + '…' : r;
}

// 인벤토리 줄이 무인 작업인가: 'job' | 'cloud' | ''. 「종류」는 자유 문자열이라 실물 식별자를 먼저 본다.
// 하위 폴더의 예약 작업(task:\폴더\이름)은 설치 프로그램이 만든 것이 보통이라 세지 않는다 — 이상이 있으면 「챙길 것」에는 나온다.
export function jobKind(it) {
  if (/^task:/i.test(it.live)) return /^task:\\.*\\/i.test(it.live) ? '' : 'job';
  const k = squash(it.kind);
  if (/클라우드|cloud/.test(k) && /예약|루틴|schedul|routine/.test(k)) return 'cloud';
  return /^(예약작업|scheduledtasks?)$/.test(k) ? 'job' : '';
}

// 재료 → 페이지에 싣는 자료. tabs는 상세 페이지와 같은 것, pc·teams는 로컬 모드의 이 PC 것이다.
// view: { projects: [{ name, alias, desc }], pinned: [url], newDays, staleDays } — 공유 모드면 부르는 쪽이 가려서 넘긴다.
export function shapeOverview({ tabs, cfg, view, pc = null, teams = null, skills = null, me = '', key = '', now, stamp, detail = '', judgeTodo, todoField }) {
  const shared = cfg.mode === 'shared';
  const common = shared && cfg.share ? cfg.share.common : null;
  const DAY = 86400000;
  const until = d => Math.round((Date.parse(d) - Date.parse(now)) / DAY);
  const data = {
    lang: cfg.lang, title: cfg.title, key, today: now, stamp, detail, shared, newDays: view.newDays, staleDays: view.staleDays,
    states: cfg.todo ? cfg.todo.states.filter(s => s !== cfg.todo.done) : [], active: cfg.todo ? cfg.todo.active || cfg.todo.states[1] || cfg.todo.states[0] : '',
    on: { todo: !!cfg.todo, inv: !!cfg.inventory, art: !!(cfg.artifacts && cfg.artifacts.file), team: !!cfg.agents, skills: false },
    info: view.projects, groups: [], todos: [], jobs: [], notes: [], unrec: [], arts: [], agents: [], skills: [],
  };
  const invName = s => String(s || '');
  const addPc = (g, block) => {
    if (!block || !cfg.inventory) return;
    const un = block.unrecorded || {};
    const list = un.tasks || [];
    const n = list.length + (un.hooks || []).length;
    if (n) data.unrec.push({ g, n });
    for (const u of list) { const f = (u.flags || []).find(x => x.level === 'alert'); if (f) data.notes.push({ g, code: 'aJob', title: invName(u.task.name), project: '', why: f.code, days: null, level: 0 }); }
  };
  // 직원은 이름으로 합친다. 같은 직원이 여러 PC에 있으면 이 PC, 그다음 최근에 올린 PC의 설명을 쓴다.
  const addTeams = (g, list) => {
    for (const tm of list || []) for (const a of tm.agents) {
      const team = tm.global ? '' : tm.name;
      const hit = data.agents.find(x => x.team.toLowerCase() === team.toLowerCase() && x.name === a.name);
      if (hit) { if (g != null && !hit.gs.includes(g)) hit.gs.push(g); continue; }
      data.agents.push({ team, name: a.name, role: shortRole(a.description), full: a.description, model: a.model, gs: g == null ? null : [g] });
    }
  };
  // 스킬도 같은 방식으로 합친다. 저장소 스킬은 저장소가 다르면 다른 스킬이다.
  const addSkills = (g, list) => {
    for (const s of list || []) {
      const id = `${s.where}|${s.repo}|${s.call}`.toLowerCase();
      const hit = data.skills.find(x => x.id === id);
      if (hit) { if (g != null && !hit.gs.includes(g)) hit.gs.push(g); continue; }
      data.skills.push({ id, call: s.call, repo: s.repo, origin: s.origin, off: s.who === 'off', role: shortRole(s.description), full: s.description, gs: g == null ? null : [g] });
    }
  };

  for (const tg of tabs) {
    const g = tg.name;
    const isPc = shared && g !== common;
    data.groups.push({ name: g, common: shared && !isPc, never: !!tg.never, age: isPc && dayOf(tg.generatedAt) ? Math.max(0, -until(dayOf(tg.generatedAt))) : null });
    if (cfg.todo) for (const td of tg.todos) {
      const project = todoField(td.fields, 'project');
      if (cfg.todo.done && td.state === cfg.todo.done) { data.todos.push({ g, project, done: dayOf(todoField(td.fields, 'doneOn')) }); continue; }
      if (td.archived) continue;
      const j = judgeTodo(td, cfg.todo, now);
      const due = cfg.todo.dueKey ? dayOf((td.fields.find(f => f[0] === cfg.todo.dueKey) || [])[1]) : '';
      const wait = j.waitDays != null && j.waitDays >= (cfg.todo.waitDays == null ? 14 : cfg.todo.waitDays) ? j.waitDays : null;
      data.todos.push({ g, project, open: true, state: td.state, title: td.title, due, days: due ? until(due) : null, soon: j.overdue || j.dueIn != null, wait, added: dayOf(todoField(td.fields, 'added')) });
    }
    if (cfg.inventory) for (const it of tg.inventory) {
      const live = (it.flags || []).filter(f => !DATE_CODES.has(f.code) && f.level);
      const top = live.find(f => f.level === 'alert') || live[0] || null;
      const off = /^(끔|off)$/i.test(it.check || '');
      const kind = jobKind(it);
      const title = invName(it.title);
      if (kind) data.jobs.push({ g, title, project: it.project || '', every: it.every || '', last: it.liveInfo ? String(it.liveInfo.last || '').replace('T', ' ').slice(0, 16) : '', cloud: kind === 'cloud', why: top ? top.code : '',
        status: kind === 'cloud' ? 'note' : top ? (top.level === 'alert' ? 'bad' : 'warn') : off ? 'off' : it.liveInfo ? 'ok' : 'unk' });
      if (top && kind !== 'cloud') data.notes.push({ g, code: kind ? 'aJob' : 'aInv', title, project: it.project || it.kind, why: top.code, days: null, level: top.level === 'alert' ? 0 : 2 });
      for (const f of dateFlags(it, now, cfg.inventory.warnDays, cfg.inventory.waitDays)) data.notes.push({ g, code: f.code === 'waiting' ? 'aWait' : f.code === 'overdue' ? 'aOver' : 'aExpire', title, project: it.project || it.kind, why: '', days: f.code === 'overdue' ? -f.days : f.days, level: f.code === 'overdue' ? 0 : 1 });
    }
    if (data.on.art) for (const a of tg.artifacts) if (/^https:\/\//i.test(a.url)) data.arts.push({ g, title: a.title, url: a.url, project: a.project || '', date: dayOf(a.date), pin: view.pinned.indexOf(a.url) });
    if (shared) addPc(g, tg.pc);
  }
  if (shared) {
    const order = [...tabs].sort((a, b) => Number(b.name === me) - Number(a.name === me) || String(b.generatedAt || '').localeCompare(String(a.generatedAt || '')));
    for (const tg of order) { addTeams(tg.name, tg.teams); addSkills(tg.name, tg.skills); }
  } else { addPc(null, pc); addTeams(null, teams); addSkills(null, skills); }
  data.on.skills = data.skills.length > 0;
  return data;
}

// ---------- 집계 — Node 검사와 브라우저가 함께 쓴다. 바깥 변수를 쓰지 않는다(글자 그대로 페이지에 들어간다). ----------
export function aggregate(data, pick) {
  const DAY = 86400000;
  const num = d => Math.round(Date.parse(d + 'T00:00:00Z') / DAY);
  const iso = n => new Date(n * DAY).toISOString().slice(0, 10);
  const low = s => String(s || '').toLowerCase();
  const mine = x => !pick || x.g == null || x.g === pick;
  const groups = data.groups.map(g => ({ ...g, open: data.todos.filter(t => t.open && t.g === g.name).length }));
  const ageOf = new Map(groups.map(g => [g.name, g.age]));
  const todos = data.todos.filter(mine), open = todos.filter(t => t.open), done = todos.filter(t => !t.open && t.done);
  const rank = { bad: 0, warn: 1, old: 2, unk: 3, ok: 4, off: 5, note: 6 };
  const jobs = data.jobs.filter(mine).map(j => ({ ...j, age: ageOf.get(j.g), status: j.status === 'ok' && ageOf.get(j.g) > data.staleDays ? 'old' : j.status }))
    .sort((a, b) => rank[a.status] - rank[b.status] || a.title.localeCompare(b.title));
  const care = [
    ...open.filter(t => t.soon).map(t => ({ g: t.g, code: t.days < 0 ? 'aOver' : 'aDue', title: t.title, project: t.project, days: t.days, level: t.days < 0 ? 0 : 1 })),
    ...data.notes.filter(mine),
    ...open.filter(t => t.wait != null).map(t => ({ g: t.g, code: 'aWait', title: t.title, project: t.project, days: t.wait, level: 1 })),
    ...groups.filter(g => (!pick || g.name === pick) && g.age > data.staleDays).map(g => ({ g: g.name, code: 'aStale', title: g.name, project: '', days: g.age, level: 3 })),
    ...data.unrec.filter(mine).map(u => ({ g: u.g, code: 'aUnrec', title: '', project: '', days: u.n, level: 4 })),
  ].sort((a, b) => a.level - b.level);

  const agents = data.agents.filter(a => !pick || a.gs == null || a.gs.includes(pick));
  const teams = [];
  for (const a of agents) {
    let t = teams.find(x => low(x.name) === low(a.team));
    if (!t) { t = { name: a.team, agents: [], gs: [] }; teams.push(t); }
    t.agents.push(a);
    for (const g of a.gs || []) if (!t.gs.includes(g)) t.gs.push(g);
  }
  teams.sort((a, b) => Number(!a.name) - Number(!b.name) || b.agents.length - a.agents.length || a.name.localeCompare(b.name));

  const skills = data.skills.filter(s => !pick || s.gs == null || s.gs.includes(pick)).sort((a, b) => a.call.localeCompare(b.call));
  const origins = ['dandi', 'own', 'installed'].map(o => [o, skills.filter(s => s.origin === o).length]).filter(x => x[1]);

  // 프로젝트 = 열린 할일·무인 작업·직원 중 하나라도 있는 것. 이름은 대소문자를 가리지 않고 묶는다.
  const names = new Map();
  for (const n of [...open.map(t => t.project), ...jobs.map(j => j.project), ...teams.map(t => t.name)]) if (n && !names.has(low(n))) names.set(low(n), n);
  const card = (k, name) => {
    const own = open.filter(t => low(t.project) === k), js = k ? jobs.filter(j => low(j.project) === k) : [], tm = k ? teams.find(t => low(t.name) === k) : null;
    const si = t => (t.state === data.active ? -1 : data.states.indexOf(t.state) < 0 ? 99 : data.states.indexOf(t.state));
    const first = [...own].sort((a, b) => si(a) - si(b) || (a.due || '9').localeCompare(b.due || '9') || (b.added || '').localeCompare(a.added || ''))[0];
    const info = (k && data.info.find(i => low(i.name) === k)) || {};
    const near = own.filter(t => t.soon).map(t => t.days).sort((a, b) => a - b);
    return { name, alias: info.alias || '', desc: info.desc || '', open: own.length, active: own.filter(t => t.state === data.active).length,
      states: data.states.map(s => [s, own.filter(t => t.state === s).length]).filter(x => x[1]), now: first ? first.title : '', due: near.length ? near[0] : null,
      jobs: js.length, bad: js.filter(j => j.status === 'bad').length, agents: tm ? tm.agents.length : 0 };
  };
  const weight = p => p.active * 2 + p.open + p.jobs * 2 + (p.agents ? 2 : 0);
  const projects = [...names].map(([k, n]) => card(k, n)).sort((a, b) => weight(b) - weight(a) || a.name.localeCompare(b.name));
  const loose = open.some(t => !t.project) ? card('', '') : null;

  const today = num(data.today), monday = today - ((new Date(today * DAY).getUTCDay() + 6) % 7);
  const weeks = Array.from({ length: 8 }, (_, i) => { const from = monday - 7 * (7 - i); return { from: iso(from), n: done.filter(t => num(t.done) >= from && num(t.done) < from + 7).length }; });
  const urls = new Set();
  const arts = data.arts.filter(mine).filter(a => !urls.has(a.url) && urls.add(a.url));
  const cnt = s => jobs.filter(j => j.status === s).length;
  return {
    groups, care, projects, loose, jobs, weeks, teams, skills, origins,
    pinned: arts.filter(a => a.pin >= 0).sort((a, b) => a.pin - b.pin),
    fresh: arts.filter(a => a.pin < 0 && a.date && today - num(a.date) < data.newDays).sort((a, b) => b.date.localeCompare(a.date)),
    kpi: { projects: projects.filter(p => p.active).length, open: open.length, states: data.states.map(s => [s, open.filter(t => t.state === s).length]), agents: agents.length, teams: teams.length, skills: skills.length,
      jobs: jobs.length, bad: cnt('bad'), warn: cnt('warn'), old: cnt('old'), unk: cnt('unk'), week: weeks[7].n, last: weeks[6].n },
  };
}

// ---------- 화면 (브라우저에서 돈다 — 글자 그대로 페이지에 들어간다) ----------
/* global document, localStorage */
function client(aggregate) {
  const { data: D, t: T } = JSON.parse(document.getElementById('data').textContent);
  const $ = id => document.getElementById(id);
  const f = (s, n) => String(s).replace(/\{[nxd]\}/, () => String(n));
  const h = (tag, attrs, ...kids) => { // 자료는 늘 글자로만 들어간다
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'onclick') el.addEventListener('click', v); else el.setAttribute(k, v);
    }
    for (const c of kids.flat(9)) if (c != null && c !== false && c !== '') el.append(c);
    return el;
  };
  const icon = id => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); s.setAttribute('class', 'ico'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#i-' + id); s.append(u); return s; };
  const K = 'kbo:' + D.key + ':';
  const load = (k, d) => { try { const v = localStorage.getItem(K + k); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(K + k, v); } catch (e) { /* 저장하지 못해도 이번 화면에는 반영된다 */ } };
  const join = xs => xs.filter(Boolean).join(' · ');
  const md = d => (d ? d.slice(5, 10).replace('-', '.') : '');
  const dday = n => (n < 0 ? f(T.late, -n) : n === 0 ? T.today : f(T.left, n));
  const label = n => { const i = D.info.find(x => x.name.toLowerCase() === String(n).toLowerCase()); return i && i.alias ? i.alias : n; };
  const refocus = box => { const b = box.querySelector('[aria-pressed="true"]'); if (b) b.focus(); };
  const set = (id, ...kids) => { const el = $(id); if (el) el.replaceChildren(...kids.flat(9).filter(Boolean)); };
  const many = D.groups.length > 1;
  let pick = load('group', ''), team = load('team', null), more = false, origin = load('origin', ''), moreSk = false, seen;
  try { seen = new Set(JSON.parse(load('seen', '[]'))); } catch (e) { seen = new Set(); }
  if (!many || !D.groups.some(g => g.name === pick)) pick = '';
  let A;

  function drawGroups() {
    if (!many) return;
    const btn = (v, name, sub, old) => h('button', { type: 'button', class: 'grp', 'aria-pressed': String(v === pick), onclick: () => { pick = v; save('group', v); draw(); refocus($('groups')); } }, h('b', null, name), h('span', { class: old ? 'old' : null }, sub));
    const sub = g => (g.never ? T.never : g.common ? T.shared : g.age != null ? (g.age ? f(T.ago, g.age) : T.todayUp) : D.on.todo ? f(T.openN, g.open) : '');
    set('groups', btn('', T.all, D.on.todo ? f(T.openN, A.groups.reduce((n, g) => n + g.open, 0)) : ''), A.groups.map(g => btn(g.name, g.name, sub(g), g.age > D.staleDays)));
  }
  function drawKpi() {
    const k = A.kpi;
    const tile = (ic, name, v, unit, sub, extra) => h('div', { class: 'kpi' }, h('p', { class: 'kpi-h' }, icon(ic), name), h('p', { class: 'kpi-v' }, String(v), unit && h('small', null, unit)), h('p', { class: 'kpi-s' }, sub), extra);
    const max = Math.max(1, ...A.weeks.map(w => w.n));
    const bars = h('div', { class: 'spark', role: 'img', 'aria-label': T.weeks + ': ' + A.weeks.map(w => f(T.weekOf, md(w.from)) + ' ' + w.n).join(', ') },
      A.weeks.map((w, i) => h('span', { title: f(T.weekOf, md(w.from)) + ': ' + w.n }, h('i', { class: i === 7 ? 'on' : null, style: 'height:' + (w.n ? Math.max(8, Math.round(w.n / max * 100)) : 3) + '%' }))));
    const js = k.bad ? ['bad', f(T.badN, k.bad)] : k.warn ? ['warn', f(T.warnN, k.warn)] : k.old ? ['old', f(T.oldN, k.old)] : k.unk ? ['unk', f(T.unkN, k.unk)] : k.jobs ? ['ok', T.okAll] : null;
    set('kpis', D.on.todo && tile('folder', T.kProj, k.projects, T.uN, join(k.states.filter(s => s[1]).map(s => s[0] + ' ' + s[1])) || T.noOpen),
      D.on.inv && tile('bot', T.kJobs, k.jobs, T.uN, js ? h('span', { class: 'st ' + js[0] }, js[1]) : T.none),
      D.on.team && tile('team', T.kTeam, k.agents, T.uP, f(T.teamsN, k.teams)),
      D.on.skills && tile('skill', T.skills, k.skills, T.uN, join(A.origins.map(o => T['o_' + o[0]] + ' ' + o[1])) || T.none),
      D.on.todo && tile('check', T.kWeek, k.week, T.uC, f(T.lastWeek, k.last), bars));
  }
  function drawCare() {
    const end = x => (x.code === 'aWait' ? f(T.days, x.days) : x.code === 'aStale' ? f(T.daysAgo, x.days) : x.code === 'aUnrec' ? f(T.count, x.days) : x.days == null ? why(x.why) : dday(x.days));
    const LIMIT = 6;
    set('care', A.care.length ? h('ul', null, A.care.slice(0, LIMIT).map(x => {
      const title = x.code === 'aUnrec' ? T.unrecT : x.title;
      const sub = x.code === 'aStale' ? T.staleSub : join([many && x.g, x.code === 'aUnrec' ? T.unrecSub : label(x.project)]);
      return h('li', { class: 'att l' + x.level }, h('div', { class: 'att-t' }, h('span', { class: 'att-k' }, T[x.code]), h('b', { title }, title), h('span', { class: 'sub' }, sub)), h('span', { class: 'att-e' }, end(x)));
    })) : h('p', { class: 'empty' }, T.noCare), A.care.length > LIMIT && h('p', { class: 'sub' }, f(T.careMore, A.care.length - LIMIT)));
    if ($('n-care')) $('n-care').textContent = A.care.length;
  }
  const why = c => T[c === 'shared' ? 'shared2' : c] || c;
  function drawProjects() {
    const LIMIT = 8, all = A.loose ? [...A.projects, { ...A.loose, loose: true }] : A.projects;
    const chip = (ic, text, bad) => h('span', { class: bad ? 'chip bad' : 'chip' }, icon(ic), text);
    set('projects', all.length ? (more ? all : all.slice(0, LIMIT)).map(p => h('article', { class: 'pj' },
      h('div', { class: 'pj-h' }, h('h3', null, p.loose ? T.noProj : p.alias || p.name), p.alias && h('span', { class: 'sub' }, p.name), p.due != null && h('span', { class: p.due < 0 ? 'due late' : 'due' }, dday(p.due))),
      p.desc && h('p', { class: 'pj-d' }, p.desc),
      p.now ? h('p', { class: 'pj-n', title: p.now }, h('b', null, T.now), ' ', p.now) : D.on.todo && h('p', { class: 'pj-n' }, T.noOpen),
      h('div', { class: 'chips' }, p.states.length > 0 && chip('list', p.states.map(s => s[0] + ' ' + s[1]).join(' · ')), p.jobs > 0 && chip('bot', f(T.cJobs, p.jobs), p.bad), p.agents > 0 && chip('team', f(T.cTeam, p.agents))))) : h('p', { class: 'empty' }, T.noProjects));
    if ($('n-projects')) $('n-projects').textContent = A.projects.length;
    const b = $('pj-more');
    if (!b) return;
    b.hidden = all.length <= LIMIT; b.textContent = more ? T.less : f(T.more, all.length - LIMIT); b.setAttribute('aria-expanded', String(more));
  }
  function drawJobs() {
    const key = j => (j.cloud ? '\u0000' : j.g);
    const groups = [...new Set(A.jobs.map(key))].sort((a, b) => Number(a === '\u0000') - Number(b === '\u0000')).map(k => [k, A.jobs.filter(j => key(j) === k)]);
    const S = { ok: T.sOk, old: T.sOld, unk: T.sUnk, note: T.sNote, off: T.sOff };
    set('jobs', groups.length ? groups.map(([k, js]) => {
      const bad = js.filter(j => j.status === 'bad').length, warn = js.filter(j => j.status === 'warn').length, s = js[0].status;
      const age = js[0].age, sum = join([bad ? f(T.badN, bad) : warn ? f(T.warnN, warn) : S[s], k !== '\u0000' && age != null && (age ? f(T.ago, age) : T.todayUp)]);
      return h('section', { class: 'jg' }, h('div', { class: 'jg-h' }, (many || k === '\u0000') && h('h3', null, k === '\u0000' ? T.cloud : k), h('span', { class: 'st ' + s }, sum)),
        h('ul', null, js.map(j => h('li', null, h('span', { class: 'j-t' }, h('b', { title: j.title }, j.title), j.project && h('span', { class: 'sub' }, label(j.project))),
          j.why ? h('span', { class: 'st ' + j.status }, why(j.why)) : j.status !== s && S[j.status] ? h('span', { class: 'st ' + j.status }, S[j.status]) : h('span', { class: 'sub j-e', title: j.every }, j.every),
          h('span', { class: 'sub j-l', title: T.last }, j.last ? md(j.last) + ' ' + j.last.slice(11) : '')))));
    }) : h('p', { class: 'empty' }, T.noJobs));
    if ($('n-jobs')) $('n-jobs').textContent = A.jobs.length;
  }
  function drawArts() {
    if (!$('pinned')) return;
    const link = a => h('a', { class: 'art', href: a.url, target: '_blank', rel: 'noopener noreferrer' }, h('b', null, a.title), h('span', { class: 'sub' }, join([label(a.project), a.pin < 0 && f(T.added, md(a.date))])));
    set('pinned', A.pinned.length ? A.pinned.map(a => h('li', null, link(a))) : h('li', { class: 'empty' }, T.noPin));
    const left = A.fresh.filter(a => !seen.has(a.url)), hid = A.fresh.length - left.length;
    const keep = () => { save('seen', JSON.stringify([...seen])); drawArts(); };
    set('fresh', left.length ? left.slice(0, 6).map(a => h('li', null, link(a), h('button', { type: 'button', class: 'seen', 'aria-label': f(T.seenA, a.title), onclick: () => { seen.add(a.url); keep(); ($('fresh').querySelector('button') || $('unsee')).focus(); } }, icon('check'), T.seen))) : h('li', { class: 'empty' }, T.noFresh));
    $('unsee').hidden = !hid; $('unsee').textContent = f(T.unsee, hid);
    $('unsee').onclick = () => { for (const a of A.fresh) seen.delete(a.url); keep(); const b = $('fresh').querySelector('button'); if (b) b.focus(); };
    $('n-fresh').textContent = left.length;
  }
  function drawTeams() {
    if (!$('team')) return;
    $('n-teams').textContent = A.kpi.agents;
    const cur = A.teams.find(t => t.name === team) || A.teams[0];
    set('tabs', A.teams.length > 1 && A.teams.map(t => h('button', { type: 'button', class: 'tab', 'aria-pressed': String(t === cur), onclick: () => { team = t.name; save('team', team); drawTeams(); refocus($('tabs')); } }, t.name ? label(t.name) : T.global, h('span', null, String(t.agents.length)))));
    if (!cur) { set('team', h('p', { class: 'empty' }, T.noTeam)); return; }
    const js = cur.name ? A.jobs.filter(j => j.project.toLowerCase() === cur.name.toLowerCase()) : [];
    const meta = join([js.length && T.teamJobs + ': ' + [...new Set(js.map(j => j.title))].join(', '), cur.gs.length && T.where + ': ' + cur.gs.join(', ')]);
    set('team', meta && h('p', { class: 'team-s' }, meta),
      h('ul', { class: 'staff' }, cur.agents.map(a => h('li', { title: a.full }, h('div', null, h('b', null, a.name), h('span', { class: 'sub' }, a.role)), h('span', { class: 'mdl' }, a.model || T.inherit)))));
  }
  function drawSkills() {
    if (!$('skills')) return;
    const LIMIT = 12, on = A.origins.some(o => o[0] === origin) ? origin : '';
    const list = A.skills.filter(s => !on || s.origin === on), pcs = D.groups.filter(g => !g.common && !g.never).length;
    $('n-skills').textContent = A.skills.length;
    set('sk-tabs', A.origins.length > 1 && [['', A.skills.length], ...A.origins].map(o => h('button', { type: 'button', class: 'tab', 'aria-pressed': String(o[0] === on), onclick: () => { origin = o[0]; moreSk = false; save('origin', origin); drawSkills(); refocus($('sk-tabs')); } }, o[0] ? T['o_' + o[0]] : T.all, h('span', null, String(o[1])))));
    set('skills', list.length ? h('ul', { class: 'staff' }, (moreSk ? list : list.slice(0, LIMIT)).map(s => h('li', { title: s.full },
      h('div', null, h('b', null, s.call), h('span', { class: 'sub' }, s.role), s.gs && pcs > 1 && h('span', { class: 'sub' }, T.where + ': ' + s.gs.join(', '))), h('span', { class: 'mdl' }, s.off ? T.skOff : s.repo ? label(s.repo) : T['o_' + s.origin])))) : h('p', { class: 'empty' }, T.noSkills));
    const b = $('sk-more');
    b.hidden = list.length <= LIMIT; b.textContent = moreSk ? T.less : f(T.more, list.length - LIMIT); b.setAttribute('aria-expanded', String(moreSk));
  }
  function draw() {
    A = aggregate(D, pick);
    drawGroups(); drawKpi(); drawCare(); drawProjects(); drawJobs(); drawArts(); drawTeams(); drawSkills();
    $('headline').textContent = A.kpi.bad ? f(T.hBad, A.kpi.bad) : A.care.length ? f(T.hCare, A.care.length) : T.hOk;
  }
  const day = new Date(D.today + 'T00:00:00');
  $('today').textContent = new Intl.DateTimeFormat(D.lang, { month: 'long', day: 'numeric', weekday: 'long' }).format(day);
  const n = new Date(), old = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - day) / 86400000);
  if (old >= 1) { $('aged').textContent = f(T.madeOld, old); $('aged').hidden = false; }
  const sizes = [...document.querySelectorAll('.sz')], root = document.documentElement; // 저장 이름은 상세 페이지와 같다 — 한쪽에서 바꾸면 둘 다 바뀐다
  const setSize = k => { root.dataset.fs = k; for (const b of sizes) { const on = b.dataset.fs === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); } };
  setSize(['m', 'l', 'xl'].includes(root.dataset.fs) ? root.dataset.fs : 'l');
  for (const b of sizes) b.addEventListener('click', () => { setSize(b.dataset.fs); try { localStorage.setItem('kbd-fs', b.dataset.fs); } catch (e) { /* 이번 화면에만 반영된다 */ } });
  if ($('pj-more')) $('pj-more').addEventListener('click', () => { more = !more; drawProjects(); });
  if ($('sk-more')) $('sk-more').addEventListener('click', () => { moreSk = !moreSk; drawSkills(); });
  draw();
}

const ICONS = {
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  bot: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c1.8.7 3 2.4 3.5 5.2"/>',
  skill: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
};

// 색·간격·글자 토큰은 상세 페이지의 것(base)을 그대로 쓴다. 여기에는 배치만 둔다.
const CSS = String.raw`
body,h1,h2,h3,p,ul{margin:0;padding:0}ul{list-style:none}b{font-weight:600}
button{cursor:pointer;border:0;background:none;padding:0;text-align:left}
.wrap{max-width:1440px;margin:0 auto;padding:var(--space-6) var(--space-8) var(--space-8);display:grid;gap:var(--space-5)}
.wrap.side{grid-template-columns:216px minmax(0,1fr);align-items:start}
.sub{display:block;font-size:var(--fs-caption);line-height:1.5;color:var(--ink2);font-weight:400}
.empty{padding:var(--space-3) 0;color:var(--ink2);font-size:var(--fs-body-2)}
.n{color:var(--ink2);font-weight:600;font-variant-numeric:tabular-nums}
.top{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-1) var(--space-4);padding-bottom:var(--space-4);border-bottom:1px solid var(--line)}
h1{font-size:var(--fs-title-2);line-height:1.45;font-weight:800;letter-spacing:-.02em}
h1 span{font-weight:500;color:var(--ink2)}
.top .sub{margin-left:auto}
.link{display:inline-flex;align-items:center;min-height:var(--touch);padding:0 var(--space-4);border:1px solid var(--field);border-radius:var(--radius-md);background:var(--surface);color:var(--ink);font-weight:600;text-decoration:none}
.link:hover{border-color:var(--brand);color:var(--brand)}
#aged{grid-column:1/-1;padding:var(--space-3) var(--space-4);border-radius:var(--radius-md);background:var(--warn-soft);color:var(--warn);font-weight:600}
#groups{position:sticky;top:var(--space-4);display:grid;gap:var(--space-1)}
.grp{display:block;min-height:var(--touch);padding:var(--space-2) var(--space-3);border-radius:var(--radius-md);border-left:4px solid transparent}
.grp b{display:block;line-height:1.4}.grp span{display:block;font-size:var(--fs-caption);color:var(--ink2)}.grp .old{color:var(--warn);font-weight:600}.grp .old::before{content:"! "}
.grp:hover{background:var(--surface)}.grp[aria-pressed="true"]{background:var(--brand-soft);border-left-color:var(--brand)}.grp[aria-pressed="true"] b{font-weight:800}
main{min-width:0;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:var(--space-5)}
.head{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:baseline;gap:0 var(--space-3);color:var(--ink2)}
#headline{font-size:var(--fs-title-1);line-height:1.4;font-weight:800;letter-spacing:-.02em;color:var(--ink)}
#kpis{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1px;overflow:hidden;background:var(--line);border:1px solid var(--line);border-radius:var(--radius-lg)}
#kpis:empty{display:none}
.kpi{position:relative;min-width:0;padding:var(--space-4) var(--space-5);background:var(--surface)}
.kpi-h{display:flex;align-items:center;gap:var(--space-2);font-size:var(--fs-body-2);font-weight:600;color:var(--ink2)}
.kpi-v{font-size:var(--fs-display);line-height:1.35;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.kpi-v small{margin-left:2px;font-size:var(--fs-body-2);font-weight:600;color:var(--ink2)}
.kpi-s{font-size:var(--fs-caption);color:var(--ink2)}
.spark{position:absolute;right:var(--space-5);bottom:var(--space-4);display:flex;gap:2px;height:44px}.spark span{display:flex;align-items:flex-end;width:8px}.spark i{width:100%;border-radius:2px 2px 0 0;background:var(--field)}.spark .on{background:var(--brand)}
.box{min-width:0;padding:var(--space-5);background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-lg)}
.box-h{display:flex;align-items:baseline;gap:var(--space-2);margin-bottom:var(--space-3)}
h2{font-size:var(--fs-headline);line-height:1.5;font-weight:800}h3{font-size:var(--fs-body-1);line-height:1.5;font-weight:700}
.c12{grid-column:1/-1}.c8{grid-column:span 8}.c7{grid-column:span 7}.c5{grid-column:span 5}.c4{grid-column:span 4}
.more{min-height:var(--touch);color:var(--brand);font-size:var(--fs-body-2);font-weight:600}.more:hover{text-decoration:underline}
.att{display:flex;align-items:center;gap:var(--space-3);padding:var(--space-3) 0;border-top:1px solid var(--line);--c:var(--ink2);--cs:var(--raised)}.att:first-child{border-top:0;padding-top:0}
.att.l0{--c:var(--err);--cs:var(--err-soft)}.att.l1,.att.l2{--c:var(--warn);--cs:var(--warn-soft)}
.att-t{flex:1;min-width:0}.att-t b{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.att-k{font-size:var(--fs-caption);font-weight:700;color:var(--c)}
.att-e,.due{flex:none;padding:2px var(--space-2);border-radius:var(--radius-sm);background:var(--cs);color:var(--c);font-size:var(--fs-caption);font-weight:700;font-variant-numeric:tabular-nums}
#projects{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 var(--space-6)}
.pj{min-width:0;padding:var(--space-3) 0;border-top:1px solid var(--line)}
.pj-h{display:flex;align-items:baseline;gap:var(--space-2)}.due{margin-left:auto;--c:var(--warn);--cs:var(--warn-soft)}.due.late{--c:var(--err);--cs:var(--err-soft)}
.pj-d{font-size:var(--fs-body-2)}.pj-n{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:var(--fs-caption);color:var(--ink2)}.pj-n b{color:var(--brand)}
.chips{display:flex;flex-wrap:wrap;gap:var(--space-1);margin-top:var(--space-2)}.chips:empty{display:none}
.chip{display:inline-flex;align-items:center;gap:var(--space-1);padding:2px var(--space-2);border-radius:var(--radius-sm);background:var(--raised);font-size:var(--fs-caption);font-weight:500}.chip.bad{background:var(--err-soft);color:var(--err);font-weight:700}
.jg+.jg{margin-top:var(--space-4)}.jg-h{display:flex;flex-wrap:wrap;align-items:center;gap:0 var(--space-2);padding-bottom:var(--space-1);border-bottom:1px solid var(--line)}.jg-h .st{margin-left:auto}
.jg li{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,112px) 88px;align-items:baseline;gap:var(--space-2);padding:6px 0}
.j-t{display:flex;align-items:baseline;gap:var(--space-2);min-width:0}.j-t b{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:var(--fs-body-2)}.j-t .sub{flex:none;max-width:45%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.j-e{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.j-l{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.st{display:inline-flex;align-items:center;gap:6px;font-size:var(--fs-caption);font-weight:700;color:var(--ink2)}
.st::before{content:"";flex:none;width:9px;height:9px;border-radius:50%;background:currentColor}
.st.ok{color:var(--ok)}.st.bad{color:var(--err)}.st.bad::before{border-radius:2px;transform:rotate(45deg)}.st.warn,.st.old{color:var(--warn)}.st.old::before,.st.unk::before{background:none;border:2px solid currentColor}.st.warn::before{border-radius:2px}.st.note::before,.st.off::before{height:2px;border-radius:0}
.arts h3{font-size:var(--fs-body-2);color:var(--ink2)}
#pinned{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-2);margin:var(--space-1) 0 var(--space-5)}
.art{display:block;min-height:var(--touch);padding:var(--space-2) 0;color:var(--ink);text-decoration:none}.art b{display:block;line-height:1.45}.art:hover b{color:var(--brand);text-decoration:underline}
#pinned .art{height:100%;padding:var(--space-3);border:1px solid var(--line);border-radius:var(--radius-md);background:var(--raised)}#pinned .empty{grid-column:1/-1}
#fresh li{display:flex;align-items:center;gap:var(--space-2);border-top:1px solid var(--line)}#fresh li:first-child{border-top:0}#fresh .art{flex:1;min-width:0}
.seen{display:inline-flex;align-items:center;gap:var(--space-1);flex:none;min-height:var(--touch);padding:0 var(--space-3);border-radius:var(--radius-md);color:var(--ink2);font-size:var(--fs-body-2);font-weight:600}.seen:hover{background:var(--raised);color:var(--ink)}
#tabs,#sk-tabs{display:flex;flex-wrap:wrap;gap:var(--space-2);margin-bottom:var(--space-3)}#tabs:empty,#sk-tabs:empty{display:none}
.tab{display:inline-flex;align-items:center;gap:var(--space-2);min-height:var(--touch);padding:0 var(--space-4);border:1px solid var(--field);border-radius:var(--radius-md);font-weight:600}.tab span{font-size:var(--fs-caption);color:var(--ink2)}
.tab:hover{border-color:var(--brand)}.tab[aria-pressed="true"]{background:var(--brand);border-color:var(--brand);color:var(--on-fill);font-weight:800}.tab[aria-pressed="true"] span{color:inherit}
.team-s{margin-bottom:var(--space-2);font-size:var(--fs-body-2)}
.staff{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:0 var(--space-6)}
.staff li{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--space-2);padding:var(--space-2) 0;border-top:1px solid var(--line)}.staff div{min-width:0}
.mdl{flex:none;padding:2px var(--space-2);border-radius:var(--radius-sm);background:var(--raised);font-size:var(--fs-caption);color:var(--ink2);font-weight:600}
.box .hint{margin-top:var(--space-3)}
@media (max-width:1180px){.c8,.c7,.c5,.c4{grid-column:1/-1}}
@media (max-width:860px){.wrap,.wrap.side{grid-template-columns:minmax(0,1fr);padding:var(--space-4)}#groups{position:static;grid-template-columns:repeat(2,minmax(0,1fr))}.grp{background:var(--surface)}main{gap:var(--space-4)}.box{padding:var(--space-4)}.top .sub{margin-left:0;width:100%;order:3}.top .fs{margin-left:auto}#kpis{grid-template-columns:repeat(2,minmax(0,1fr))}#b-care{order:-1}.head,#kpis{order:-2}}
@media (max-width:560px){#projects,#pinned{grid-template-columns:minmax(0,1fr)}.kpi{padding:var(--space-3) var(--space-4)}.spark{position:static;height:28px;margin-top:var(--space-2)}.jg li{grid-template-columns:minmax(0,1fr) minmax(0,auto)}.j-l{display:none}.j-e{max-width:112px}}
`;

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const hasOverview = cfg => !!(cfg.todo || cfg.inventory || cfg.agents || (cfg.artifacts && cfg.artifacts.file));

// base: 상세 페이지와 함께 쓰는 CSS(토큰·글자 크기 단추) · size: 글자 크기 단추의 문구 [묶음 이름, [값, 이름]…]
export function buildOverviewHtml(data, base, size) {
  const t = OT[data.lang];
  const on = data.on;
  const box = (id, title, cls, body, count) => `<section class="box ${cls}" id="b-${id}" aria-labelledby="h-${id}"><div class="box-h"><h2 id="h-${id}">${esc(title)}</h2>${count ? `<span class="n" id="n-${count}"></span>` : ''}</div>${body}</section>`;
  const side = data.groups.length > 1;
  const hasProj = on.todo || on.inv || on.team, hasCare = on.todo || on.inv || data.shared;
  return `<!doctype html>
<html lang="${data.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<title>${esc(data.title)} — ${esc(t.page)}</title>
<style>${base}${CSS}</style>
<script>try{document.documentElement.dataset.fs=localStorage.getItem('kbd-fs')||'l'}catch(e){document.documentElement.dataset.fs='l'}</script>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${v}</g></symbol>`).join('')}</svg>
<div class="wrap${side ? ' side' : ''}">
<header class="top"><h1>${esc(data.title)} <span>${esc(t.page)}</span></h1><p class="sub">${esc(t.made.replace('{x}', data.stamp))}</p><div class="fs" role="group" aria-label="${esc(size[0])}">${size[1].map(([k, l]) => `<button type="button" class="sz" data-fs="${k}" aria-label="${esc(size[0])} ${esc(l)}" title="${esc(l)}" aria-pressed="false">가</button>`).join('')}</div><a class="link" href="${esc(data.detail)}">${esc(t.detail)}</a></header>
<p id="aged" hidden></p>
${side ? `<div id="groups" role="group" aria-label="${esc(t.groups)}"></div>` : ''}
<main>
<div class="head"><p id="headline" role="status"></p><span id="today"></span></div>
<div id="kpis"></div>
${hasProj ? box('projects', t.proj, hasCare ? 'c8' : 'c12', '<div id="projects"></div><button type="button" class="more" id="pj-more" aria-controls="projects" hidden></button>', 'projects') : ''}
${hasCare ? box('care', t.care, hasProj ? 'c4' : 'c12', '<div id="care"></div>', 'care') : ''}
${on.inv ? box('jobs', t.jobs, on.art ? 'c7' : 'c12', '<div id="jobs"></div>', 'jobs') : ''}
${on.art ? box('arts', t.arts, `${on.inv ? 'c5' : 'c12'} arts`, `<h3>${esc(t.pinned)}</h3><ul id="pinned"></ul><h3>${esc(t.fresh)} <span class="n" id="n-fresh"></span></h3><ul id="fresh"></ul><button type="button" class="more" id="unsee" hidden></button>`) : ''}
${on.team ? box('teams', t.team, 'c12', `<div id="tabs" role="group" aria-label="${esc(t.teamPick)}"></div><div id="team"></div><p class="sub hint">${esc(t.teamHint)}</p>`, 'teams') : ''}
${on.skills ? box('skills', t.skills, 'c12', `<div id="sk-tabs" role="group" aria-label="${esc(t.skPick)}"></div><div id="skills"></div><button type="button" class="more" id="sk-more" aria-controls="skills" hidden></button><p class="sub hint">${esc(t.skHint)}</p>`, 'skills') : ''}
</main>
</div>
<script type="application/json" id="data">${JSON.stringify({ data, t }).replace(/</g, '\\u003c')}</script>
<script>(${client})(${aggregate});</script>
</body>
</html>
`;
}
