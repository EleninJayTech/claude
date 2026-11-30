# kb-dashboard 설정

설정 파일은 `<저장소>/.claude/kb-dashboard.json` 하나다. 커밋해서 그 저장소를 쓰는 PC가 함께 쓴다. 스크립트(`<SKILL_DIR>/scripts/kb-dashboard.mjs`)는 이 파일만 믿는다 — 저장소 `CLAUDE.md`의 표를 고쳤으면 이 파일도 함께 고친다.

## 키

| 키 | 필수 | 기본값 | 뜻 |
|---|---|---|---|
| `lang` | 예 | — | 화면 문구 언어. `ko` 또는 `en` |
| `targets` | 예 | — | 탭이 되는 폴더(저장소 루트 기준). **실제로 있는 폴더만** 탭이 된다(PC마다 체크아웃이 달라도 같은 설정을 쓴다). 빈 배열이면 저장소 루트 하나가 대상이다 |
| `types` | 예 | — | 기록 타입 목록. frontmatter `type:` 값이 이 안에 있어야 목록에 오른다. 화면의 「기록」은 이 순서로 묶인다 |
| `title` | 아니오 | 저장소 폴더명 | 페이지 제목 |
| `tipType` | 아니오 | 없음 | `types` 중 「팁」 화면으로 따로 모을 타입. 없으면 팁 화면을 만들지 않는다 |
| `todo.file` | `todo`를 쓰면 예 | — | 대상 폴더 안의 할일 파일 이름 |
| `todo.states` | `todo`를 쓰면 예 | — | 상태어 목록(화면 순서). 줄 형식은 `- [상태] 제목 — 키:값 · 키:값` |
| `todo.done` | 아니오 | 없음 | 끝난 상태어. 이 상태는 접어서 보이고 기한 경과로 치지 않는다 |
| `todo.active` | 아니오 | `states`의 둘째 | 홈 「진행 중」 카드에 올릴 상태어 |
| `todo.dueKey` | 아니오 | 없음 | 기한 필드 이름. 값의 `YYYY-MM-DD`가 오늘보다 앞이면 기한 경과 |
| `todo.archiveDir` | 아니오 | 없음 | 끝난 할일을 옮겨 두는 폴더. 안의 줄은 「보관」으로 접어 보인다 |
| `todo.sinceKey` | 아니오 | 없음 | 외부 회신 대기 시작일로 읽을 필드 이름(예: `대기`). 값의 `YYYY-MM-DD`부터 경과 일수를 칩에 붙인다 |
| `todo.waitDays` | 아니오 | `14` | 대기 경과가 이 일수 이상이면 칩을 강조한다 |
| `inventory.file` | `inventory`를 쓰면 예 | — | 대상 폴더 안의 인벤토리 파일 이름. 줄 형식은 아래 「인벤토리 줄 형식」 |
| `inventory.warnDays` | 아니오 | `30` | 만료·종료·해제 날짜가 이 일수 안이면 임박 |
| `inventory.waitDays` | 아니오 | `14` | 인벤토리 줄의 대기 경과가 이 일수 이상이면 강조 |
| `inventory.ignore` | 아니오 | `[]` | 「미기록」에서 뺄 작업 이름·hook 식별자 |
| `inventory.repos` | 아니오 | `[]` | 남은 작업 트리를 볼 저장소 절대 경로(있는 폴더만 본다). 지식 베이스 저장소 자신은 늘 본다 |
| `inventory.probe` | 아니오 | `true` | `false`면 실물을 읽지 않고 기록만 보인다 |
| `artifacts.file` | 아니오 | 없음 | 게시 링크를 한 줄씩 적는 파일 이름(대상 폴더 안) |
| `artifacts.outputsDir` | 아니오 | 없음 | 로컬 산출물 폴더. `.md`는 펼쳐 읽고 `.html`은 파일 링크로 건다. 파일명이 `YYYY-MM-DD-주제`면 날짜를 읽는다 |
| `exclude` | 아니오 | `[]` | 훑지 않을 폴더·파일 **이름**(경로가 아니다). `.git`·`.claude`·`node_modules`는 늘 뺀다 |
| `output` | 아니오 | `~/.claude/kb-dashboard/<저장소 폴더명>.html` | 페이지 경로. **저장소 안이면 거부된다** |

`todo`·`artifacts`·`inventory`를 통째로 빼면 그 화면을 만들지 않는다.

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
| `실물` / `live` | 아니오 | `task:<작업 이름>`(루트 밖 작업은 `task:\폴더\이름`) 또는 `hook:<범위>/<이벤트>/<매처>`(범위 `user`·`project`·`local`, 매처가 없으면 `*`). `PC`가 지금 PC일 때(또는 `PC`가 없을 때)만 실물과 대조한다 |
| `주기` / `every` | 아니오 | `매시`·`매일`·`매주`·`매월`·`N분`·`N시간`·`N일`·`N주`(en `hourly`·`daily`·`weekly`·`monthly`·`Nm`·`Nh`·`Nd`·`Nw`). 그 밖의 값(`로그온`·`부팅`)이거나 없으면 실물의 반복 간격·트리거에서 얻는다 |
| `만료` / `expires` | 아니오 | 만료일. `inventory.warnDays` 안이면 임박, 지나면 경과 |
| `종료` / `ends` | 아니오 | 지원 종료(EOS/EOL)일. 만료와 같은 판정 |
| `해제` / `revert` | 아니오 | 임시 조치의 해제 시점. 날짜가 들어 있으면 만료와 같은 판정, 조건 문장이면 표시만 |
| `대기` / `since` | 아니오 | 외부 회신을 기다리기 시작한 날. `inventory.waitDays` 이상이면 강조 |
| `점검` / `check` | 아니오 | `끔`/`off`면 실물 정보는 보이되 멈춤 판정에서 뺀다(실패가 정상인 작업용) |
| `등록` / `added` | 예(명령이 넣는다) | 기록한 날 |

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

「미기록」은 이 PC에서 사용자가 만든 것으로 보이는 예약 작업(루트 폴더 + 작성자가 `<호스트>\<사용자>`이거나, 작성자가 비었고 실행 파일이 셸·인터프리터)과 `user`·`project`·`local` 범위 hook 중 어느 대상의 인벤토리에도 없는 것이다. 플러그인 hook은 스냅숏에만 보인다. Windows가 아니면 예약 작업 조회를 건너뛴다.

## 세션 시작 점검
`watch` 명령은 상태 파일 `~/.claude/kb-dashboard/watch.json`(`{ "roots": [...], "last": "YYYY-MM-DD" }` — 환경변수 `KB_DASHBOARD_HOME`이 있으면 그 폴더)에 등록한 저장소만, **하루 한 번** 점검한다. 파일이 없거나 오늘 이미 점검했으면 아무것도 출력하지 않는다. 알리는 것: 멈춤 의심(결과 코드·미실행·파일 없음·사용 안 함·실물 없음, 미기록 사용자 작업 포함) · 기한 경과 · 7일 안 만료 · 실물 조회 실패. 미기록·대기는 알리지 않는다. 출력은 `hookSpecificOutput.additionalContext` 한 줄이고, 어떤 오류에도 종료 코드 0이다.

등록은 `watch-on --root <루트>` / 해제는 `watch-off --root <루트>`(비면 파일을 지운다) / 상태는 `watch-status`. 드롭인 사본으로 깔았으면 `~/.claude/settings.json`에 아래 그룹을 기존 배열을 지우지 않고 덧붙인다(`<경로>`는 스킬 폴더 절대 경로, `/` 구분자). 플러그인은 같은 훅을 싣고 있다.

```json
"SessionStart": [{"matcher": "startup|resume|clear", "hooks": [{"type": "command", "command": "node \"<경로>/scripts/kb-dashboard.mjs\" watch", "timeout": 30}]}]
```

## 초안 절차
1. 저장소 `CLAUDE.md`(있으면)에서 분류 표·할일 형식·대상 폴더 규칙을 읽고, 루트의 폴더 구조를 2단계까지 본다. 기록 본문은 읽지 않는다.
2. `lang`을 정한다 — 저장소 `CLAUDE.md`의 `dropin-applied` 줄에 `언어=`가 있으면 그 값, 없으면 `~/.claude/CLAUDE.md`의 같은 줄, 둘 다 없으면 지금 대화 언어.
3. 인벤토리(만들어 두고 잊기 쉬운 자동화·기한의 한 줄 목록)를 둘지 묻는다. 두면 `inventory.file`을 정하고, 할일 파일이 있으면 회신 대기 필드(`todo.sinceKey`)도 함께 묻는다. 분류 표에 그 타입이 없으면 5의 타입 추가 안내와 같다.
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
  "inventory": { "file": "인벤토리.md", "repos": ["D:/work/app"] },
  "exclude": ["임시보관", "CLAUDE.md", "CLAUDE.local.md"],
  "output": null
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
