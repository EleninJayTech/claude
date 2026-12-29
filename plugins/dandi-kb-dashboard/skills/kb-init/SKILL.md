---
name: kb-init
description: 빈 폴더에 마크다운 지식 베이스(Claude가 분류해 저장하고 찾아 답하는 기록 저장소)를 만든다 — 분류 표를 가진 CLAUDE.md, 대상·타입 폴더, 할일 파일, 기록·검색·할일·산출물 프로젝트 스킬, 대시보드 설정까지 한 번에. 여러 PC가 비공개 git 저장소 하나로 함께 쓰는 공유 모드도 고를 수 있고, 이미 있는 공유 저장소에 새 PC를 더하는 합류, 이미 만든 지식 베이스에 새 템플릿에서 빠진 것만 더하는 갱신, 다른 폴더의 Claude 세션도 여기에 기록하게 하는 연결도 맡는다. 지식 베이스 만들기, 기록 저장소 구성, 메모 저장소 새로 만들기, 대시보드로 볼 저장소가 아직 없을 때, 공유 지식 베이스에 이 PC 더하기, 지식 베이스 갱신, 다른 폴더 작업도 할일에 남기기를 말할 때 쓴다. 기존 파일은 덮지 않는다.
argument-hint: "[만들 폴더 경로 | 갱신 | 연결 <켜기|끄기|상태>]"
disable-model-invocation: true
---

# /dandi-kb-dashboard:kb-init — 마크다운 지식 베이스 만들기

정보를 던지면 Claude가 분류해 저장하고, 물으면 찾아 답하는 기록 저장소를 빈 폴더에 한 벌 만든다. 만드는 일은 동봉 스크립트가 한다(결과가 매번 같고 토큰을 쓰지 않는다). 이 스킬은 묻고, 미리 보이고, 보고한다. 만든 저장소는 `/dandi-kb-dashboard:kb-dashboard`가 설정 없이 바로 읽는다.

스크립트는 `${CLAUDE_SKILL_DIR}/scripts/kb-init.mjs`, 템플릿은 `${CLAUDE_SKILL_DIR}/templates/`다. 공유 모드의 PC 등록·대시보드 동기화는 대시보드 스킬의 스크립트(같은 스킬 묶음의 `kb-dashboard/scripts/kb-dashboard.mjs` — 사본이면 `${CLAUDE_SKILL_DIR}/../kb-dashboard/scripts/kb-dashboard.mjs`)가 한다. 아래 `<대시보드 스크립트>`가 그 경로다.

인수가 `갱신`이면 「7. 갱신」, `연결`이면 「8. 연결」만 한다. 그 밖에는 1부터다.

## 지키는 것
- **있는 파일은 덮지도 합치지도 않는다.** 루트에 `CLAUDE.md`나 `.claude/kb-dashboard.json`이 있으면 스크립트가 거부한다 — 우회하지 않는다(합류는 루트 파일을 만들지도 고치지도 않는다).
- **소프트웨어 프로젝트 폴더 안에 만들지 않는다.** 소스·빌드 파일이 보이면 멈추고 새 폴더를 권한다(지식 베이스의 `CLAUDE.md`는 저장소 전체 규칙이 된다).
- **전역 설정(`~/.claude/`)은 「8. 연결」에서만 고친다** — 바꿀 내용을 먼저 보이고 승인받는다. 스크립트가 `settings.json`을 백업하고, 끌 때는 연결이 더한 것만 뺀다.
- **원격 저장소를 만들지 않는다.** `git init`과 첫 커밋은 물은 뒤에 한다. push는 공유 모드를 골랐을 때만, 물은 뒤에 한다.
- 템플릿을 손으로 옮겨 쓰지 않는다. Node.js 18 이상이 없으면(`node --version`) 멈추고 그 사실만 알린다.
- 비밀번호·토큰·회사 기밀 원문을 넣는 저장소가 아니라는 점을 끝에 한 줄로 알린다(생성된 `CLAUDE.md` 「비밀 정보」 절).

## 1. 위치 확인
1. 인수가 있으면 그 경로, 없으면 현재 폴더를 루트로 삼는다. 폴더가 없으면 만들지 묻는다.
2. 루트를 2단계까지 본다(본문은 읽지 않는다).
   - `.claude/kb-dashboard.json`이 있다 → 그 설정의 `mode`가 `shared`이고 `git config --local --get kb-dashboard.pc`가 비어 있으면 **「6. 합류」**로 간다. 그 밖에는 이미 지식 베이스다 — `/dandi-kb-dashboard:kb-dashboard 점검`과 「7. 갱신」을 안내하고 멈춘다.
   - 루트 `CLAUDE.md`가 있다 → 멈춘다. 분류 표가 이미 있는 저장소면 `/dandi-kb-dashboard:kb-dashboard 설정`을, 아니면 새 폴더를 권한다.
   - 소스·빌드 파일(`package.json`·`pubspec.yaml`·`src/` 등)이 있다 → 멈추고 새 폴더를 권한다.
   - 그 밖의 파일이 있다 → 무엇이 있는지 알리고 계속할지 묻는다(있는 파일은 건드리지 않는다).

## 2. 묻기
언어는 묻지 않고 정한다 — `~/.claude/CLAUDE.md`의 `dropin-applied` 줄에 `언어=`가 있으면 그 값, 없으면 지금 대화 언어(`ko` 또는 `en`).

먼저 **운영 모드**만 묻는다(AskUserQuestion은 한 번에 4문항까지라 나눈다). 선택지마다 고르면 생기는 것을 한 줄로 붙인다.
- `로컬`(추천 · 기본): 이 PC 하나에서 쓴다. 원격 저장소가 없어도 된다. 대시보드는 이 PC에서만 열리는 파일이 된다.
- `GitHub 공유`: 비공개 저장소 하나를 여러 PC가 함께 쓴다. PC마다 폴더가 하나 생기고, 대시보드가 모든 PC의 현황을 저장소에 올린다. 이럴 때 — PC가 둘 이상이고 다른 PC의 할일·멈춘 예약 작업을 한 화면에서 보고 싶을 때.

`<대시보드 스크립트>`가 없으면 공유 모드를 제시하지 않고 그 사실을 한 줄로 알린다.

이어서 AskUserQuestion 한 번으로 묻는다.
1. **구성 형태** — 로컬 모드일 때만: `한 폴더`(추천: 루트가 곧 기록 폴더. 한 PC·한 용도) / `회사·개인 분리`(`work/`·`home/`과 공용 `common/`. PC마다 한쪽만 받아 쓸 수 있다). 다른 이름을 원하면 폴더 이름과 성격(회사/개인)을 받는다.
   공유 모드면 이 문항 대신 **PC 이름**(기본값 `hostname` 출력 — 이 PC의 폴더 이름이 된다)과 **성격**(회사·개인)을 묻는다. 공용 폴더는 `common`이다.
2. **기록 타입** — `기본 세트`(추천: 회의·프로젝트·이슈·절차·프롬프트·정책·성과·팁·참고) / `가볍게`(절차·팁·참고). 직접 고르면 그 목록을 받는다. 타입은 만든 뒤에도 늘리고 줄일 수 있다(생성된 `CLAUDE.md` 「타입 개정」).
3. **함께 만들 파일**(다중 선택, 앞의 둘은 기본 선택) — `할일 파일`(상태를 추적하는 한 줄 목록 — 할일을 실제 저장소와 대조해 현황을 고치는 `/refresh`도 함께 생긴다) / `아티팩트 링크 파일`(게시한 페이지 주소 기록) / `인벤토리 파일`(기본 해제 — 만들어 두고 잊기 쉬운 자동화·만료일·임시 조치를 한 줄씩 적고, 대시보드가 이 PC의 예약 작업·hook과 대조해 멈춘 것을 보인다. 할일 파일과 함께 고르면 둘과 대시보드를 한 번에 최신화하는 `/sync`도 생긴다).
4. **git** — 루트가 git 저장소가 아닐 때만: `git init 한다`(추천) / `하지 않는다`. 공유 모드면 묻지 않는다(git이 필수다).

공유 모드면 **원격 주소**도 받는다. 아직 없으면 비공개 저장소를 만드는 법만 안내하고(GitHub에서 Private으로 만들기, 또는 사용자가 직접 `gh repo create <이름> --private`) 주소를 받을 때까지 push 단계를 미룬다.

이어서(문항 3 답을 받은 뒤) 이름 충돌을 본다 — 만들 스킬만 대상이다: `~/.claude/skills/`의 `log`·`find`·`report`, 할일 파일을 골랐으면 `todo`·`refresh`, 인벤토리 파일까지 골랐으면 `sync`까지의 폴더와 `~/.claude/commands/`의 같은 이름 `.md`. 하나라도 있으면 알리고(개인 스코프가 프로젝트 스킬을 가린다) 접두사 `kb-`를 붙일지 묻는다.

## 3. 미리 보기
답을 JSON으로 OS 임시 폴더에 쓴다(저장소 안에 두지 않는다).

```json
{
  "lang": "ko",
  "targets": [{ "dir": "work", "kind": "work" }, { "dir": "home", "kind": "personal" }],
  "shared": "common",
  "types": ["meeting", "project", "issue", "howto", "prompt", "policy", "achievement", "tip", "reference"],
  "todo": true,
  "artifacts": true,
  "inventory": false,
  "commandPrefix": "",
  "dashboardCmd": "/dandi-kb-dashboard:kb-dashboard"
}
```

- `한 폴더`면 `targets`는 `[]`, `shared`는 뺀다. `가볍게`면 `types`는 `["howto", "tip", "reference"]`.
- 공유 모드면 `"mode": "shared"`를 더하고, `targets`는 이 PC 하나(`[{ "dir": "<PC 이름>", "kind": "<work|personal>" }]`), `shared`는 `"common"`이다.
- `dashboardCmd`에는 이 PC에서 실제로 부르는 대시보드 스킬 이름을 넣는다(별칭·플러그인이면 그 이름). 대시보드 스킬이 없으면 기본값을 두고 마지막 보고에서 설치를 안내한다.

```
node "${CLAUDE_SKILL_DIR}/scripts/kb-init.mjs" plan --root "<루트>" --answers "<답 파일>"
```
`CREATE`·`EXISTS` 목록을 폴더별로 묶어 보이고 진행할지 확인받는다. `EXISTS`는 건드리지 않는 파일이라고 밝힌다.

## 4. 만들기
```
node "${CLAUDE_SKILL_DIR}/scripts/kb-init.mjs" apply --root "<루트>" --answers "<답 파일>"
```
출력 한 줄(`OK <루트> created=… skipped=…`)을 그대로 보고하고 답 파일을 지운다.

**`.gitignore`가 `EXISTS`였으면** 무시 규칙이 더해지지 않아 `CLAUDE.local.md`(PC 고유 설정)가 커밋될 수 있다. 로컬·공유 모두, 루트가 git 저장소면 첫 `git add` 전에(아래에서 `git init`을 하면 그 직후) 확인한다.
1. `CLAUDE.local.md.example`을 만든 폴더마다 한 번씩 `git -C "<루트>" check-ignore -q "<그 폴더>/CLAUDE.local.md"`를 실행한다(루트에 만들었으면 `CLAUDE.local.md`). 종료 코드 0은 무시됨, 1은 무시되지 않음이다.
2. 하나라도 1이면 멈춘다. `${CLAUDE_SKILL_DIR}/templates/gitignore.txt`의 PC 고유 설정 줄(`CLAUDE.local.md` · `*.local.md` · `.claude/settings.local.json`)을 보이고, 기존 `.gitignore`에 직접 추가해 달라고 한다. 이 스킬은 그 파일을 고치지 않는다.
3. 추가했다고 하면 1을 다시 실행한다. 모두 0이 되기 전에는 커밋도 push도 하지 않는다.

git 저장소가 아니고 `git init`도 하지 않으면 확인하지 않고 「5. 마무리 보고」에서 알린다.

git을 고른 경우에만: `git init` → 만든 파일만 `git add` → 커밋할지 묻고, 하겠다고 하면 `docs: 지식 베이스 초기 구성` 한 번. 원격 연결은 안내만 한다 — 비공개 저장소를 권하고, 회사 기록이 들어갈 저장소면 조직 정책을 먼저 확인하라고 알린다.

공유 모드면 이어서:
1. `git init` → 만든 파일만 `git add` → `docs: 지식 베이스 초기 구성` 커밋 → `git remote add origin <주소>`.
2. 원격이 비공개인지 본다 — `gh repo view --json visibility -q .visibility`, 볼 수 없으면 사용자에게 확인받는다. `PUBLIC`이면 멈춘다.
3. **물은 뒤** `git push -u origin HEAD`.
4. `node "<대시보드 스크립트>" pc-add --root "<루트>" --name "<PC 이름>" --dir "<PC 이름>" --kind <work|personal>`.
5. `node "<대시보드 스크립트>" build --root "<루트>" --open` — 출력의 `sync=`를 그대로 보고한다(뜻은 대시보드 스킬 「없음」 절의 표).

## 5. 마무리 보고
- 만든 것 요약(폴더·타입·스킬 이름)과 **그 폴더에서 새 세션을 열어야 프로젝트 스킬이 뜬다**는 점.
- 쓰는 법(만든 스킬만): 기록 `/log <내용>` · 검색 `/find <질문>` · 산출물 `/report <주제>`, 할일 파일을 골랐으면 할일 `/todo`·현황 최신화 `/refresh`, 인벤토리까지 골랐으면 한 번에 최신화 `/sync`까지(접두사를 붙였으면 그 이름).
- 한눈에 보기: `/dandi-kb-dashboard:kb-dashboard`(설정 파일을 이미 만들어 두었다). 종합 화면이 열리고, "이 아티팩트 고정해줘"·"이 프로젝트 설명은 …"처럼 말해 고칠 수 있다. 이 PC에 더해진 스킬도 출처별로 함께 나온다(따로 적을 것 없음).
- 다른 폴더에서 일할 때도 여기에 할일·인벤토리·아티팩트 한 줄을 남기고 싶으면 `/dandi-kb-dashboard:kb-init 연결 켜기`(할일·인벤토리·아티팩트 파일 중 하나라도 만들었을 때만 한 줄로 안내한다).
- 대상을 나눴으면 생성된 `README.md`의 「여러 PC에서 쓰기」 절을, 공유 모드면 「여러 PC에서 쓰기 (공유 모드)」 절을 가리킨다.
- PC마다 다른 값은 `CLAUDE.local.md`(예시 파일을 복사)에 둔다. 비밀번호·토큰은 어디에도 쓰지 않는다.
- `.gitignore`가 `EXISTS`였고 git 저장소가 아니면: 나중에 git으로 관리하기 전에 `.gitignore`에 `CLAUDE.local.md` · `*.local.md` · `.claude/settings.local.json` 줄을 직접 추가하라고 한 줄로 알린다.

## 6. 합류 — 이미 있는 공유 저장소에 이 PC 더하기
1. 설정의 `mode`가 `shared`이고 이 클론이 등록 전(`git config --local --get kb-dashboard.pc`가 빔)인지 확인한다. sparse-checkout을 쓰는 클론이면 `git sparse-checkout add dashboard <PC 폴더>`를 먼저 안내한다.
2. `node "<대시보드 스크립트>" mode --root "<루트>"`로 등록된 PC를 표로 보인다. 자리만 잡힌 이름(`host`가 빈 것)이 있으면 그중 하나를 차지할지 먼저 묻는다 — 차지하면 폴더를 만들지 않고 `pc-add`(그 이름의 `--dir`·`--kind`)만 한다.
   옛 PC를 이 PC로 바꾼 것이면 옛 이름을 넘겨받을 수 있다 — **옛 PC를 더는 쓰지 않는다고 확인받은 뒤** 폴더를 만들지 않고 `pc-add`(그 이름의 `--dir`·`--kind`)에 `--takeover`를 붙인다. 인벤토리의 `PC:<옛 호스트명>` 줄은 다시 만든 것만 고치라고 알린다.
3. 새 PC면 PC 이름(기본값 `hostname` 출력)과 성격(회사·개인)을 묻는다.
4. 미리 보기 — `node "${CLAUDE_SKILL_DIR}/scripts/kb-init.mjs" join --root "<루트>" --pc "<PC 이름>" --kind <work|personal> --dry`의 `CREATE`·`EXISTS`를 보이고 확인받아 `--dry` 없이 다시 부른다(`OK <루트> joined=… created=… skipped=…`).
5. `node "<대시보드 스크립트>" pc-add --root "<루트>" --name "<PC 이름>" --dir "<PC 이름>" --kind <work|personal>`.
6. 새 폴더와 `dashboard/pcs/<PC 이름>.json`을 경로 지정으로 한 커밋(`docs: PC <이름> 합류`)한다.
7. `node "<대시보드 스크립트>" build --root "<루트>" --open` — `sync=`를 그대로 보고한다.

다른 PC에서 「8. 연결」을 쓰고 있으면(`CLAUDE.md`에 「다른 폴더 세션의 기록」 절이 있으면) 이 PC도 연결할지 묻는다.

## 7. 갱신 — 이미 만든 지식 베이스에 빠진 것만 더하기
템플릿이 좋아져도 먼저 만든 저장소는 그대로다. 지금 템플릿과 견줘 **빠진 것만** 더한다. 이 스킬로 만들지 않은 저장소도 `.claude/kb-dashboard.json`과 루트 `CLAUDE.md`가 있으면 된다.
1. 점검(아무것도 쓰지 않는다). 대시보드 스킬을 다른 이름으로 부르면 `--dashboard-cmd "/<이름>"`을 붙인다.
   ```
   node "${CLAUDE_SKILL_DIR}/scripts/kb-init.mjs" update --root "<루트>"
   ```
2. 결과를 표로 보인다.

   | 표시 | 뜻 | 할 수 있는 것 |
   | --- | --- | --- |
   | `MISSING` | 지금 템플릿에 있는데 이 저장소에 없다(절·분류 표의 행·스킬·설정 키) | 고르면 더한다 |
   | `OPTIONAL` | 고르지 않았던 것(타입·파일·다른 폴더 기록 규칙) | 원하면 더한다 |
   | `DIFFERS` | 이름은 같은데 내용이 다르다. 괄호는 누가 바꿨는지(`you edited it` 사용자가 고침 · `the template changed, not you` 템플릿이 바뀜 · `unknown…` 표시가 없는 저장소) | **스크립트는 고치지 않는다.** 사용자가 고르면 `--show "<id>"`로 템플릿 문장을 보고, 저장소의 규칙을 살려 고칠 안을 보인 뒤 승인받아 손으로 고친다 |
   | `COMMAND` | 같은 이름의 `.claude/commands/<이름>.md`가 있다 | 만들지 않는다. 옮길지는 사용자가 정한다 |
3. 고른 것만 더한다: `update --root "<루트>" --apply "<id>,<id>"`(빠진 것 전부는 `--apply missing`). `config:todo`처럼 파일 종류를 새로 켰으면 점검을 한 번 더 돌린다 — 그 파일의 절과 스킬이 그때 나온다.
4. `WROTE` 줄을 보고하고 `/dandi-kb-dashboard:kb-dashboard 점검`의 명령(`check`)으로 경고가 늘지 않았는지 본다. `README.md`는 견주지 않는다 — 명령 표를 고칠지 한 줄로 알린다. 커밋은 사용자 결정이다.

## 8. 연결 — 다른 폴더의 세션도 여기에 기록하게 하기
어느 폴더에서 일하든 작업 단위가 끝나면 할일·인벤토리·아티팩트를 한 줄씩 이 지식 베이스에 남기게 한다. 규칙 본문은 지식 베이스 `CLAUDE.md` 한 곳에 있고, PC에는 "이럴 때 그 절을 읽으라"는 연결 파일 하나만 둔다 — 규칙을 고쳐도 PC마다 다시 설치하지 않는다. **PC마다 한 번씩** 한다.

바뀌는 전역 파일은 둘이다: `~/.claude/rules/kb-<폴더명>.md`(새로 만든다)와 `~/.claude/settings.json`의 `permissions.additionalDirectories` 한 항목. 뒤의 것은 지식 베이스를 **읽을 때** 묻지 않게 한다 — 쓰기와 명령 실행은 그 세션의 권한 모드를 그대로 따른다.

### 켜기
1. `node "${CLAUDE_SKILL_DIR}/scripts/kb-init.mjs" connect status --root "<루트>"`. `writtenByHand`가 비어 있지 않으면 손으로 만든 연결이 이미 있는 것이다 — 그 파일을 알리고, 그대로 쓸지(여기서 멈춤) 지우고 이 방식으로 바꿀지 묻는다. 대신 지우지 않는다.
2. 지식 베이스에 규칙 절이 없으면 `update --root "<루트>" --show remote`로 보이고, 승인받아 `--apply remote`로 넣는다. 켜 둔 파일(할일·인벤토리·아티팩트)의 절만 들어간다.
3. 대상 폴더를 정한다 — 공유 모드는 이 PC의 폴더, 로컬 모드에서 대상이 여럿이면 묻고, 하나도 없으면 뺀다.
4. **기록 뒤에 무엇을 할지 묻는다.** git 저장소가 아니면 묻지 않고 `none`이다.
   - `파일만`(`none` — 로컬 모드 추천): 줄만 쓴다. 커밋은 내가 한다.
   - `커밋`(`commit`): 고친 파일만 커밋한다. 푸시하지 않는다.
   - `커밋·푸시`(`push` — 공유 모드 추천): 다른 폴더에서 일하는 동안 **확인 없이** 원격까지 올라간다. 공유 모드에서 커밋하지 않은 줄이 남으면 대시보드가 올라가지 않는다(`skipped:dirty`).
5. `connect on --root "<루트>" [--target "<대상>"] --after <none|commit|push> --dry`의 출력(만들 파일 전문과 설정에 더할 한 줄)을 보이고 **승인받은 뒤** `--dry` 없이 부른다.
6. 백업 경로와 "새 세션부터 적용된다"를 알린다. 지식 베이스 `CLAUDE.md`를 고쳤으면 커밋할지 묻는다.

### 끄기 · 상태
- 끄기: `connect off --root "<루트>" --dry`를 보이고 승인받아 `--dry` 없이 부른다. 연결 파일과, 연결이 더한 설정 한 항목만 빠진다 — 그 뒤에 바꾼 다른 설정은 그대로다. 지식 베이스의 규칙 절은 다른 PC가 쓸 수 있어 남긴다. 더 쓰는 PC가 없으면 지울지 묻는다.
- 상태: `connect status`의 JSON을 보고한다. 공유 모드면 PC별 연결 여부는 대시보드 탭 머리와 `/dandi-kb-dashboard:kb-dashboard 모드`에 보인다.

## 오류일 때
스크립트는 답·대상 폴더 오류면 종료 코드 2와 사유 한 줄을 낸다. 그 줄을 그대로 전한다. 스크립트나 템플릿을 고쳐 쓰지 않는다.
