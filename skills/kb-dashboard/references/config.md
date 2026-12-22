# kb-dashboard 설정

설정 파일은 `<저장소>/.claude/kb-dashboard.json` 하나다. 커밋해서 그 저장소를 쓰는 PC가 함께 쓴다. 스크립트(`<SKILL_DIR>/scripts/kb-dashboard.mjs`)는 이 파일만 믿는다 — 저장소 `CLAUDE.md`의 표를 고쳤으면 이 파일도 함께 고친다.

## 키

| 키 | 필수 | 기본값 | 뜻 |
|---|---|---|---|
| `lang` | 예 | — | 화면 문구 언어. `ko` 또는 `en` |
| `targets` | 예 | — | 탭이 되는 폴더(저장소 루트 기준). **실제로 있는 폴더만** 탭이 된다(PC마다 체크아웃이 달라도 같은 설정을 쓴다). 빈 배열이면 저장소 루트 하나가 대상이다. 공유 모드에서는 등록된 PC의 폴더와 `share.common`이 앞에 더해진다 |
| `types` | 예 | — | 기록 타입 목록. frontmatter `type:` 값이 이 안에 있어야 목록에 오른다. 화면의 「기록」은 이 순서로 묶인다 |
| `title` | 아니오 | 저장소 폴더명 | 페이지 제목 |
| `tipType` | 아니오 | 없음 | `types` 중 「팁」 화면으로 따로 모을 타입. 없으면 팁 화면을 만들지 않는다 |
| `todo.file` | `todo`를 쓰면 예 | — | 대상 폴더 안의 할일 파일 이름 |
| `todo.states` | `todo`를 쓰면 예 | — | 상태어 목록(화면 순서). 줄 형식은 `- [상태] 제목 — 키:값 · 키:값` |
| `todo.done` | 아니오 | 없음 | 끝난 상태어. 이 상태는 접어서 보이고 기한 경과로 치지 않는다 |
| `todo.active` | 아니오 | `states`의 둘째 | 홈 「진행 중」 카드에 올릴 상태어 |
| `todo.dueKey` | 아니오 | 없음 | 기한 필드 이름. 값의 `YYYY-MM-DD`가 오늘보다 앞이면 기한 경과 |
| `todo.soonDays` | 아니오 | `7` | 기한이 이 일수 안이면 임박으로 강조하고 홈에 모아 보인다 |
| `todo.checkDays` | 아니오 | `30` | 할일 줄의 `확인` 날짜가 이 일수 이상 지났으면 강조한다(`확인`이 없는 줄은 표시하지 않는다) |
| `todo.archiveDir` | 아니오 | 없음 | 끝난 할일을 옮겨 두는 폴더. 안의 줄은 「보관」으로 접어 보인다 |
| `todo.sinceKey` | 아니오 | 없음 | 외부 회신 대기 시작일로 읽을 필드 이름(예: `대기`). 값의 `YYYY-MM-DD`부터 경과 일수를 칩에 붙인다 |
| `todo.waitDays` | 아니오 | `14` | 대기 경과가 이 일수 이상이면 칩을 강조한다 |
| `inventory.file` | `inventory`를 쓰면 예 | — | 대상 폴더 안의 인벤토리 파일 이름. 줄 형식은 아래 「인벤토리 줄 형식」 |
| `inventory.warnDays` | 아니오 | `30` | 만료·종료·해제 날짜가 이 일수 안이면 임박 |
| `inventory.waitDays` | 아니오 | `14` | 인벤토리 줄의 대기 경과가 이 일수 이상이면 강조 |
| `inventory.ignore` | 아니오 | `[]` | 「미기록」에서 뺄 작업 이름·hook 식별자 |
| `inventory.repos` | 아니오 | `[]` | 남은 작업 트리를 볼 저장소 — 이름 또는 절대 경로(아래 「저장소 위치」). 지식 베이스 저장소 자신은 늘 본다 |
| `inventory.probe` | 아니오 | `true` | `false`면 실물을 읽지 않고 기록만 보인다 |
| `agents.repos` | 아니오 | `[]` | 「직원」 화면에 올릴 저장소 — 이름 또는 절대 경로(아래 「저장소 위치」). `agents`를 두면 지식 베이스 저장소 자신과 `~/.claude/agents/`는 늘 본다 |
| `artifacts.file` | 아니오 | 없음 | 게시 링크를 한 줄씩 적는 파일 이름(대상 폴더 안) |
| `artifacts.outputsDir` | 아니오 | 없음 | 로컬 산출물 폴더. `.md`는 펼쳐 읽고 `.html`은 파일 링크로 건다. 파일명이 `YYYY-MM-DD-주제`면 날짜를 읽는다 |
| `exclude` | 아니오 | `[]` | 훑지 않을 폴더·파일 **이름**(경로가 아니다). `.git`·`.claude`·`node_modules`는 늘 뺀다 |
| `output` | 아니오 | `~/.claude/kb-dashboard/<저장소 폴더명>.html` | 페이지 경로. **저장소 안이면 거부된다**. 공유 모드에서는 쓰지 않는다(`build --local`일 때만) |
| `mode` | 아니오 | `"local"` | `"shared"`면 공유 모드(아래 「공유 모드」). 그 밖의 값은 설정 오류 |
| `share.dir` | 아니오 | `"dashboard"` | 공유 모드의 결과물 폴더. 저장소 루트 바로 아래의 평범한 폴더 이름 |
| `share.common` | 아니오 | 없음 | PC와 무관한 탭이 되는 폴더 이름. 없으면 공용 탭이 없다 |
| `share.redact` | 아니오 | `[]` | 공유본에 싣기 전에 가릴 정규식 문자열(대소문자 무시). 맞은 부분이 `▒▒`가 된다 |

`todo`·`artifacts`·`inventory`·`agents`를 통째로 빼면 그 화면을 만들지 않는다. `mode`가 `"shared"`가 아니면 `share`는 읽지 않는다.

## 저장소 위치
설정 파일은 모든 PC가 함께 쓰는데 저장소 경로는 PC마다 다르다. 그래서 설정의 `agents.repos`·`inventory.repos`에는 **저장소 이름**(폴더명)을 적고, 이 PC에서의 위치는 커밋되지 않는 `~/.claude/kb-dashboard/repos.json`(환경변수 `KB_DASHBOARD_HOME`이 있으면 그 폴더)에 둔다.

```json
{ "app": "D:/work/app", "old-app": null }
```

- 값은 절대 경로(`~/` 가능), `null`은 "이 PC에는 없다"다 — 없다고 알리지 않는다.
- 설정에 절대 경로가 적혀 있으면 그 폴더를 먼저 쓰고, 이 PC에 없으면 폴더 이름으로 `repos.json`을 찾는다. 절대 경로만 쓰던 설정은 고치지 않아도 된다.
- 둘 다 아니면 건너뛰되 `check`의 `missingRepos`와 `build`의 `REPOS …` 줄로 알린다.
- 손으로 고치지 말고 `repos` 명령을 쓴다. 인수가 없으면 `{ file, repos, configured, missing }` JSON을 낸다.

| 명령 | 하는 일 |
| --- | --- |
| `repos --root R` | 이 PC의 저장소 위치와 찾지 못한 이름 |
| `repos --root R --set <이름>=<경로>` | 위치 등록(있는 폴더만) |
| `repos --root R --absent <이름>` / `--unset <이름>` | 이 PC에 없다고 표시 / 지우기 |

## 할일 줄 형식
`todo.file`의 한 줄이 한 항목이다.

```text
- [<상태>] <제목> — 프로젝트:<이름> · 기한:YYYY-MM-DD · 등록:YYYY-MM-DD · 현황:<마지막으로 한 일> · 확인:YYYY-MM-DD <한 줄> · 완료:YYYY-MM-DD
```

- 상태와 제목만 필수다. `lang`이 `en`이면 `project`·`added`·`status`·`checked`·`done`으로 쓰고, 읽을 때는 두 표기를 모두 받는다. 기한·대기 필드의 이름은 설정(`todo.dueKey`·`todo.sinceKey`)이 정한다.
- `확인`은 실제 저장소와 대조한 날과 결과 한 줄이다. **한 줄에 하나만** 둔다. 날짜를 키 앞에 쓰면(`YYYY-MM-DD 확인:…`) 필드로 읽히지 않고 앞 필드의 값에 붙는다.
- `set-todo` 명령이 이 형식을 지킨다: `set-todo --root R [--target T] --title "<제목>" [--project "<이름>"] [--state <상태>] [--note "<현황>"] [--checked "<한 줄>"] [--due YYYY-MM-DD] [--existing]`. 같은 제목(프로젝트를 주면 프로젝트까지)의 줄이 있으면 고치고, 없으면 더한다. `--existing`이면 더하지 않는다. 같은 제목이 둘 이상이면 추측하지 않고 멈춘다. 끝난 상태로 바꾸면 `완료` 날짜를 붙이고, 되돌리면 뗀다. 출력은 `ADDED`·`UPDATED`·`SAME` + 파일 경로.

## 기록 파일이 갖춰야 할 것
- frontmatter의 `type:`이 `types`에 있어야 한다. `project:`(문자열)·`tags: [a, b]`(한 줄 배열)·`updated: YYYY-MM-DD`는 있으면 쓴다(`updated`가 없으면 파일 수정 시각).
- 제목은 본문의 첫 `# 제목`, 없으면 파일명이다.
- frontmatter가 없거나 `type`이 목록 밖인 `.md`는 화면의 「형식 경고」에 경로만 오른다. 일부러 분류하지 않는 파일이면 `exclude`에 이름을 넣는다.

## 아티팩트 줄 형식
`artifacts.file`의 한 줄이 한 항목이다.

```text
- <제목> — URL:<https 주소> · 용도:<한 줄> · 프로젝트:<이름> · 등록:YYYY-MM-DD
```

- 제목과 필드 사이는 ` — `(em dash 양옆 공백), 필드 사이는 ` · `다. `용도`·`프로젝트`는 생략할 수 있다.
- `lang`이 `en`이면 필드 이름을 `purpose`·`project`·`added`로 쓴다. 읽을 때는 두 표기를 모두 받는다.
- 줄은 `add-artifact` 명령이 쓴다(같은 URL은 두 번 넣지 않고, 파일이 없으면 frontmatter와 함께 만든다).

## 인벤토리 줄 형식
`inventory.file`의 한 줄이 한 항목이다 — 만들어 두고 잊기 쉬운 것(예약 작업·hook·알림 채널·자동 업데이트·클라우드 예약·만료일·임시 조치·지원 종료·회신 대기·환경변수와 비밀 정보의 위치·직접 해야 하는 일).

```text
- <이름> — 종류:<종류> · PC:<호스트명> · 실물:<식별자> · 주기:<주기> · 만료:YYYY-MM-DD · 등록:YYYY-MM-DD · <그 밖의 키:값>
```

| 필드(ko / en) | 필수 | 뜻 |
| --- | --- | --- |
| `종류` / `kind` | 예 | 묶음 라벨(자유 문자열). 이 필드가 없으면 인벤토리 줄이 아니다(「형식 경고」에 오른다) |
| `PC` / `pc` | 아니오 | 그 항목이 있는 PC의 호스트명(대소문자 무시). 없으면 PC와 무관한 항목 |
| `실물` / `live` | 아니오 | `task:<작업 이름>`(루트 밖 작업은 `task:\폴더\이름`) 또는 hook 식별자(아래 표). `PC`가 지금 PC일 때(또는 `PC`가 없을 때)만 실물과 대조한다 |
| `주기` / `every` | 아니오 | `매시`·`매일`·`매주`·`매월`·`N분`·`N시간`·`N일`·`N주`(en `hourly`·`daily`·`weekly`·`monthly`·`Nm`·`Nh`·`Nd`·`Nw`). 그 밖의 값(`로그온`·`부팅`)이거나 없으면 실물의 반복 간격·트리거에서 얻는다 |
| `만료` / `expires` | 아니오 | 만료일. `inventory.warnDays` 안이면 임박, 지나면 경과 |
| `종료` / `ends` | 아니오 | 지원 종료(EOS/EOL)일. 만료와 같은 판정 |
| `해제` / `revert` | 아니오 | 임시 조치의 해제 시점. 날짜가 들어 있으면 만료와 같은 판정, 조건 문장이면 표시만 |
| `대기` / `since` | 아니오 | 외부 회신을 기다리기 시작한 날. `inventory.waitDays` 이상이면 강조 |
| `점검` / `check` | 아니오 | `끔`/`off`면 실물 정보는 보이되 멈춤 판정에서 뺀다(실패가 정상인 작업용) |
| `프로젝트` / `project` | 아니오 | 그 항목이 속한 저장소 폴더명. 「직원」 화면이 같은 이름의 팀 아래에 이 줄을 함께 보인다(대소문자 무시) |
| `등록` / `added` | 예(명령이 넣는다) | 기록한 날 |

hook 식별자(범위는 `user`·`project`·`local`, 매처가 없으면 `*`):

| 꼴 | 가리키는 것 |
| --- | --- |
| `hook:<범위>#<스크립트 파일>` | 그 스크립트가 걸린 **모든 이벤트**. 보통 이것을 쓴다 |
| `hook:<범위>/<이벤트>/<매처>#<스크립트 파일>` | 그 자리의 그 스크립트만. 이름이 같은 다른 스크립트가 있을 때 쓴다 |
| `hook:<범위>/<이벤트>/<매처>` | 그 자리에 걸린 것. 스크립트 파일이 없는 hook(실행 파일·인라인 명령)에 쓴다. 그 자리의 스크립트가 하나면 그 스크립트의 다른 이벤트도 기록된 것으로 본다. 둘 이상이면 「스크립트 N개가 이 자리에 함께 걸림」 주의가 붙는다 — 스크립트마다 줄을 두면 사라진다 |

- **값을 쓰지 않는다** — 토큰·비밀번호·알림 토픽은 이름과 관리 위치만 적는다.
- 구분자는 아티팩트 줄과 같다(` — `, ` · `). 키는 공백·콜론 없이 12자 이하.
- 줄은 `add-inventory` 명령이 쓴다(같은 PC의 같은 `실물` — 없으면 같은 이름 — 은 두 번 넣지 않고, 파일이 없으면 frontmatter `type: 인벤토리`/`inventory`와 제목을 함께 만든다). 인벤토리 파일은 「기록」 목록에 오르지 않는다.

## 실물 대조와 판정
`build`·`inventory`·`watch`가 이 PC의 실물을 **읽기만** 한다.

| 무엇 | 어떻게 | OS |
| --- | --- | --- |
| 예약 작업 · 사용자 환경변수 이름 · 시작 앱 이름 | `scripts/probe.ps1`을 Windows 기본 `%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe`로 실행(pwsh가 사라져도 점검은 산다). 작업 인수는 `-File` 스크립트 경로만 꺼낸다 | Windows |
| hook · 플러그인·마켓 이름 · `autoUpdatesChannel` · MCP 서버 이름 | `~/.claude/settings.json`, `<루트>/.claude/settings.json`·`settings.local.json`, 켜진 플러그인의 `hooks/hooks.json`, `~/.claude.json`·`<루트>/.mcp.json`의 `mcpServers` **키 이름**. hook 명령은 실행 파일·스크립트 파일 이름만 보인다 | 전부 |
| 남은 작업 트리 | `git worktree list` + 마지막 커밋일(지식 베이스 저장소 + `inventory.repos`) | 전부 |

판정(대조 대상: 지금 PC의 `실물:` 줄 + 미기록 사용자 작업):

| 판정 | 수준 | 조건 |
| --- | --- | --- |
| 결과 코드 | 경고 | 마지막 결과가 `0`·`0x41301`(실행 중)·`0x41303`(미실행)·`0x41325`(대기열)이 아니다 |
| N일째 미실행 | 경고 | 주기 P를 알고, 마지막 실행(없으면 `등록`일) 뒤 `max(2×P, 96시간)`이 지났다 |
| 실행 파일·스크립트 없음 | 경고 | 절대 경로(`%변수%`를 편 뒤)인데 파일이 없다 — 실행 별칭도 있는 것으로 본다 |
| 사용 안 함 | 경고 | 작업 상태가 `Disabled` |
| 실물 없음 | 경고 | 기록에 있는데 이 PC에 그 작업·hook이 없다 |
| 버전이 든 경로 | 주의 | 실행 파일이 `\WindowsApps\<이름>_<버전>_…\` 꼴 — 앱이 업데이트되면 경로가 사라진다 |
| N일 경과 / D-N | 경고 / 주의 | `만료`·`종료`·`해제` 날짜가 지났다 / `warnDays` 안이다 |
| 대기 N일 | 주의 | `대기` 날짜에서 `waitDays` 이상 지났다 |
| 스크립트 N개가 이 자리에 함께 걸림 | 주의 | 자리만 적은 hook 줄인데 그 자리에 서로 다른 스크립트가 둘 이상이고, 스크립트별 줄이 다 있지 않다 |
| 이름이 같은 스크립트가 N개 | 주의 | `#<스크립트 파일>`에 맞는 파일이 둘 이상이다 — 자리까지 적어 좁힌다 |

「미기록」은 이 PC에서 사용자가 만든 것으로 보이는 예약 작업(루트 폴더 + 작성자가 `<호스트>\<사용자>`이거나, 작성자가 비었고 실행 파일이 셸·인터프리터)과 `user`·`project`·`local` 범위 hook 중 어느 대상의 인벤토리에도 없는 것이다. hook은 스크립트마다 한 줄로 묶고 걸린 이벤트를 함께 보인다. 종류 묶음은 띄어쓰기 차이를 무시한다. 플러그인 hook은 스냅숏에만 보인다. Windows가 아니면 예약 작업 조회를 건너뛴다.

## 직원 화면
설정에 `agents`가 있으면 만든다. 만들어 둔 서브에이전트가 어느 저장소에 누가 있고 무엇을 하는지 잊지 않으려는 화면이다.

- **읽는 곳**: 지식 베이스 저장소 자신 · `agents.repos`의 저장소 · `~/.claude/agents/`. 각각 `.claude/agents/` 아래 `*.md`를 하위 폴더까지 본다(Claude Code가 읽는 범위와 같다).
- **꺼내는 것**: 머리말의 `name`·`description`(300자까지)·`model`·`effort`. 본문(프롬프트)·`tools`·그 밖의 필드는 꺼내지 않는다. 머리말이 없는 `.md`는 직원이 아니다. `name`이 없으면 파일 이름을 쓴다.
- **팀**: 저장소 하나가 한 팀이고 팀 이름은 저장소 폴더명이다. `~/.claude/agents/`는 「전역」 팀이다.
- **인벤토리 줄 묶기**: 인벤토리 줄에 `프로젝트:<저장소 폴더명>`이 있으면 그 팀 아래에 그 줄이 함께 보인다(그 탭의 인벤토리 줄만). 자동인지 직접 하는 일인지는 그 줄의 `종류`가 말한다 — 스크립트가 나누지 않는다. 등록은 `add-inventory … --field "프로젝트:<폴더명>"`.
- 직원도 묶인 줄도 없는 팀은 보이지 않는다. 직원 파일을 만들거나 고치지 않는다.

## 공유 모드
비공개 git 저장소 하나를 여러 PC가 함께 쓸 때, 모든 PC의 현황을 PC별 탭으로 한 장에 모아 그 저장소에 올린다. 기본은 로컬 모드(설정에 `mode`가 없음)이고, 그때의 동작은 위 그대로다.

```text
.claude/kb-dashboard.json      mode·share 키 (커밋)
dashboard/index.html           합본 페이지 — 생성물, 매번 전부 다시 만든다 (커밋)
dashboard/pcs/<PC 이름>.json   PC 한 대의 등록 정보 + 마지막으로 올린 데이터 — 그 PC만 쓴다 (커밋)
<PC 폴더>/                     PC마다 하나. 이름은 PC 이름과 달라도 된다
<share.common>/                PC와 무관한 것
```

- 이 PC의 이름은 그 클론의 git 설정에 둔다: `git config --local kb-dashboard.pc <이름>`(`pc-add`가 넣는다). 커밋되지 않고 클론마다 따로다.
- **탭** = `pcs/*.json`의 PC(등록한 순서 — 아직 올린 적 없는 PC는 뒤) + 공용 폴더. 각 PC 탭은 그 PC가 **마지막으로 올린 시각**의 데이터다(머리에 시각과 지난 일수가 보인다). 판정(기한 경과·멈춤 의심)도 그 시각의 값이다 — 다른 PC의 실물은 여기서 읽을 수 없다. 공용 탭은 지금 이 PC의 체크아웃에서 훑는다.
- **세션 시작 점검(`watch`)은 동기화하지 않는다.** 올리는 것은 스킬을 부를 때뿐이다.

### PC 데이터 파일 (`dashboard/pcs/<PC 이름>.json`, schema 1)

| 키 | 뜻 |
| --- | --- |
| `schema` | `1` |
| `pc` | PC 이름(파일 이름과 같다). 1~40자, `\ / < > : " \| ? *`·제어 문자 없음, `.`으로 시작하거나 `.`·공백으로 끝나지 않는다 |
| `host` | 그 PC의 호스트명. 같은 이름을 다른 PC가 쓰지 못하게 하는 열쇠다. 빈 문자열이면 **자리만 잡아 둔 것**이고 처음 올리는 PC가 차지한다 |
| `dir` | 그 PC가 맡는 폴더. **한 폴더는 한 PC만** 맡는다 |
| `kind` | `work` 또는 `personal` |
| `hide` | 이 PC가 공유하지 않는 구획(아래 표). 기본 `["env","startup"]` |
| `registered` | 등록한 날 |
| `link` | 이 PC의 다른 폴더 세션이 이 저장소에 기록하도록 연결돼 있는지(`true`/`false` — 전역 `CLAUDE.md`·`rules/*.md`에 이 저장소의 경로가 있는지만 본다). 연결한 PC가 하나라도 있으면 탭 머리에 보인다 |
| `generatedAt` · `target` · `live` · `teams` | 마지막으로 올린 시각과 데이터. 처음 올리기 전에는 없다 |

### 공유본에 싣는 것 · 빼는 것

| 구획 | 공유본 |
| --- | --- |
| 기록 | 경로·타입·제목·프로젝트·태그·수정일만. **본문은 싣지 않는다** — 페이지에서 펼치면 저장소 상대 경로 링크가 나온다 |
| 산출물 | 제목·날짜·경로만(로컬 `file:///` 링크·본문은 뺀다) |
| 할일·아티팩트·인벤토리 줄·형식 경고 | 그대로(이미 커밋된 줄이다) |
| 인벤토리 판정 | 그대로(다른 PC의 멈춘 작업을 보는 것이 이 기능의 목적이다) |
| 미기록 예약 작업 | 이름·실행 파일 **이름**·마지막/다음 실행. 인수·전체 경로는 싣지 않는다 |
| 미기록 hook | 식별자·실행 파일 이름(명령 원문은 없다) |
| 남은 작업 트리 | `<저장소 폴더명>/<작업 트리 폴더명>`·브랜치·마지막 커밋일(절대 경로는 뺀다) |
| 직원 | 이름·설명(300자)·모델·effort |

`hide`에 넣으면 통째로 빠지는 구획:

| 값 | 빠지는 것 | 기본 |
| --- | --- | --- |
| `env` | 사용자 환경변수 이름 | 뺀다 |
| `startup` | 시작 앱·Run 키 이름 | 뺀다 |
| `mcp` | MCP 서버 이름 | 싣는다 |
| `plugins` | 플러그인·마켓·업데이트 채널·플러그인 hook | 싣는다 |
| `worktrees` | 남은 작업 트리 | 싣는다 |
| `unrecorded` | 미기록 예약 작업·hook 이름(개수는 남는다) | 싣는다 |
| `agents` | 직원 화면 전체 | 싣는다 |

- `share.redact`의 정규식을 공유본의 모든 문자열에 적용한다(PC 데이터와 공용 탭 모두).
- 가린 뒤에도 **비밀 값 꼴**이 남으면 아무것도 쓰지 않고 종료 코드 4로 멈춘다. 꼴: GitHub 토큰(`ghp_`·`gho_`·`ghu_`·`ghs_`·`ghr_`·`github_pat_`) · `sk-` 키 · AWS `AKIA` · Slack `xox?-` · `-----BEGIN … PRIVATE KEY-----` · JWT · `password|passwd|pwd|secret|token|api_key|비밀번호|암호|토큰` 뒤 `:`·`=`와 6자 이상. 출력에는 위치와 꼴 이름만 쓴다.
- 공유 모드는 **PC 사이 격리(sparse-checkout)를 대시보드 수준에서 푼다** — 다른 PC의 할일·인벤토리 줄과 기록 제목이 `dashboard/`를 받는 모든 PC에 간다.

### 동기화 순서 (`build`)

1. 점검 — git 최상위·`origin`·업스트림·진행 중인 rebase/merge·sparse-checkout에 결과물 폴더 포함. **결과물 두 파일 밖에 커밋 안 된 변경(추적·미추적)이 있으면 올리지 않는다**(`skipped:dirty`). 고쳐져 있던 두 파일은 HEAD로 되돌린다(곧 다시 만든다).
2. `git pull --rebase` — 충돌 파일이 합본 페이지 **하나뿐**이면 다시 만들어 잇고, 그 밖이면 `rebase --abort` 하고 `failed:conflict`.
3. 이 PC의 데이터 파일과 합본 페이지를 만든다. 1·2가 실패해도 만든다(로컬 결과물을 남긴다).
4. 두 파일만 커밋 — `dashboard: update from <PC> (YYYY-MM-DD HH:MM)`.
5. `git push` — 원격이 앞서 거부되면 2부터 다시(세 번까지).

git은 대화형 입력을 끄고(`GIT_TERMINAL_PROMPT=false`·`GCM_INTERACTIVE=false`) 한 명령 60초 제한으로 부른다. force는 쓰지 않는다. 실패는 메시지로 가른다.

| 종류 | 예 |
| --- | --- |
| `network` | 시간 초과 · 호스트 이름 풀이 실패 · 연결 거부 · `RPC failed` |
| `auth` | 인증 실패 · 사용자 이름을 읽지 못함 · `Permission denied (publickey)` · 403/401 · `Repository not found` |
| `conflict` | 푸시 거부(`[rejected]`·`fetch first`) · 병합 충돌 |
| `setup` | `origin`·업스트림 없음 · sparse-checkout 누락 · git 사용자 정보 없음 |
| `other` | 그 밖 |

출력 첫 줄: `OK <index.html 경로> pcs=<n> records=… … sync=<결과>`(결과 `pushed`·`nochange`·`skipped:dirty`·`skipped:no-sync`·`failed:<종류>`). 실패면 `SYNC <종류> <단계> — <git 마지막 줄>`, dirty면 `DIRTY <경로>`가 이어진다. 종료 코드는 `pushed`·`nochange`·`skipped:no-sync`가 0, 그 밖이 3(페이지는 만들어졌다), 비밀 값이 4(아무것도 쓰지 않았다).

### 명령

| 명령 | 하는 일 |
| --- | --- |
| `build --root R [--open] [--no-probe]` | 로컬 모드: 지금 그대로. 공유 모드: 위 순서 |
| `build … --no-sync` | 공유 모드에서 git을 부르지 않고 만들기만 한다 |
| `build … --local` | 모드와 무관하게 로컬 페이지(본문 포함, 저장소 밖) |
| `mode --root R` | `{ mode, share, pc, pcs }` JSON |
| `mode --root R --set shared [--common <폴더>] [--dir <폴더>]` | 설정에 `mode`·`share`를 쓴다(다른 키는 둔다). git 최상위가 아니면 거부 |
| `mode --root R --set local` | `mode`만 `"local"`로. `share`·`dashboard/`는 둔다 |
| `pc-add --root R --name N --dir D --kind work\|personal [--hide a,b] [--placeholder] [--takeover]` | `pcs/N.json`의 머리를 쓰고 이 클론의 `kb-dashboard.pc`를 N으로 둔다. `--placeholder`는 자리만 잡고 git 설정을 건드리지 않는다. 다른 호스트가 가진 이름은 `--takeover`가 있어야 넘겨받는다 |
| `share-check --root R` | 이 PC가 올릴 데이터를 만들어 보기만 한다. 구획 개수·훑어볼 문자열·비밀 값 위치 JSON |

## PC 폴더와 common
공유 모드에서 기록을 어디에 둘지의 기준이다.

| 어디에 | 무엇 |
| --- | --- |
| 이 PC의 폴더 | 이 PC에서 하는 일(할일), 이 PC에 설치·등록한 것(인벤토리의 `PC:` 줄), 이 PC 환경에서만 맞는 절차·이슈, 이 PC에서 만든 산출물 |
| 공용 폴더 | PC가 바뀌어도 그대로 쓰는 것 — 프롬프트, 범용 절차·참고·팁, `PC:`가 없는 인벤토리 줄(만료일·계정 단위 항목·클라우드 예약) |

- 판정 질문 하나: **"이 PC가 없어져도 이 항목이 그대로 쓸모 있는가?"** 그렇다면 공용 폴더, 아니면 이 PC의 폴더.
- 회사 정보는 예외다 — 회사 PC의 폴더에 둔다(공용 폴더는 모든 PC가 받는다).
- 다른 PC의 폴더에는 쓰지 않는다. 애매하면 묻는다.

### 저장소 CLAUDE.md에 넣을 문단
**이 블록이 정본이다**(kb-init 템플릿의 같은 문단과 뜻이 같아야 한다). `<공용>`은 `share.common`, `<결과물>`은 `share.dir`로 바꿔 넣는다.

```markdown
## PC 폴더와 <공용>

이 저장소는 여러 PC가 함께 쓴다(공유 모드). **PC마다 폴더가 하나**다. 이 PC의 이름은 `git config kb-dashboard.pc`로 읽고, 그 PC의 폴더는 `<결과물>/pcs/<PC 이름>.json`의 `dir`이다. 값이 없으면 이 PC는 아직 등록되지 않은 것이다 — 추측해서 다른 PC의 폴더에 쓰지 않는다.

| 어디에 | 무엇 |
| --- | --- |
| 이 PC의 폴더 | 이 PC에서 하는 일(할일), 이 PC에 설치·등록한 것(인벤토리의 `PC:` 줄), 이 PC 환경에서만 맞는 절차·이슈, 이 PC에서 만든 산출물 |
| `<공용>/` | PC가 바뀌어도 그대로 쓰는 것 — 프롬프트, 범용 절차·참고·팁, `PC:`가 없는 인벤토리 줄(만료일·계정 단위 항목·클라우드 예약) |

- 판정 질문 하나: **"이 PC가 없어져도 이 항목이 그대로 쓸모 있는가?"** 그렇다면 `<공용>/`, 아니면 이 PC의 폴더.
- 회사 정보는 예외다 — 회사 PC의 폴더에 둔다(`<공용>/`은 모든 PC가 받는다).
- 다른 PC의 폴더에는 쓰지 않는다. 애매하면 묻는다.
- 대시보드의 `<결과물>/`에는 모든 PC의 할일·인벤토리 줄과 기록 **제목**이 올라간다(본문은 없다).
```

## 기존 저장소를 공유 모드로 옮기기
1. **대응 표** — 폴더 이름은 그대로 두고 PC 이름만 붙인다(예: `work` → `회사pc`, `home` → `jbs-pc`). 사용자가 표를 확인한 뒤 적용한다.
2. 폴더 이름까지 PC 이름으로 바꾸려면 `git mv <옛> <새>` → 기록 속 옛 경로 문자열을 찾아 몇 건인지 보이고 확인받아 고친다 → `pc-add --name <PC> --dir <새> …`.
3. 한 폴더를 여러 PC가 쓰던 경우: 한 PC만 그 폴더를 맡고, 나머지 PC는 합류 절차(kb-init 「합류」)로 새 폴더를 받는다. 옛 폴더에 남은 그 PC 몫(인벤토리의 `PC:<그 호스트>` 줄, 그 PC에서 진행 중인 할일)을 옮길지 사용자가 정한다 — 옮길 줄을 보이고 확인받는다.
4. PC마다: sparse-checkout을 쓰면 `git sparse-checkout add dashboard`. 다른 폴더 세션이 이 저장소에 기록하는 전역 규칙이 있으면 대상을 그 PC의 폴더로 맞춘다(폴더 이름을 그대로 두면 고칠 것이 없다).

## 공유 모드 끄기 · 지우기
- `mode --root <루트> --set local` — 다음 `build`부터 로컬 페이지로 돌아간다.
- 결과물을 지우려면 `git rm -r dashboard`(사용자 결정) 뒤 설정의 `share` 키를 지운다.
- 각 클론에서 `git config --local --unset kb-dashboard.pc`.

## 세션 시작 점검
`watch` 명령은 상태 파일 `~/.claude/kb-dashboard/watch.json`(`{ "roots": [...], "last": "YYYY-MM-DD" }` — 환경변수 `KB_DASHBOARD_HOME`이 있으면 그 폴더)에 등록한 저장소만, **하루 한 번** 점검한다. 파일이 없거나 오늘 이미 점검했으면 아무것도 출력하지 않는다. 알리는 것: 멈춤 의심(결과 코드·미실행·파일 없음·사용 안 함·실물 없음, 미기록 사용자 작업 포함) · 기한 경과 · 7일 안 만료 · 실물 조회 실패. 미기록·대기는 알리지 않는다. 출력은 `hookSpecificOutput.additionalContext` 한 줄이고, 어떤 오류에도 종료 코드 0이다.

등록은 `watch-on --root <루트>` / 해제는 `watch-off --root <루트>`(비면 파일을 지운다) / 상태는 `watch-status`. 드롭인 사본으로 깔았으면 `~/.claude/settings.json`에 아래 그룹을 기존 배열을 지우지 않고 덧붙인다(`<경로>`는 스킬 폴더 절대 경로, `/` 구분자). 플러그인은 같은 훅을 싣고 있다.

```json
"SessionStart": [{"matcher": "startup|resume|clear", "hooks": [{"type": "command", "command": "node \"<경로>/scripts/kb-dashboard.mjs\" watch", "timeout": 30}]}]
```

## 초안 절차
1. 저장소 `CLAUDE.md`(있으면)에서 분류 표·할일 형식·대상 폴더 규칙을 읽고, 루트의 폴더 구조를 2단계까지 본다. 기록 본문은 읽지 않는다.
2. `lang`을 정한다 — 저장소 `CLAUDE.md`의 `dropin-applied` 줄에 `언어=`가 있으면 그 값, 없으면 `~/.claude/CLAUDE.md`의 같은 줄, 둘 다 없으면 지금 대화 언어.
3. 인벤토리(만들어 두고 잊기 쉬운 자동화·기한의 한 줄 목록)를 둘지 묻는다. 두면 `inventory.file`을 정하고, 할일 파일이 있으면 회신 대기 필드(`todo.sinceKey`)도 함께 묻는다. 분류 표에 그 타입이 없으면 5의 타입 추가 안내와 같다. 여러 저장소에 서브에이전트를 만들어 두었으면 「직원」 화면(`agents.repos`)을 둘지도 함께 묻는다 — 설정에는 저장소 이름을 적고, 이 PC의 경로는 추측하지 않고 받아 `repos --set`으로 등록한다.
4. 초안을 만든다. 분류 표에 없는 폴더(임시 보관·첨부 등)와 분류하지 않는 파일(`CLAUDE.md`·`README.md` 등)은 `exclude` 후보로 올린다. 표에서 읽지 못한 값은 지어내지 말고 묻는다.
5. 초안 JSON을 보여 주고 확인받는다. 저장소에 팁·아티팩트를 둘 자리가 아직 없으면(분류 표에 타입이 없으면) 그 저장소의 규칙대로 **타입을 먼저 추가해야 한다**고 알린다 — 이 스킬이 저장소 규칙을 고치지는 않는다.
6. 저장한 뒤 `node "<SKILL_DIR>/scripts/kb-dashboard.mjs" check --root "<루트>"`를 돌려 `missingTargets`·`warningList`를 보고한다. 커밋은 사용자 결정이다.

## 예시

대상 폴더가 여럿인 저장소:

```json
{
  "title": "notes",
  "lang": "ko",
  "targets": ["home", "work", "common"],
  "types": ["회의", "프로젝트", "이슈", "절차", "프롬프트", "성과", "참고", "팁"],
  "tipType": "팁",
  "todo": { "file": "할일.md", "states": ["할일", "진행중", "보류", "완료"], "done": "완료", "dueKey": "기한", "archiveDir": "보관", "sinceKey": "대기" },
  "artifacts": { "file": "아티팩트.md", "outputsDir": "산출물" },
  "inventory": { "file": "인벤토리.md", "repos": ["app"] },
  "agents": { "repos": ["app"] },
  "exclude": ["임시보관", "CLAUDE.md", "CLAUDE.local.md"],
  "output": null
}
```

공유 모드(PC 폴더 `home`·`work` + 공용 `common`, 등록은 `pc-add`):

```json
{
  "title": "notes",
  "lang": "ko",
  "mode": "shared",
  "share": { "dir": "dashboard", "common": "common", "redact": ["internal\\.example\\.com"] },
  "targets": ["home", "work", "common"],
  "types": ["회의", "프로젝트", "이슈", "절차", "프롬프트", "성과", "참고", "팁"],
  "tipType": "팁",
  "todo": { "file": "할일.md", "states": ["할일", "진행중", "보류", "완료"], "done": "완료", "dueKey": "기한", "archiveDir": "보관" },
  "artifacts": { "file": "아티팩트.md", "outputsDir": "산출물" },
  "inventory": { "file": "인벤토리.md" }
}
```

최소형(루트가 곧 대상, 할일·아티팩트 없음):

```json
{
  "lang": "en",
  "targets": [],
  "types": ["note", "howto", "tip"],
  "tipType": "tip"
}
```
