# Claude Code 통합 구성 — 범용 마스터 (드롭인 적용)

> **문서 버전: v1.133** · 최종 갱신: **2026-12-27** · **최근 재검증: 2026-12-27** · 기준: Claude Code v2.1.358 (Opus 5.6 · Sonnet 5.6 · Haiku 5.5 · Fable 5.2)
>
> | 버전 | 날짜 | 변경 내용 |
> | --- | --- | --- |
> | v1.0~v1.111 | 2026-07-03~2026-11-02 | 8개 소스 통합 초판 → 공식 재검증 반복(deny·샌드박스·`attribution`·`effort`) → §D-6 `/effort`·절약 프로필·§0 기본 원칙·문서 번호 재편 → 부분 선택+§J-1 auto mode → **기록 체계**(/resume 원격 최신화 선행·PROGRESS 읽기 상한·아카이브 포인터 최상단·`[Pending]` 승격·정기 항목 `다음 ○○: YYYY-MM경`) → **점검 스킬 배포**(`/dropin-check`·`/dropin-update`, 스코프 우선순위 **enterprise > personal > project** 정정) → 점검·최신화 스킬 **설치 유형 전 지원**(`출처=` 판별)·/wrap 미러 대조 배선(4키 판정), 커스텀 /resume·/wrap+`docs/` 기록 체계는 **내장 Tasks 대비 정본 유지**, §F-2 A/B/C 폴백 의무화(비-git·`docs/` 부재·단위 없음), §B 혼합형·루트 라우터 예외. → §A STEP 4 **§검증 신설**(글로벌 스킬+프로젝트 산출물 두 축·글로벌 축 실측·비대화형 대체 증거) → §E-2 하위 적용 단위별 질문·§E-3 단위 도출 기준·§E-4 팀원 층위 혼재 규칙 → §F-3 `additionalDirectories` 상대 경로만 → §D-3 hooks 실물 동기(정본 `global-config/settings.json`·`manual` 게이트) → **/resume 읽기 단위 줄 수→최근 ~5항목**·아카이브 임계 크기 축(~120KB)·예정일 안내 미완료만 → 전면 재검증(deny 우회·샌드박스 Windows 미지원·auto-memory 한도·Read deny→Write 차단·auto mode 기본·`sandbox.credentials`) → §J **격리 3단** → **다인 축 배선**(R21~R24 — 동시성 3분기·갈래·날짜·`[Reverted]`·union 금지)·sfa형 반영(B·C 템플릿·C ⊃ B ⊃ A)·최적화 수회. → 단독 적용 시에도 적용 기록·감지 순서 통일. → v1.52 /audit 7차(A wrap에 갈래·날짜·되돌림 양식·기록 3종 경로 기준 판정·`[Pending]` 종결자·동시성 3분기 동기) → v1.53 동명 스킬 메뉴 중복은 B·C형 정상 → v1.54 §F-1 산출물 언어 → v1.55 §D-2 §5 간결은 분량에만(정중체 유지) → v1.56 인자 키 `argument-hint`·`arguments` → v1.57 deny 경로 앵커 슬래시 규칙 → v1.58 스코프 3방향 대비·§D-5 `/context` 축 → v1.59 `SKILL.md` BOM 금지·§L 자기 점검 → v1.60 **§D-7 프롬프트 캐시 친화 운영 신설** → v1.61 `allowed-tools` 신뢰 주의 → v1.62 `.gitignore`에 `.claude/worktrees/` → v1.63 이어받을 것은 항목 앞쪽·PROJECT_PLAN에(R34) → v1.64 /audit 8차(§D-7 포인터·`/clear`는 `/wrap` 뒤·`SessionStart` clear 매처·R34 조건절·배치·종결자) → v1.65 전면 재검증(v2.1.258 — `modelSettings` 모델별 저장·MCP 제공형 플러그인만 캐시 파괴·확장 키 7종·`allowed-tools`는 제한 아님) → v1.66 최적화(R20) → v1.67 스킬 이름 별칭 적용 규칙(폴더명+`name:`·원본 raw 경로 불변·치환 규칙) → v1.68 동명 스킬 계보 판정·§E-4 소유 축·§D-2 §0 우선순위·말투 평서체(R36)·아카이브 즉시 푸시·조건부 예정일 당김 → v1.69 🔴 **배포 저장소 자족성**(미러 정본 분기 제거·§D-2 골격 §9·미러 대조는 유지보수자 전용) → v1.70 §D-7 출력 스타일 전환은 다음 메시지부터(캐시 서술은 v1.75에서 전 환경 통일) → v1.71 §D-2 미러 배제에 §D-4 배포 자산 예외·§D-3 `manual` 게이트 블록 → v1.72 동시성 질문은 다른 답으로 추정하지 않는다 → v1.73~v1.74 같은 폴더 동시 세션 금지(§G·§F-1, R42 세션 밖 변경)·`--worktree` 표기 → v1.75 전면 재검증(v2.1.273 — §J-1 오류 2건 정정·Fable 5.1 effort 캐시 예외) → v1.76 최적화 → v1.77 §D-6 `modelSettings` 묶음(ⓕ가 파일을 쓰는 항목으로) → v1.78 ⓕ 실측을 §검증 ①로·하위 모델 한 줄·머신 종속 → v1.79 STEP 3 선택 해제·제거 절차 → v1.80 §검증 ⓐ `/context` 로드·글로벌 한정자 형식 → v1.81 최소 모드의 글로벌 전용 ⓓⓔ 제외 우선 → v1.82 Fable 5.1 사실 정정 → v1.83 제거 절차 좁힘·`머신=<이름>` → v1.84 최적화(R20) → v1.85 §D-4 `/dropin-apply` 편입 → v1.86 §F-5 `.claude/worktrees/` 줄 끝 주석을 별도 줄로(이미 복사한 repo는 `git check-ignore -v .claude/worktrees/x`로 확인) → v1.87 `PROJECT_PLAN` 미해결 아카이브 임계(R45) → v1.88 전면 재검증(v2.1.280 — Opus 5.5 기본 `medium`·hold 폐지·User 스코프 `effortLevel` 미적용·캐시 읽기 단가) → v1.89 §E `AGENTS.md` 보존·§J-1 분류기 비용 → v1.90~v1.91 /audit 17·18차(`AGENTS.md` 검증·제거 범위·§F-1 언어 불변 키워드·append 표시 예외·아카이브 즉시 푸시·별칭 치환·A·B·C wrap 미해결 아카이브·raw 바이트 그대로) → v1.92 전면 재검증(v2.1.284 — Sonnet 5.5 기본 `medium`·`ultracode` 독립 토글·`attribution: false`는 공유 파일 금지·라우터가 하위 `AGENTS.md`를 끊음·auto 기본 시작) → v1.93 §K `/doctor prompt-audit` → v1.94 /audit 19차(ⓕ 키는 기본값이 `medium`보다 높은 하위 모델에만·`dropin-` 재적용 내용 대조·`sessionUrl: false`) → v1.95 §D-6 원문 대신 걸러 낸 결과(원문 위치 병기) → v1.96 §F-1 **작업 브랜치 규칙**(R48 — 기존 설치는 재적용 때 프로젝트 `CLAUDE.md`에 한 줄 델타) → v1.97 §D-4 **`/dropin-sync` 편입** → v1.98 **ⓖ 작업 중 추천 신설**(최소 매핑 ⓑⓒⓓⓖ·권장·전체 ⓐ~ⓖ·§D-2 `## 10.`·§F-2 resume 조건부 안내·제거 절차). → v1.99 전면 재검증(v2.1.293 — Haiku 5.5 기본 `medium`·최상위 `effortLevel`의 스코프별 적용·`modelSettings` 키는 정식 이름·effort 캐시 예외·§J `mask`·`filesystem.disabled`·§J-1 모델 하한) → v1.100 §D-6 원칙(모델은 별칭·저장값은 기본값과 다를 이유가 있을 때만) → v1.101 /audit 20차(글로벌 전용 최소 매핑에 ⓖ·ⓖ는 ⓒ 전제·작업 중 추천(`## 10.`·§F-2 resume)은 기록 있는 대상에만·§F-1 작업 브랜치 규칙(R48) 좁힘·§D-6 묶음은 기본값과 다를 때만) → v1.102 최적화(R20, 규칙 불변) → v1.103 §J-1 ask·deny 보증에 설치 mod 예외·§K `disableAllHooks`·`--safe-mode` → v1.104 §F-1 **이 세션이 편집한 파일만 스테이징**(R50) → v1.105 §K 크레딧 잔액 오류 행 → v1.106 §0 속도 기준·수단 재판정(R52·R53) → v1.107 §D-6 하위 모델 `high` 안내에서 코드 리뷰 제외·§F-2 별칭 rename에 훅의 스킬 경로 → v1.108 **워크트리 3자리 고유번호**(§F-1·§F-2 `/resume NNN`) → v1.109 전면 재검증(v2.1.316 — `ultrathink` 승격·긴 자율 코딩은 하위 모델 `medium`의 근거 밖·critical path 삭제·mod 조건·`Glob(...)` 경로 규칙 무효) → v1.110 §D-7 idle compaction·§J-1 첫 외부 읽기 프롬프트 → v1.111 /audit 22차(`/resume`이 본체 밖 워크트리와 전환 실패를 다룸·추천 제외에 `팀 구성 우선`·워크트리 번호 문구 좁힘·B·C `/wrap` 파생 뷰·C `/resume` 루트 기록·§H 타입 `docs`). 행별 상세는 저장소 git 이력 |
> | v1.112 | 2026-11-02 | **최적화**: 버전 표·본문 경위 압축(규칙 불변) |
> | v1.113 | 2026-11-02 | **/audit 22차 판단 반영** — §F-3 git push allow가 의도임을 명시(강제 push는 sk, 기본 브랜치 보호는 원격 설정) · §D-6 절약 항목을 02 §F(advisor는 선택지)에 맞춤 · R20 적용 — v1.88~v1.98을 축 요약 행에 흡수(버전 행 15개, 규칙 불변) |
> | v1.114 | 2026-11-04 | **§F-1 파생 작업 확인** — 작업 브랜치·워크트리를 만들기 전 진행 중 브랜치(최근 14일·미병합)가 있으면 독립/파생을 한 번 묻고, 파생이면 부모에서 분기·`branch.<이름>.parent` 기록·앞섬 확인을 부모 기준으로 · §F-2 A·B·C `/resume` 부모 브랜치 보고. **목표(R43)**: 7 — 부모 위에서 하던 작업을 세션이 바뀌어도 같은 기준으로 잇는다 · 1 — main에서 잘못 분기·병합되는 결과를 막는다 |
> | v1.115 | 2026-11-07 | **§D 서두 Windows — Git for Windows 권장**(감지·권고만, 설치 항목 아님) — 없으면 셸 도구가 PowerShell 하나·Bash·Monitor 도구가 열린다는 근거 · `CLAUDE_CODE_GIT_BASH_PATH` · Git Bash 있는 PC의 `Bash` deny가 PowerShell 도구도 끈다 · §K 행 보강 · §L 근거. **목표(R43)**: 2 — Windows에서도 bash 전제 명령·훅이 같게 돈다 · 5 — 당일 공식 조회(setup·tools-reference) |
> | v1.116 | 2026-11-07 | **§D 서두 Windows — 멀티세션 터미널 구성 권고**(Windows Terminal 탭·분할 패널, 둘째 패널부터 `--worktree`, `terminal_bell`) + 단계별 안내 외부 링크(설치 항목 아님) · §L 근거. **목표(R43)**: 8 — 입문자가 여러 세션 운영 화면을 혼자 꾸린다 · 7 — 패널마다 워크트리라 동시 세션이 서로의 미커밋을 섞지 않는다 |
> | v1.117 | 2026-11-07 | **§F-1 같은 폴더 동시 세션 — 기본은 워크트리 + 조건부 같은 폴더 예외**(같은 작업 브랜치 고정·다른 파일만·공용 파일과 전체 명령 금지·경로 지정 커밋, 어긋나면 그 시점에 이동 질문) · §G·§D 사본 · §L. **목표(R43)**: 1 — 위험 조건이 없는 짧은 작업에서 워크트리 준비 비용(의존성 설치·`.env` 복사)을 없앤다(같은 품질 위의 속도) · 7 — 예외 조건과 이탈 시 이동 질문으로 미커밋 혼입 방지는 유지한다 |
> | v1.118 | 2026-11-11 | **§D-4 `/dropin-pick` 편입** — 설치 형태 분류만 고르는 진입점(절차는 00 §C-5) · §A STEP 3 ⓒ·제거·검증·§D-1·§D-2 예외·§D-5 열거에 추가. **목표(R43)**: 8 — 필요한 종류만 까는 슬래시 진입점 · 3 — 배포 자산이라 배포본만으로 설치된다 |
> | v1.119 | 2026-11-13 | **§D-4 `/scope` 편입(세션 범위 선언)** — `/scope <작업>`으로 이 세션이 할 일을 한 번 선언하면 그 작업과 사이드이펙트 수정·검증·규칙이 요구하는 기록까지만 하고 멈춘다(범위 밖은 `범위 밖 발견:` 한 줄 — `## 10.` 추천 포함). 수동 호출 전용·지침이라 강제는 아님 · §A STEP 3 ⓒ·제거·검증·§D-1·§D-2 예외·§D-5 열거에 추가 · `dropin-check`·`dropin-apply`의 스킬 이름 줄에 반영. **목표(R43)**: 1 — 요청하지 않은 수정·후속 착수를 막는다 · 7 — 세션 경계를 `/wrap`→`/clear`→`/resume` 흐름에 맞춘다 |
> | v1.120 | 2026-11-16 | **§J 웹 노출(운영 서버에 Claude 파일이 올라가는 경우)** — 신호(Claude 파일 폴더의 웹 진입 파일·서버 설정)·대응 3택(운영 배포 제외·서버 차단·로컬 전용)·확인 명령의 정본 · §A STEP 1 감지와 STEP 4 고지 · §E-1 커밋 안내 · §F-1 한 줄(배포를 도울 때 확인) · §K 증상 행 · §L. 검수·테스트 서버는 대상 아님, 서버 설정은 만들지 않는다. **목표(R43)**: 2 — 저장소 루트가 곧 웹 루트인 PHP·정적 사이트에서도 드롭인 산출물이 정보 노출이 되지 않는다 · 8 — 입문자가 모르는 노출 경로를 설치 시점에 알린다 |
> | v1.121 | 2026-11-16 | **외부 조사(Windows 터미널 환경) 중 공식 확인분 반영** — §D 서두 Windows 문단에 agent view 한 문장(터미널 종료·절전 뒤에도 세션 유지 — 멀티플렉서 대신 공식 수단, `/bg`·`←` 전환은 격리 없음, 셧다운 시 중지, 세션별 쿼터) · §K WinGet 설치본 자동 업데이트 꺼짐 행 · §L. 설치 항목·산출물 불변. **목표(R43)**: 7 — 터미널을 닫아도 세션이 이어지는 공식 수단을 쓴다 · 1 — WinGet 설치로 낡은 버전에 머무는 원인을 짚는다 |
> | v1.122 | 2026-11-22 | §D-6 절약 항목에 범위 한 줄(다른 한도 값·사용 형태의 정본은 02 §F-3·00 §C-6)과 종량 한 줄(캐시 TTL 5분·지출 한도 확인) · §D-7 "모든 운용 프로필 공통". 설치 항목·산출물 불변. **목표(R43)**: 2 — 한도 축이 Pro 여부 하나로 고정되지 않는다 |
> | v1.123 | 2026-11-22 | 전면 재검증(v2.1.330) — Fable 5.2 반영(§D-6 기본 effort `medium`·지원 단계 · §D-7 effort 캐시 예외는 Fable 5.1 이후·캐시 단가) · `ultrathink` 승격의 VS Code·데스크톱 버전 · §J `Write`·`NotebookEdit`·`Glob` 경로 규칙은 경고 없이 무효 · 샌드박스 안 Bash 자동 허용 기본이 꺼짐 · §J-1 외부 읽기 차단이 `~/.claude/`에 미치는 범위. 설치 항목·산출물 불변. **목표(R43)**: 5 — 당일 공식 조회 |
> | v1.124 | 2026-11-22 | **/audit 23차(전수) 반영** — ⓒ 제거 때 ⓖ도 뺄지 묻는다 · §F-2 A·B·C `/resume` 작업 중 추천을 파일 이름만으로 판정되는 신호로 좁힘 · `/wrap` 미러 게이트의 배포본 열거 정리 |
> | v1.125 | 2026-11-22 | **/audit 24차(회귀) 반영** — `dropin-applied` 머지 충돌 문구를 "동률·필드별 예외는 00 STEP 5"로(§F-1·§F-4 — `형태=`가 다르면 고르게 하는 예외가 병합 자리에서 읽히게) |
> | v1.126 | 2026-11-23 | **최적화**: R20 적용 — v1.99~v1.111을 기존 병합 행에 흡수(축 요약·버전 행 15개, 규칙 불변) · §D-6·§D-7 본문 경위 정리 |
> | v1.127 | 2026-11-29 | **공식 best-practices 대조(영상 검증)** — §E 서두 CLAUDE.md 내용 기준을 "코드로 알 수 없는 것만"으로 정정(아키텍처 서술 제외) · §D-2 팁에 강조 표현 과적용·강제는 hooks/deny · §D-6 재촉 문구와 effort·`be ambitious`(범위) · §G에 `Esc`·`/rewind`(Bash 변경 미복원)·인터뷰→SPEC→새 세션. 목표(R43): 1·5·4·8 |
> | v1.128 | 2026-11-29 | **§D-2 `## 10.`에 보안검사 요청 시 조합 추천 한 문장**(ⓖ 산출물 — 배포 전 보안 점검을 요청받으면 결정적 검사는 차단, AI 리뷰는 권고 층으로 프로젝트에 맞는 조합을 추천한다. 기준은 04 푸터, 설치 항목·화면 선택지는 그대로) · R64. **목표(R43)**: 1 — 실행마다 결과가 다른 AI 리뷰를 차단 판정에 쓰지 않는다 · 8 — 보안 도구를 모르는 사람이 요청 한 번으로 구성 방향을 안내받는다 |
> | v1.129 | 2026-12-14 | **§J 입력 단계(프롬프트에 붙여넣은 키) 한 줄** — deny·샌드박스·CI가 보지 않는 사람의 입력을 `UserPromptSubmit` 훅으로 처리 전 거부할 수 있다는 것과 그 한계(전사·`history.jsonl` 잔존·30초 타임아웃 통과→`onFailure: "block"`·자동 턴에도 실행), 붙여넣은 뒤 할 일(키 폐기·`claude purge`·`cleanupPeriodDays`) · §L 재검증 줄. 형식은 공식 hooks 문서로 위임(스크립트·패턴 목록 없음 — 훅 배포는 STR-005 재판단 조건). 목표 8: 사람이 붙여넣은 키는 deny·샌드박스·CI 어디에도 걸리지 않고 훅으로 막아도 로컬 기록엔 남는다는 것과 그 뒤 할 일을 셋업 시점에 알린다 |
> | v1.130 | 2026-12-21 | §D-1 폴더 생성 명령의 첫 줄을 사용자 이름 자리표시자로 고정한 `cd` 대신 `Set-Location $HOME`으로 — 자리표시자가 남거나 프로필 폴더가 다른 PC에서 `cd`가 실패하면 뒤 줄이 설치 대상 프로젝트 안에 `.claude/skills/`를 만들었다 · 블록 아래에 글로벌 스킬 폴더는 항상 `~/.claude/skills/`라는 한 줄. **목표(R43)**: 1 — 문서대로 따라 하면 글로벌 구성이 어긋나지 않고 깔린다 |
> | v1.131 | 2026-12-22 | §K 「hooks 안 도는 듯」 행의 매처 확인을 `auto`/`compact` 두 값 열거에서 §D-3 블록 대조로 — 두 값만 적혀 §D-3이 설치하는 `clear`와 선택 확장 `startup`·`manual`이 확인 대상에서 빠졌다. 설치 항목·산출물 불변 |
> | v1.132 | 2026-12-27 | 전면 재검증(v2.1.358) — Opus 5.6·Sonnet 5.6 반영(§D-6 기본 effort·지원 단계·`modelSettings` 이전 세대 키는 붙지 않는다) · §D-7 캐시(effort 예외 모델·버전, 업그레이드 뒤 비싼 것은 새 대화의 첫 턴, 단독 deny) · §J-1 auto는 작업 디렉터리 밖을 묻지 않고 읽는다·서드파티 모델 하한·자체 분류 요청 종료(2027-02-16) · §J 샌드박스는 보안 경계가 아니다·자격증명 기본 가림·MCP 도구 파라미터 규칙·`history.jsonl` 삭제 · §D 서두 `CLAUDE_CODE_GIT_BASH_PATH` JSON 이스케이프와 범위 지정 `Bash` deny · §D-6 절약 항목에서 advisor 제거. 설치 항목 불변. **목표(R43)**: 5 — 당일 공식 조회 · 1 — 폐기되는 기능을 권하지 않는다 |
> | v1.133 | 2026-12-27 | 확장 후보 승인 반영(`/reverify`) — **§D-3 기본 블록에서 `PreCompact` `auto` 경고 훅을 뺐다**(exit 0의 stderr라 Claude에도 화면에도 닿지 않았다 — 압축 뒤 복구 안내는 `SessionStart` `compact` 훅이 맡는다). 이미 깔린 PC는 재적용 때 그 항목만 지우고 `manual` 게이트는 남긴다. **목표(R43)**: 1 — 효과 없는 구성을 깔지 않는다 |
> ※ 갱신 시: 이 표에 한 줄 추가 + 하단 "문서 정보" 날짜 수정 + §L 재검증 체크리스트 수행.

> **사용법**: 이 파일을 아무 프로젝트 루트(또는 `docs/`)에 넣고 Claude에게
> **"이 문서를 학습해서 이 프로젝트에 적용해줘"** 라고 하면 된다.
> Claude는 ① 환경(단일/통합/MSA)을 스스로 판별 → ② 모르는 것만 질문 → ③ 이 프로젝트에 맞는 구성만 골라 생성 → ④ 동작 확인 한다.
>
> **정직한 고지**: Claude Code는 자주 바뀐다. 이 문서는 완벽하지 않으며, 🔴🟡 표시·보안 설정은 본인 환경/공식 문서로 검증한다. (§L 재검증)

---

## 0. 이 문서가 하는 일
- **기본 원칙**: 이 구성(과 02 모델분담 문서)의 1순위 목표는 **최적의 결과물**이다. 토큰 절약은 품질을 해치지 않는 범위에서 얹는 **2순위 부가 효과** — 절약을 위해 검증·기록·상위 모델 라우팅을 빼지 않는다. **속도는 같은 품질 위에서만 따진다** — 같은 품질 이상을 더 빨리 내는 방법은 토큰·비용이 거의 늘지 않을 때만 기본으로 택하고, 그보다 늘면 선택지로 둔다 — 배 단위로 늘면(예: fast mode) 더욱 기본값이 아니다(판단할 수 없으면 선택지). 같은 일을 하는 수단이 계속 새로 나오는 영역은 수단을 고정하지 않고, 비교한 자리에 `수단 비교 확인일:`을 달아 재검증 때 이 순서로 다시 고른다.
- **무엇**: Claude Code를 (1인 단일 repo ~ 다중 repo 통합 ~ 여러 팀원 MSA)까지 **환경에 맞게** 세팅하고, 세션 기록(PROGRESS/DECISIONS/PROJECT_PLAN)을 자동 관리하게 한다.
- **왜**: 프로젝트마다 repo 수·팀 규모·동시성이 다르므로 고정 템플릿이 아니라 **판별 + 필요한 부분만** 적용한다.
- **결과**: 글로벌 셋업(PC당 1회) + 프로젝트 셋업(환경별) + `/resume`·`/wrap` 루틴이 동작.
- **참고**: 세션 안 운영 기법(검증 루프·plan mode·컨텍스트 관리·worktree 병렬·헤드리스·MCP)의 상세는 공식 문서(`code.claude.com/docs`의 best-practices·common-workflows·worktrees·headless·mcp)를 따른다 — 이 문서는 얇게 유지하고 핵심 습관만 §G에 둔다.

---

## A. Claude 실행 프로토콜 (적용하면 이 순서대로)

**STEP 1 — 환경 자동 판별.** 코드/폴더로 아래를 확인해 **§B 표의 유형**을 정한다 — 유형 이름을 여기 열거하지 않는다(표에 행이 늘면 이 문장만 낡아 새 유형이 판별에서 통째로 빠진다. 실제로 **혼합형**과 **비-git 폴더**가 그렇게 빠져 있었다).
- 현재 루트 아래 **독립 git repo가 몇 개**인가(각 폴더의 `.git` 유무)?
- 상위 폴더가 git인가? 하위 repo들이 한 폴더 아래 모여 있나, 흩어져 있나?
- 빌드/스택 감지(`package.json`·`pom.xml`·`build.gradle`·`composer.json`·`go.mod`·`Cargo.toml`…).
- **웹 노출 신호**(정본은 §J `웹 노출` 줄): 있으면 STEP 4 보고 맨 위에 그 줄의 경고·대응·확인 명령을 한 번 알린다 — 운영 배포는 대개 수동이라 Claude가 배포 시점을 볼 수 없고, 설치 시점이 확실한 고지 자리다. 서버 설정은 만들지 않는다.
- 기존 `CLAUDE.md`·`AGENTS.md`·`docs/`·`.claude/` 유무, git 브랜치·미커밋.
- **다인 여부**: `git shortlog -sne --since="6 months"`의 기여자 수 → 2명 이상이면 다인으로 본다 — 다만 기여자 수는 **ⓐ 여부만** 정하므로 **ⓑ/ⓒ 경계는 반드시 묻는다**(커밋 로그엔 갈래가 겹치는지가 없다).

**STEP 2 — 부족분 질문(모르는 것만, §I).** 특히: (a) 환경 유형 확정, (b) **동시성 3분기**(ⓐ 혼자 / ⓑ 여러 명·**서로 다른 갈래** / ⓒ 여러 명·같은 갈래 — **다른 질문의 답으로 추정하지 않는다**: 게이트의 '개인 프로젝트'는 참여 인원이 아니고, 추정해 확정한 뒤 끝에 알리는 것은 확인이 아니라 사후 고지다), (c) 커밋 양식, (d) 자주 함께 고치는 repo(→ `additionalDirectories`). 이미 코드로 안 것은 "이렇게 이해했다"로 확인만.

**STEP 3 — 구성 항목 선택 확인 → 필요한 것만 생성.** 감지 결과를 바탕으로 아래 항목을 **선택 목록(다중 선택)으로 제시**하고, 체크된 것만 생성한다(전부 기본 체크, 이미 있는 항목은 "유지/재구성" 표기):
- ⓐ 글로벌 행동 규칙(§D-2 CLAUDE.md) ⓑ 글로벌 보안(§D-3 deny·hooks) ⓒ `/resume`·`/wrap`·`dropin-` 계열 스킬(재적용 `dropin-apply`·점검 `dropin-check`·문서 최신화 `dropin-update`·일괄 `dropin-sync`·분류 설치 `dropin-pick`)·세션 범위 선언 `/scope`(§D-4·F-2 — 이름에 **별칭**을 붙일지는 00 STEP 3가 묻는다. 단독 적용이면 그 자리에서 묻고 기본은 `별칭=없음`) ⓓ 프로젝트 기록 체계(§E·F-1: docs/·CLAUDE.md·.gitattributes·§F-5 .gitignore) ⓔ 프로젝트 권한(§F-3 settings.json) ⓕ effort 묶음·캐시 가이드(§D-6 `modelSettings` 모델별 저장값을 `~/.claude/settings.json`에 기록 + §D-7 캐시 습관은 안내) ⓖ 작업 중 추천(ⓒ 전제 — §D-2 `## 10.` 한 줄 — 작업이 드롭인 항목이 필요한 상태에 새로 걸리면 한 줄 추천, 설치는 `/dropin-apply 추천` → 00 §C-4)
- **00의 모드별 기본값**(00 STEP 3에서 왔을 때 — 사용자 모드가 아니면 이 매핑으로 자동 확정하고 질문 생략): **최소 = ⓑⓒⓓⓖ**(보안+스킬+기록 체계+작업 중 추천 한 줄 — ⓖ는 나머지 항목을 작업 중 필요해질 때 추천받는 통로다. ⓒ를 빼면 §F-1 블록이 전제하는 `/resume`·`/wrap`이 없고 §D-5의 세션 스킬 자동완성 검증도 통과 불가라, "기반"이 성립하지 않는다) / **권장·전체 = ⓐ~ⓖ 전부**. 어느 쪽이든 ⓑ는 빼지 않는다. **이 매핑은 대상에 프로젝트가 있다고 전제한다** — 대상이 글로벌(PC)뿐이면 아래 줄의 ⓓⓔ 제외가 **이 매핑보다 우선**해 최소 모드도 ⓑⓒⓖ만 남는다.
- **대상이 글로벌(PC)뿐이면 ⓓⓔ는 빼고 ⓐⓑⓒ(+ⓕ·ⓖ)만 적용한다** — ⓓ 프로젝트 기록 체계·ⓔ 프로젝트 권한은 대상 repo가 있어야 의미가 있는데, 00 §C-1의 "새 PC → 01(글로벌)+03"으로 들어오면 모드가 질문을 생략하므로 그대로 두면 claude를 띄운 임의 폴더에 `docs/`·`.gitattributes`·`.claude/settings.json`이 말없이 생긴다(00 STEP 5의 기록 예시 `01 vX.Y(글로벌만)`이 가리키는 상태가 이것이다).
- §D~F에서 **해당 시나리오 부분만** 골라 생성. 불필요한 것(단일 repo에 MSA 단위분할 등)은 만들지 않는다. 단 **ⓑ 보안(deny·시크릿 차단)은 해제를 권하지 않는다** — 사용자가 명시적으로 빼는 경우에만 제외하고 위험을 고지한다.
- **선택 해제·제거 절차** (4단 규약의 01 몫 — ⓐⓑⓕ는 **기존 사용자 파일에 블록·키를 얹는** 산출물이라 되돌림이 파일 삭제가 아니다): ⓐ `~/.claude/CLAUDE.md`의 §D-2 블록만 제거(파일은 남긴다) ⓑ `~/.claude/settings.json`에서 §D-3이 넣은 deny·hooks **배열 항목만** 제거(키·파일은 남긴다 — 사용자가 원래 가진 deny 항목까지 지우면 보안이 후퇴한다) ⓒ `~/.claude/skills/{resume,wrap,dropin-apply,dropin-check,dropin-update,dropin-sync,dropin-pick,scope}/`(별칭을 붙였으면 그 이름) 폴더 삭제(B형이 프로젝트 `.claude/skills/`에 커밋한 사본이면 그 경로) ⓓ §E·F-1이 **만든 파일만** 제거 — `docs/`의 PROJECT_PLAN·PROGRESS·DECISIONS(단위·archive 경로 포함)는 **내용이 쌓였으면 보존 여부를 묻고 기본 보존**(기록은 설치물과 함께 되돌리지 않는다 — 다인 repo면 팀 기록이다), `docs/` 폴더는 비었을 때만 삭제(다른 문서의 산출물·사용자 문서가 같은 폴더에 산다) + `CLAUDE.md`의 §F-1 SSOT 블록·`.gitattributes`의 §F-1 줄·`.gitignore`의 §F-5 줄만 제거(파일은 남긴다) ⓔ 프로젝트 `.claude/settings.json`에서 §F-3이 넣은 권한 항목만 제거(파일은 남긴다) ⓕ `~/.claude/settings.json`의 §D-6 `modelSettings` 키만 제거(파일은 남긴다) ⓖ `~/.claude/CLAUDE.md`의 `## 10.` 한 줄만 제거(파일·다른 절은 남긴다). ⓒ를 빼면 ⓖ도 뺄지 묻는다(남기면 없는 `/dropin-apply`를 계속 권한다). **주의**: ⓐⓑⓒⓕⓖ는 PC 전역이라 다른 프로젝트·다른 드롭인 항목도 같이 쓴다 — 지우기 전에 적용 기록(`dropin-applied`)으로 그 블록·키·폴더가 우리 산출물인지, 같은 PC의 다른 프로젝트 기록이 쓰는지 먼저 확인하고, 아니면(또는 다른 프로젝트가 쓰면) 지우지 않는다. 제거 후 기록은 00 STEP 3 질문 ②대로 전환한다(항목만이면 `01 vX.Y(<항목> 미선택 — 사용자 해제)`, 전부면 `미선택: 01(사용자 해제)`).

**STEP 4 — 확인.** 무엇을 만들었는지 요약 보고 → **§검증** → 승인 후 커밋 안내(§E 커밋 규칙).
**§검증** — 두 축을 **둘 다** 증거로 낸다(대상이 **글로벌 전용**이면 ⓓⓔ를 안 만드니 ②는 `해당 없음`을 명시해 갈음하고, ①의 ⓐ·ⓑ 실측이 필수 증거다 — 위 "글로벌(PC)뿐이면" 규칙과 짝). ① **글로벌**: `/` 자동완성으로 `/resume`·`/wrap`·`/dropin-apply`·`/dropin-check`·`/dropin-update`·`/dropin-sync`·`/dropin-pick`·`/scope`(§D-5 — 자동완성을 볼 수 없는 비대화형 실행이면 §D-4 스킬 실물 파일 존재로 대체). ⓐ 또는 ⓖ를 적용했으면 `~/.claude/CLAUDE.md` **실재(ⓖ면 `## 10.` 줄 포함) + `/context`의 Memory files 목록에 실제로 로드됐는지**(§D-5 — 파일 실재만 보면 위치·제외 설정 때문에 안 읽히는 경우를 놓친다. `/context`는 사용자 명령이라 **비대화형이면 파일 실재로 대체**하고, 이번 세션에서 만든 파일이라 목록에 없으면 실패로 단정하지 말고 `새 세션에서 /context 재확인` 대기 메모로 남긴다), **ⓑ는 글로벌 `settings.json`의 `deny` 시크릿 차단(+hooks를 넣었으면 `hooks` 키)을 실측**한다 — "빼지 않는다"로 필수화한 항목인데 이 확인이 없으면 프로젝트 deny만 보게 된다. §F-2 **B·C를 골랐으면 스킬 본문이 해당 변형인지 내용으로 확인**(예: B의 단위 판별 서술) — 실물 존재만 보면 A가 그대로 남아 있어도 통과한다. **ⓕ를 골랐으면 `~/.claude/settings.json`의 `modelSettings`에 §D-6 설치 때 확인한 가용 모델 ID 키가 들어 있는지 실측**한다(예시 블록의 키가 아니다 — 키·값을 달리 정했으면 그 사실을 기록에 남긴다. 하위 모델 기본값이 이미 `medium`이라 `ⓕ 키 없음`으로 기록했으면 키 부재가 정답이고, `/effort` 슬라이더 확인으로 갈음한다 — §D-6) — 산출물이 글로벌 파일이라 ①에 속한다. 안내만 하던 항목이 파일을 쓰는 항목이 됐으므로, 실측 없이는 "골랐다"와 "적용됐다"가 갈린다. ② **프로젝트 산출물**: 이번에 만든 것의 **파일 경로를 실제로 조회해** 보고 — ⓓ `docs/PROJECT_PLAN.md`·`PROGRESS.md`·`DECISIONS.md`(단위 분할이면 그 경로)·`CLAUDE.md`의 §F-1 블록·`.gitattributes`(`git check-attr merge docs/PROGRESS.md` = `union`) / ⓔ `.claude/settings.json`(JSON 파싱 성공 + `deny`에 시크릿 차단 존재 + `additionalDirectories`가 있으면 각 경로가 **이 머신에 실재하고 상대 경로**인지 — §F-3 폴백으로 `.claude/settings.local.json`에 절대경로를 넣었으면 **그 파일의 경로도 같은 기준으로 실재 확인**) / §F-5를 적용했으면 `.gitignore`의 개인 파일 패턴, A-1(통합)이면 루트 라우터 `CLAUDE.md`(§F-2 D) 실재도 함께. **①만 보면 검증이 통과한다** — 그 스킬들은 글로벌이라 이 프로젝트에 아무것도 안 만들어도 뜬다(신규 설치에서 `docs/`가 통째로 빠져도 "검증 OK"가 나온다). **적용 기록**: 대상 `CLAUDE.md` 맨 아래 `<!-- dropin-applied: … -->` 한 줄에 이 문서의 **현재 버전**(최상단 "문서 버전" 표기에서 읽음)을 `01 vX.Y` 형식으로 추가/갱신한다(형식·재적용 규칙은 00 §A — 00 없이 단독 적용해도 남긴다). **글로벌만 적용(대상이 PC뿐)이면 `~/.claude/CLAUDE.md`에 `<!-- dropin-applied(글로벌 · 머신=<이름>): … -->`처럼 스코프·머신 한정자를 붙인다**(00 §A STEP 5 형식과 동일 — 글로벌은 PC당 하나라 밝히지 않으면 백업 미러에서 여러 PC 기록이 서로를 덮는다. `<이름>`에는 OS 호스트명을 그대로 쓰지 않는다 — 스킬 `별칭=`과 다른 축이다).

> 원칙: **승인 없이 대량 변경·커밋하지 않는다.** 시크릿(.env·키·인증서)은 읽지도 커밋하지도 않는다.

---

## B. 내 환경은? (판별표)

| 유형 | 언제 | 프로젝트 셋업 |
| --- | --- | --- |
| **🅱️ 단일 repo (B)** | 독립 repo 1개 | §E-1 |
| **🅰️ 통합 A-1** | 여러 repo가 **한 상위 폴더 아래** 나란히 | §E-2 (+ 선택 §E-4 루트 레이어 — **기본 아니오**) |
| **🅰️ 통합 A-2** | 여러 repo가 **흩어져** 있음 | §E-2 (+ 선택 §E-4 — **기본 아니오**. 단 `--add-dir` 필요) |
| **➕ MSA 단위분할** | 위에 더해 **동시성 ⓒ**(여러 명·같은 갈래) 또는 ⓑ에 갈래 셋 이상 | §E-3 를 각 repo에 추가 적용 |
| **혼합형** | 상위 폴더 아래에 **독립 repo와 비-git 폴더가 섞여** 있음 | 통합 레이어(§E-4)는 그대로 두고, **단위별로 git 여부를 따로 판정**한다 — 비-git 단위엔 아래 면제를 개별 적용하고 커밋은 상위 repo에서 수행. `/resume`·`/wrap`의 "루트+하위 각각 git status"도 git 단위에만 돌린다. **비-git 단위의 기록 위치는 우선순위로 정한다** — ① 그 단위 안에 자체 `docs/`가 있으면 거기(면제를 그 단위에 개별 적용) ② 없으면 상위 repo의 `docs/<단위>/`(§F-2 C 판별) — **둘 다 만들지 않는다**(두 곳에 생기면 어느 쪽도 정본이 아니게 된다) |
| **비-git 폴더** | `.git` 없음 | `git init` 권장(기록·재개 체계의 전제) — 원치 않으면 docs 체계만 적용하고 **git에 의존하는 것 전부**를 건너뛴다: /resume·/wrap의 git 단계(pull·status·커밋 안내), §E-1의 `git add`·커밋 절차, §F-4 `.gitattributes`·§F-5 `.gitignore` 등 **git 전제 산출물**(git 없이는 아무 효과가 없다 — 목록을 세지 말고 ⓓ에서 git에 걸리는 것 전부), 00 STEP 5의 커밋 안내 |

> MSA 단위분할은 **동시성 대응**이지 repo 수 문제가 아니다. 1인/저동시성이면 flat docs로 충분(단위분할 불필요).

---

## C. 불변 원칙 (모든 환경 공통) 🟢
1. **2층 모델** — repo *간*(cross-repo, `additionalDirectories`, 방법 A) 과 repo *안*(단위 분할) 은 별개 층. 독립 적용.
2. **폴더 분할 = 정책 / `merge=union` = 충돌 안전망** — 폴더로 쪼개도 같은 파일에 몰리면 충돌은 그대로다. 분할은 정리·타겟팅용, 동시 append 충돌은 `merge=union`이 자동 병합.
3. **토큰 진실** — `docs/`는 자동 선로딩 안 됨(필요 시만 읽힘). "구조로 토큰 절감"은 사실 아님. 분할 기준은 정리·타겟 정확도.
4. **방법 A** — 한 작업이 여러 대상(repo/단위)을 건드리면 **각 대상에 기록**(주 대상 본문 + 나머지 `[공통]` 교차 한 줄 + 링크).
5. **git-status 우선 재개(v8)** — `/resume`는 커밋 히스토리 전에 **미커밋 변경·현재 브랜치**로 "진행 중 작업"을 먼저 발견한다. 미커밋을 방치하면 다음 세션이 놓친다 → `/wrap` 후 커밋 습관화.
6. **커밋은 repo별로 따로**(독립 git). 루트 개인 레이어는 개인 소유, 팀 repo는 공유.
7. **시크릿 분리가 근본** — Read/Edit deny 규칙은 파일 도구뿐 아니라 Bash 안의 "인식되는 파일 명령"(`cat`·`head`·`tail`·`sed` 등)에도 적용된다. Read deny는 같은 경로의 **Edit·Write까지 차단**(편집 v2.1.208+·쓰기 v2.1.228+, 새 파일 생성 포함. NotebookEdit만 미포함이라 별도 Edit deny 필요). 그러나 **임의의 서브프로세스**(python/node 스크립트가 파일을 직접 여는 경우)는 못 막는다(부분 안전망) — OS 수준 제한은 **샌드박스**(§J, macOS·Linux·WSL2 — 보안 경계는 아니다)의 `denyRead`·`sandbox.credentials`가 담당. 진짜 비밀은 레포에 두지 않는다.

---

## D. 글로벌 셋업 (PC당 1회) — 전 환경 공통

> 아래 명령 블록은 Windows(PowerShell) 기준이다 — macOS·Linux는 홈을 `~`로 읽고 D-1을 `mkdir -p ~/.claude/skills/{resume,wrap,dropin-apply,dropin-check,dropin-update,dropin-sync,dropin-pick,scope}`로 대체한다(만드는 내용물 D-2~D-4는 OS 무관. OS별 CLI 설치 분기는 04 §2와 같은 방식).
> **Windows — Git for Windows 권장**(감지·권고만, 설치는 사용자): 네이티브 Windows에서 `git --version`이 실패하거나 Git Bash(`bash.exe`)가 없으면 Git for Windows(`git-scm.com/downloads/win`) 설치를 한 줄로 권한다(그 세션 1회). 있으면 **Bash·Monitor 도구**가 열려 bash 문법을 전제한 명령·훅이 그대로 돌고, 없으면 셸 도구는 PowerShell 하나다(공식 setup: 권장이되 선택). 깔아도 PowerShell 도구는 함께 남는다(claude.ai·Console 계정 기본 켜짐 · Bedrock·Agent Platform·Foundry는 `CLAUDE_CODE_USE_POWERSHELL_TOOL=1`) — 단 그 상태에서 `Bash` deny는 `Bash(git push *)` 같은 범위 지정 규칙이라도 PowerShell 도구를 경고 없이 끈다(`PowerShell(...)` 규칙이 하나라도 있거나 `CLAUDE_CODE_USE_POWERSHELL_TOOL=1`이면 유지 — §D-3 블록은 그 규칙이 있어 유지된다). 깔았는데 Bash 도구가 안 뜨면 `settings.json` `env`에 `"CLAUDE_CODE_GIT_BASH_PATH": "C:\\Program Files\\Git\\bin\\bash.exe"`(실제 경로 — JSON이라 백슬래시를 두 번 쓴다)를 넣고, **새 세션**에서 Bash 도구로 `echo $BASH_VERSION`이 나오는지로 확인한다. 이 문서는 설치하지 않으므로 제거 절차도 두지 않는다(앱 제거는 OS 몫 — 설치 항목이 아니다). **세션을 여럿 함께 돌리면** Windows Terminal의 탭=프로젝트·분할 패널=세션 구성도 함께 권한다 — 같은 탭의 둘째 패널부터는 `claude --worktree <이름>`으로 각자 워크트리에서 띄우고(같은 폴더 동시 세션은 기본이 워크트리 — §F-1), 끝난·승인 대기 세션은 `preferredNotifChannel: "terminal_bell"`(데스크톱 알림 기본 목록에 없는 터미널에 공식 terminal-config가 안내하는 값)로 벨을 울려 찾는다. 단계별 안내(Windows Terminal 벨·분할 단축키·레이아웃 스크립트): `https://claude.ai/artifact/JT7ewXKhrnFZzeVhRJY31s` — 외부 참고 페이지라 이 문서가 설치하지 않는다. **터미널을 닫아도 세션을 살려 두려면** tmux류 멀티플렉서를 따로 깔지 않고 agent view를 쓴다(`claude --bg "<작업>"`로 시작·`claude agents`로 목록 — research preview): 별도 supervisor가 돌려 터미널을 닫거나 절전해도 이어지고 기본은 `.claude/worktrees/` 아래 워크트리로 격리된다 — 단 `/bg`·`←`로 보낸 세션은 격리를 건너뛰어 같은 폴더에서 돌고(같은 폴더 동시 세션이 된다 — §F-1 규칙을 따른다), PC를 끄거나 재시작하면 실행 중 세션이 멈추며(대화는 남아 attach·답장으로 재개), 세션마다 구독 쿼터를 따로 쓴다(공식 agent-view, 2026-11-16 확인).

### D-1. 폴더
```powershell
Set-Location $HOME
New-Item -ItemType Directory -Path .claude/skills/resume -Force
New-Item -ItemType Directory -Path .claude/skills/wrap -Force
New-Item -ItemType Directory -Path .claude/skills/dropin-apply -Force
New-Item -ItemType Directory -Path .claude/skills/dropin-check -Force
New-Item -ItemType Directory -Path .claude/skills/dropin-update -Force
New-Item -ItemType Directory -Path .claude/skills/dropin-sync -Force
New-Item -ItemType Directory -Path .claude/skills/dropin-pick -Force
New-Item -ItemType Directory -Path .claude/skills/scope -Force
```
> 글로벌 스킬 폴더는 항상 `~/.claude/skills/`다 — 프로젝트 안에 만들지 않는다. 위 폴더들이다(개수는 세지 않는다 — R14, 늘어나면 이 문장 대신 위 코드블록이 정본이다) — §D-4가 `dropin-` 계열과 `scope`를 복사해 넣고 §D-5가 **위 폴더 전부**의 자동완성을 성공 기준으로 삼는다.
> **별칭**: 00 STEP 3의 `별칭=`이 `없음`이 아니면 **위 폴더명에 그대로 적용**한다(`dandi-resume`·`resume-dandi`). 폴더명을 바꾸면 **각 `SKILL.md`의 frontmatter `name:`도 같은 값으로** 바꾼다 — 둘이 다르면 `/` 메뉴에는 `name:` 값이 뜨고 폴더명으로도 불려 이름이 두 벌이 된다. 본문 치환 규칙은 §F-2 서두. **00 없이 단독 적용이면 그 자리에서 묻는다**(기본 `없음`).

### D-2. 글로벌 `CLAUDE.md` (행동 규칙) — `~/.claude/CLAUDE.md`
> 🔴 **아래 블록이 유일한 정본이다 — 이것만으로 완전한 글로벌 `CLAUDE.md`가 나온다.** 어느 저장소를 가졌든 **설치 결과는 같아야 하므로**(개발 저장소로 깔든 배포 저장소로 깔든 동일한 최신 구성), 설치는 **문서 블록만** 보고 한다. **`global-config/` 미러를 설치 소스로 쓰지 않는다**(예외: §D-4의 `global-config/skills/dropin-apply`·`dropin-check`·`dropin-update`·`dropin-sync`·`dropin-pick`·`scope`는 배포되는 설치 자산이다 — 목록의 정본은 배포 워크플로의 복사 대상이다) — 그것은 유지보수자가 자기 PC의 `~/.claude`를 되살리려고 두는 **사설 백업**이고 개발 저장소(`claude-dev`, 비공개)에만 있어, 미러를 읽는 순간 **가진 저장소에 따라 결과가 갈린다**(가진 사람은 개인 스킬·머신 키까지 얹힌 구성을, 없는 사람은 골격을 받는다). 미러를 "정본"으로 가리키면 배포본 설치자가 **없는 파일로 보내져 골격조차 못 깐다**. 이 블록에 부족한 것이 있으면 **그것은 이 블록의 결함**이니 여기를 고친다 — 사용자가 다른 데서 구해 오게 하지 않는다. **`dropin-applied` 줄은 00 STEP 5가 이 PC 기준으로 새로 쓴다** — 다른 PC의 줄을 옮기면 하지도 않은 설치를 주장하고 `/dropin-check`가 그것을 1차 근거로 믿는다.
```markdown
# CLAUDE.md (Global)
## 0. 우선순위 — 프로젝트 CLAUDE.md와 모순되면 프로젝트가 이긴다(나중 로드·더 구체). 단 deny·시크릿·확인 요구는 엄격한 쪽.
## 1. Think Before Coding — 가정 명시, 불확실하면 질문, 해석 갈리면 제시.
## 2. Simplicity First — 요청 이상 금지, 1회용 코드 추상화 금지.
## 3. Surgical Changes — 범위 외 코드 손대지 않기, 기존 스타일 따르기.
## 4. Goal-Driven Execution — 수정 전 검증 기준 먼저, 다단계는 짧은 계획.
## 5. Output Style — 간결하게, 전체 파일 재출력 금지(변경분만), 간결은 분량에만(경어가 있는 언어면 정중체 유지).
## 6. File Reference — 파일은 @경로/파일명으로 참조.
## 7. Compaction Priority — 압축 시 보존: 수정 파일·대기 작업·최근 결정·미해결.
## 8. Secret Safety — .env·키·인증서 읽거나 cat 금지, 시크릿은 환경변수로.
## 9. 적용 범위 지침이 필요한 스킬 — 이번 설치가 실제로 깐 스킬 중 **언제 쓰고 언제 안 쓰는지를 정해둬야 하는 것만** 적는다(설치 목록이 아니다 — 인벤토리는 `~/.claude/skills/` 실물이 정본이라 **개수를 여기 적으면 스킬이 늘 때마다 조용히 틀린다**). 항목마다 ⓐ 경로·스코프 ⓑ 호출 방법(`/이름` — **별칭을 붙였으면 붙인 이름**) ⓒ 적용 권장·비권장 ⓓ 우선순위·비용 주의를 한 줄씩.
## 10. 작업 중 구성 추천 — 이 폴더에 `dropin-applied` 기록이 있고 작업이 드롭인 항목이 필요한 상태에 새로 걸리면(예: 테스트·CI 첫 도입 · 프론트엔드 스택 추가 · `docs/features/` 생성) 현재 작업을 마친 뒤 한 줄로 추천하고, 수락하면 `/dropin-apply 추천`. 같은 세션 같은 항목 1회, 승인 없이 설치하지 않으며, 기록에 `추천 거절`·`해당 없음`·`팀 구성 우선`이 붙은 항목은 다시 권하지 않는다. 신호 정본은 00 §C-2 감지 열. 보안검사·배포 전 보안 점검을 요청받으면 이 프로젝트의 스택·CI·배포 방식에 맞는 조합도 함께 추천한다 — 차단은 결정적 검사(시크릿·의존성·정적 분석을 CI에서), AI 리뷰(내장 `/security-review` 등)는 사람이 확인하는 권고 층으로 두고, 도구는 당일 공식 문서로 확인하며 승인 없이 설치하지 않는다(기준은 04 푸터).
```
> 🔟 **`## 10.`은 ⓖ를 골랐을 때만 넣는다**(최소·권장·전체 모두 기본 포함). ⓐ를 안 골라 위 블록이 없으면 이 한 줄만 파일 끝에 붙인다 — 같은 PC에서 다른 프로젝트도 이 한 줄을 읽으므로 **개인 글로벌**에 둔다(프로젝트 `CLAUDE.md`에 커밋하지 않는다).
> 🔴 **§9를 빼지 않는다** — 위 블록에서 유일하게 **이번 설치의 결과로 채워지는 절**이라, 없으면 깐 스킬을 언제 쓰는지 아무 데도 적히지 않는다. 스킬을 하나도 안 깔았으면 절 자체를 생략한다(빈 절을 남기지 않는다). **개인 PC의 실제 §9를 베껴 넣지 않는다** — 그 PC에만 있는 스킬이 섞이면 없는 명령을 가리킨다.
> 🔴 **§0의 근거**: 공식은 두 파일의 우선순위를 **정하지 않는다** — 로드 순서만 "넓은 범위 → 구체적인 범위"(사용자 다음에 프로젝트)이고, *"두 규칙이 모순되면 Claude가 임의로 하나를 고를 수 있다"*고만 적는다. 그래서 §0은 **우리가 정하는 판정 규칙**이지 공식 동작이 아니며, **모순을 남겨도 된다는 허가도 아니다** — 겹치는 규칙은 한쪽에서 지우는 것이 먼저고 §0은 그럼에도 남은 충돌의 최후 판정이다.
> 팁: CLAUDE.md가 200줄을 넘보면 **`.claude/rules/*.md`** 로 주제별 분리(전역 `~/.claude/rules/`도 지원). rules 파일에 `paths:` frontmatter(glob)를 주면 **해당 경로 파일을 다룰 때만 로드**돼 컨텍스트를 아낀다. HTML 주석(`<!-- -->`)은 로드 시 제거되므로 유지보수 메모용으로 사용 가능. 지시는 평이하게 쓴다 — `IMPORTANT`·대문자 같은 강조를 쌓으면 최신 모델이 그 규칙을 과하게 적용한다. 예외 없이 지켜야 할 것은 hooks·`permissions.deny`(§D-3)로 옮기고, 줄이 묻히면 강조 대신 파일을 줄인다.

### D-3. 글로벌 `settings.json` (deny + hooks) — `~/.claude/settings.json`
```json
{
  "autoMemoryEnabled": true,
  "attribution": { "commit": "", "pr": "", "sessionUrl": false },
  "permissions": {
    "deny": [
      "Read(**/.env)", "Read(**/.env.*)", "Read(**/*.pem)", "Read(**/*.key)", "Read(**/*.p12)",
      "Bash(cat *.env)", "Bash(cat *.env.*)", "Bash(cat *.pem)", "Bash(cat *.key)",
      "Bash(type *.env*)", "Bash(Get-Content *.env*)", "Bash(gc *.env*)",
      "PowerShell(Get-Content *.env*)", "PowerShell(Get-Content *.pem)", "PowerShell(Get-Content *.key)",
      "Read(**/node_modules/**)", "Read(**/.next/**)", "Read(**/dist/**)", "Read(**/build/**)",
      "Read(**/out/**)", "Read(**/target/**)", "Read(**/.gradle/**)", "Read(**/vendor/**)", "Read(**/coverage/**)",
      "Read(**/*.jar)", "Read(**/*.class)", "Read(**/*.log)"
    ]
  },
  "hooks": {
    "SessionStart": [ { "matcher": "compact", "hooks": [
      { "type": "command", "command": "echo 'compact 후 컨텍스트 복구: docs/PROGRESS.md 최상단과 docs/PROJECT_PLAN.md를 다시 읽고 현재 상태를 재확인하라. 압축 전 미기록 결정이 있었다면 먼저 /wrap을 안내하라.'" } ] },
      { "matcher": "clear", "hooks": [
      { "type": "command", "command": "echo 'clear 후 새 컨텍스트: /resume으로 재개하라. 직전 세션에 미기록 결정이 있었다면 먼저 /wrap을 안내하라.'" } ] } ]
  }
}
```
> 🔴 **deny 현행 동작**: ① Read/Edit deny는 파일 도구 + Bash 안의 인식되는 파일 명령(`cat`/`head`/`tail`/`sed` 등)까지 적용. Read deny는 같은 경로 **Edit·Write도 차단**(편집 v2.1.208+·쓰기 v2.1.228+, NotebookEdit만 미포함). ② `cat`·`ls`·`head`·`grep` 등은 작업 디렉터리 안에서 **기본 무프롬프트 읽기전용 내장 명령**(목록 비설정)이라, 특정 명령에 프롬프트를 강제하려면 위처럼 ask/deny 규칙이 필요. ③ python/node 스크립트가 파일을 직접 여는 **서브프로세스 우회는 여전히 가능** → **근본은 시크릿을 레포에서 분리**(§C-7), OS 수준 차단은 샌드박스(§J). ④ **PowerShell 툴 규칙은 별칭을 자동 정규화** — `PowerShell(Get-Content *)` 하나로 `gc`·`type`·별칭까지 매칭(대소문자 무관). `Bash(...)` 문자열 매칭엔 정규화가 없으므로 Git Bash 병용 환경은 기존 3종(type/Get-Content/gc)도 유지. ⑤ deny는 **집합**이라 배열 순서는 무관하다(실물과 순서가 달라도 차이 아님). ⑥ 경로 규칙 참고: 맨 파일명은 gitignore 의미로 **모든 깊이에 매칭**(`Read(.env)` ≡ `Read(**/.env)`), Windows 경로는 POSIX 정규화(`//c/**/.env`). **앵커는 슬래시 개수가 정한다** — `path`·`./path`·`**/x`는 **작업 디렉터리**, `/path`(슬래시 **하나**)는 **그 설정 파일의 위치**, `//path`는 파일시스템 루트, `~/path`는 홈이다. 함정은 슬래시 하나다: 사용자 설정의 `Read(/secrets/**)`는 절대 경로처럼 보이지만 실제로는 `~/.claude/secrets/**`를 막는다. 위 목록이 `**/`로 시작하는 것은 작업 디렉터리 기준으로 그 프로젝트를 덮기 위해서이고, **상위 디렉터리나 다른 프로젝트까지** 덮으려면 `//**/` 형태가 필요하다. hooks 매처는 **`|` 또는 `,`로 나열한 정확 문자열, 그 밖의 문자가 섞이면 정규식** — 철자 엄격(`SessionStart`=`startup`·`resume`·`clear`·`compact`·`fork`, `PreCompact`=`auto`·`manual`).
> 🟡 `includeCoAuthoredBy`는 deprecated → `attribution` 객체(`commit`·`pr`·`sessionUrl`)로 대체. 빈 문자열 `""` = 표기 숨김이되, **전부 없애려면 `sessionUrl: false`까지 필요**(기본 true — 클라우드·Remote Control 세션에서 `Claude-Session` 트레일러가 붙는다). 축약형 `"attribution": false`(v2.1.281+)는 **쓰지 않는다** — 구버전 CLI는 그 값을 담은 settings 파일을 **통째로 건너뛰어** 같은 파일의 deny까지 잃는다(공식도 여러 버전이 읽는 파일엔 객체형을 권한다).
> 테마(dark/light)는 settings.json `theme` 키로도 정할 수 있으나 개인 취향 키라 위 블록엔 넣지 않는다 — 세션에서 **`/config`**(또는 `/theme`)로 설정.
> 선택 확장(실사용 예): `SessionStart`에 `"startup"` 매처(새 세션 시작 시 안내 한 줄 — 예: `echo '[시스템] 통합 워크스페이스 초기화 완료'`), `PreCompact`에 `"manual"` 매처(`/compact` 선행 `/wrap` 게이트 — exit 2로 압축을 실제 차단, 판정은 `docs/**/PROGRESS.md` 변경 유무) — 위 블록의 `hooks`에 추가해 쓸 수 있다(`manual` 게이트는 코드가 길어 아래에 따로 싣는다).
> **재적용 때 지울 것**: v1.132까지 기본으로 깔던 `PreCompact` `auto` 경고 훅(명령이 `echo "[PreCompact] auto-compact 발동`으로 시작) — exit 0의 stderr라 Claude에도 화면에도 닿지 않는다. 그 항목만 지우고 같은 배열의 `manual` 게이트·사용자 훅은 남긴다(배열이 비면 `PreCompact` 키도 지운다).
> 🔴 **위 블록이 유일한 정본이다** — §D-2와 같은 이유(설치 결과는 가진 저장소와 무관하게 같아야 한다). 구성 성격 키(`permissions.deny`·`hooks`·`attribution`·`autoMemoryEnabled`)는 **여기서 완결된다**. `global-config/settings.json`(개발 저장소 전용 사설 백업)은 설치 소스가 아니며, 거기에만 있는 deny 항목은 **그 PC의 개인·업무 경로**라 애초에 배포 대상이 아니다(사내 시크릿 폴더 패턴 등 — 공개 저장소에 올리면 조직을 특정하는 식별자가 된다). 그러므로 **미러가 더 길다고 이 블록이 부족한 것이 아니다** — 부족한 것은 여기에 채우고, 개인 경로는 각 PC의 `settings.json`에 직접 추가한다.

**선택 확장 — `PreCompact` `manual` 게이트**(Windows 전용 — `"shell": "powershell"`. macOS·Linux엔 병합하지 않는다: 실행할 수 없는 셸을 부른다). `/compact`를 직접 실행할 때 `/wrap` 흔적(`docs/**/PROGRESS.md`가 미커밋 변경이나 직전 커밋에 있음 — 비-git 폴더면 오늘 수정)이 없으면 exit 2로 막고, 5분 안에 다시 실행하면 통과시킨다. 쓰려면 위 블록 `hooks`에 `PreCompact` 배열을 두고(없으면 만든다) 이 항목을 더한다:

```json
{
  "matcher": "manual",
  "hooks": [
    {
      "type": "command",
      "shell": "powershell",
      "timeout": 15,
      "statusMessage": "wrap-gate: /wrap 선행 확인 중",
      "command": "$d=@(Get-ChildItem docs -Recurse -Filter PROGRESS.md -EA SilentlyContinue); if($d.Count -eq 0){ Write-Output '[wrap-gate] 이 폴더에서 기록 파일(docs/**/PROGRESS.md)을 찾지 못함 - 참고: /wrap > /clear > /resume 권장'; exit 0 }; $k=((Get-Location).Path.ToLower() -replace '[^a-z0-9]','_'); if($k.Length -gt 80){ $k=$k.Substring($k.Length-80) }; $m=Join-Path $env:TEMP ('claude-compact-override-'+$k); if((Test-Path $m) -and (((Get-Date)-(Get-Item $m).LastWriteTime).TotalMinutes -lt 5)){ [System.IO.File]::Delete($m); Write-Output '[wrap-gate] override 확인 - 압축 진행'; exit 0 }; if(Test-Path $m){ [System.IO.File]::Delete($m) }; $git=[bool](git rev-parse --is-inside-work-tree 2>$null); if($git){ $ok=([bool](@(git status --porcelain 2>$null) -match 'PROGRESS\\.md')) -or ([bool](@(git diff-tree --no-commit-id --name-only -r HEAD 2>$null) -match 'PROGRESS\\.md')); $why='PROGRESS.md가 직전 커밋에도 미커밋 변경에도 없음' } else { $ok=[bool](@($d | Where-Object { $_.LastWriteTime.Date -eq (Get-Date).Date })); $why='비-git 폴더 - PROGRESS.md가 오늘 수정되지 않음' }; if($ok){ Write-Output '[wrap-gate] /wrap 흔적 확인(PROGRESS.md 변경) - 압축 진행. 참고: /clear > /resume이 요약 왜곡 없이 더 안전하다'; exit 0 }; New-Item -ItemType File -Path $m -Force | Out-Null; [Console]::Error.WriteLine('[wrap-gate] /compact 차단 - /wrap 흔적 없음('+$why+'). 권장: /wrap > /clear > /resume. 그래도 압축하려면 5분 내 /compact 재실행'); exit 2"
    }
  ]
}
```

### D-4. 기본 `/resume`·`/wrap` + `dropin-` 계열 스킬(재적용·점검·최신화) (단일 repo용 기본형) — §F-2 A 참조. (통합/MSA는 §F-2 B·C — 동명 스킬은 **개인(글로벌)이 프로젝트를 이기므로** 글로벌 쪽을 교체한다, §F-2 주의)
- **`/dropin-apply`**(구성 재적용 — 문서·스킬 실물·설정을 00 절차로 한 번에. 자연어 "이 문서를 학습해서 적용해줘"와 같은 일을 하는 슬래시 진입점이라, 진입점이 자연어뿐이면 존재를 모르는 사람에게는 없는 것과 같다)·**`/dropin-check`**(적용 상태 점검, 읽기 전용)·**`/dropin-update`**(문서 사본 최신화, 승인 후 교체)·**`/dropin-sync`**(update→check→apply를 순서대로 한 번에 — 각 스킬의 SKILL.md를 읽어 수행하며 절차는 각 스킬이 정본)·**`/dropin-pick`**(설치 형태 분류만 골라 설치 — 구성만·MCP만·플러그인만 등, 절차·분류 표는 00 §C-5가 정본)는 환경 무관 **글로벌 스킬** — 문서 저장소의 `global-config/skills/<이름>/SKILL.md`를 `~/.claude/skills/<이름>/`로 복사한다(로컬 클론 없으면 raw — 바이트 그대로, 00 STEP 1: `https://raw.githubusercontent.com/EleninJayTech/claude/main/global-config/skills/dropin-check/SKILL.md` · 같은 경로의 `dropin-apply`·`dropin-update`·`dropin-sync`·`dropin-pick`). 설치 전 같은 이름 구형 `commands/`가 있으면 제거(§F-2 주의). 이 스킬들은 **설치 유형 무관 동작 보장** — 프로젝트 사본 / 로컬 클론 참조 / raw 직접(사본·클론을 나중에 지워도 계속 동작), 판별 근거는 00 STEP 5 기록의 `출처=` 필드(그 필드가 도입된 이후 기록 — 없으면 각 스킬이 사본→클론→raw 순으로 판별한다). **별칭은 받는 쪽 폴더명에만 붙인다** — 복사 **원본** 경로(`global-config/skills/dropin-check/…`·위 raw URL)는 문서 저장소 쪽이라 **바뀌지 않는다**. 원본까지 별칭으로 바꿔 부르면 raw가 404다. **재적용 감지는 존재가 아니라 내용으로 한다** — 이 스킬들은 배포본이 있으므로 설치본을 원본과 줄바꿈 정규화 후 대조해(03 §9 감지의 대조 규칙과 같다 — 별칭 치환 자리는 차이로 치지 않는다) 다르면 그 스킬의 재적용 기본값을 `재구성`으로 둔다. 원본을 못 받았으면 "내용 미확인"으로 보고한다.
- **`/scope`**(세션 범위 선언 — `/scope <작업>`으로 이 세션이 할 일을 한 번 선언하면 그 작업과 사이드이펙트 수정·검증·규칙이 요구하는 기록까지만 하고 멈춘다. 관련돼 보이는 수정·다음 작업 착수·후속 제안은 하지 않고 완료 보고 끝 `범위 밖 발견:` 목록에 한 줄로 남긴다 — §D-2 `## 10.` 추천도 그 목록의 한 줄이 된다)도 환경 무관 **글로벌 스킬**이다 — 위와 같은 방식으로 `global-config/skills/scope/SKILL.md`를 `~/.claude/skills/scope/`로 복사한다(raw는 위 URL과 같은 경로의 `scope`). **수동 호출 전용**(`disable-model-invocation: true`)이라 부르지 않으면 아무 동작도 바꾸지 않는다. **지침이지 강제가 아니다** — hook처럼 막지 못하고 Claude가 따르는 규칙일 뿐이다. 선언은 `/clear` 전까지 유효하고, 긴 세션에서 흐려지면 다시 선언한다. 별칭·재적용 감지는 위 `dropin-` 계열과 같다(내용 대조 — 직접 만든 동명 사본이 배포본과 다르면 기본 `재구성`이라 배포본으로 교체된다). 본문의 `/wrap`·`/resume` 토큰은 §F-2 별칭 치환 규칙을 따른다.

### D-5. 확인 — `claude` → `/` → `/resume`·`/wrap`·`/dropin-apply`·`/dropin-check`·`/dropin-update`·`/dropin-sync`·`/dropin-pick`·`/scope`(**별칭을 붙였으면 붙인 이름으로** — `/dandi-resume` 식. 원래 이름으로 찾으면 정상 설치를 실패로 오판한다) 자동완성 **+ 글로벌 `settings.json`의 `deny` 시크릿 차단 실측**(세션 스킬은 파일 복사만으로 뜨므로 자동완성만 보면 ⓑ가 통째로 빠져도 "성공"이 된다). **ⓐ를 적용했으면 `/context`의 Memory files 목록에 `~/.claude/CLAUDE.md`가 실제로 있는지도 본다** — 파일이 존재하는 것과 **세션에 로드되는 것**은 다르고, 로드되지 않으면 그 행동 규칙은 없는 것과 같다. 파일 실재만 확인하면 위치·제외 설정 때문에 안 읽히는 경우를 통째로 놓친다.

### D-6. 추론 강도(effort) 제어 — `/effort` 🟢
세션의 **사고(reasoning) 깊이**를 조절하는 슬래시 명령. 고른 값은 **모델별로** settings.json `modelSettings`에 저장된다(v2.1.257+ — 모델마다 자기 저장값을 갖고, **`effortLevel`은 저장값 없는 모델의 기본값**으로 격하 — 단 User 스코프의 최상위 `effortLevel`은 **Opus 5.5 이후 모델엔 적용되지 않는다**(v2.1.280+). `s`를 붙이면 세션 한정, `/effort auto`는 활성 모델의 저장값 제거).
- **단계(낮음→높음)**: `low` → `medium` → `high` → `xhigh` → `max`. **기본값은 `high`**(예외: Opus 4.7=`xhigh` · **Fable 5.2·Opus 5.5 이후·Sonnet 5.5 이후·Haiku 5.5=`medium`**). **단계 이름은 세대 간 같은 사고량이 아니다** — 공식 테스트에서 Opus 5.5 `medium`이 Opus 5 `high`와 같거나 앞선다.
- **모델별 지원**: Fable 5.2 · Fable 5.1 · Fable 5 · Opus 5.6 · Opus 5.5 · Opus 5 · Sonnet 5.6 · Sonnet 5.5 · Haiku 5.5 · Sonnet 5 · Opus 4.8 · Opus 4.7 = 전 단계(`xhigh` 포함). Opus 4.6 · Sonnet 4.6 = `xhigh` 없음(low/medium/high/max). 미지원 단계를 지정하면 **바로 아래 지원 단계로 자동 폴백**(예: Opus 4.6에서 xhigh→high).
- **새 모델은 자기 기본값으로 시작한다**: 저장값은 모델별이라 **새로 나온 모델은 이전 모델의 저장값을 물려받지 않는다**(v2.1.280+).
- **`/effort xhigh`**: high보다 깊은 추론, **최대(max) 바로 아래**. (안내문: *"Deeper reasoning than high, just below maximum"*)
- **`/effort` (인자 없이)**: 대화형 슬라이더. `/effort auto`는 모델 기본값으로 리셋. `/model` 화면에서도 좌우 화살표로 effort 조절 가능.
- **저장 제한**: `effortLevel`에 저장되는 건 `low`~`xhigh`뿐. **`max`는 세션 한정**(단 `CLAUDE_CODE_EFFORT_LEVEL`로는 지속 지정 가능).
- **`ultracode`**: effort 단계가 아니라 Claude Code 설정 — 굵직한 작업마다 **동적 워크플로(멀티에이전트 오케스트레이션)** 를 얹는다. **v2.1.284+는 독립 토글**이다 — `/effort ultracode [on|off]`(슬라이더에선 Tab)로 켜고 끄며 **effort 단계는 바뀌지 않는다**. `--effort ultracode` 플래그만 `xhigh`까지 함께 건다. 토큰 소모 큼.
- **`ultrathink`**: 프롬프트에 이 단어를 넣으면 **그 턴만** 깊은 추론 요청(세션 설정 불변). v2.1.311+ 터미널(VS Code·데스크톱은 v2.1.316+)에서 Opus 5.5 이후·Sonnet 5.5 이후·Haiku 5.5·Fable 5.1 이후이면(Bedrock·Google Cloud·Claude apps 게이트웨이는 v2.1.347+) 그 턴이 `xhigh`로 올라 토큰이 는다(`maxEffortLevel` 상한 안에서, 끄려면 `CLAUDE_CODE_DISABLE_ULTRATHINK`). "think hard"·"끝까지 해" 류는 키워드가 아니고 effort 설정을 넘지 못한다(재촉은 오히려 과작업을 부른다 — 깊이는 effort, 원하는 **범위**가 넓으면 `be ambitious`와 구체 항목(빈·오류 상태 등)을 적는다).
- **스코프**: `effortLevel`은 **User·Project·Local** 지원, 우선순위 **Managed > CLI > Local > Project > User**. 최상위 `effortLevel`은 User에서만 Opus 5.5 이후 모델이 무시하고, Project·Local·Managed·`--settings`에선 **모든 모델에 적용**된다. 세션 1회 오버라이드는 `--effort` 플래그·`CLAUDE_CODE_EFFORT_LEVEL` 환경변수(환경변수가 최우선).
- **원칙 — 모델은 별칭으로, effort는 그 모델의 기본값에서 출발한다**: 모델을 `opus`·`sonnet`·`haiku`·`fable` 별칭으로 고르면 새 세대가 나올 때 자동으로 최신을 가리킨다. 저장값(`modelSettings`·최상위 `effortLevel`)은 **기본값과 다를 이유가 있을 때만** 둔다 — 기본값과 같은 키는 하는 일 없이 정식 이름으로 버전에 묶여, 세대가 바뀌면 낡은 키로만 남는다. 서브에이전트·스킬 frontmatter `effort:`는 사정이 다르다(지정자가 없어 생략이 기본값을 뜻하지 않는다 — 02 §E).
- **모델별 저장값을 묶어 둔다 — 기본값과 다른 값을 둘 모델이 있을 때만**(`~/.claude/settings.json`, User 스코프 · 하위 모델 기본이 이미 `medium`이면 쓸 키가 없다 — 아래 "키는 기본값이 `medium`보다 높은 하위 모델에만"). 그러면 `/model`로 모델만 고르면 강도가 따라와, 매 작업 `/effort`를 다시 판단하지 않는다(02 §F-1 운용표의 `(자동)` 열 — 적지 않은 모델은 그 모델의 기본값이 그대로 `(자동)`이다). **키는 아래 예시를 베끼지 않는다** — `/model` 목록에서 **이 PC가 실제로 쓸 수 있는 모델의 전체 ID**를 먼저 읽고 그 값으로 채운다(Pro 요금제·Foundry 등에서 키가 가용 모델과 안 맞으면 저장은 되지만 아무 모델에도 적용되지 않는다):
  ```json
  {
    "modelSettings": {
      "<하위 모델 전체 ID>": { "effortLevel": "medium" }
    }
  }
  ```
  - 키는 **정식 모델 이름**(전체 ID — `claude-opus-5-5` 식)이다(`opus` 같은 별칭은 안 된다) — `/effort`에서 Enter로 확정할 때 CLI가 쓰는 키와 같아야 병합된다. 세대가 바뀌면 키도 갈아야 한다(`claude-fable-5` → `claude-fable-5-1`) — 묶음에 없는 새 모델을 묶으려면 `/effort <값>` Enter로 한 번 확정한다(키가 그 모델 ID로 저장된다).
  - **키는 기본값이 `medium`보다 높은 하위 모델에만 쓴다** — 이 PC가 쓰는 하위 모델의 기본값이 이미 `medium`이면(위 기본값 예외 목록) 쓸 키가 없다. 그땐 키를 만들지 않고 기록에 `01 vX.Y(ⓕ 키 없음 — 하위 모델 기본 medium)`을 남기며, 검증은 `/model <하위 모델>` 뒤 `/effort` 슬라이더가 `medium`인지로 갈음한다. 키는 그 모델의 별칭·`[1m]`·날짜 접미사·프로바이더 ID에 붙는다 — 이전 세대 키(`claude-opus-5-5`)는 새 세대(Opus 5.6)에 붙지 않으니 새 세대는 그 정식 이름 키로 쓴다(예시 키를 베끼면 쓰지 않는 모델에 붙는다).
  - **하위 모델이 `medium`인 것은 절약 옵션이 아니라 기본값이다.** 02 §F-1 운용표가 그 모델로 보내는 일은 **정형 반복 변환·단순 수정**인데, 그 범위에선 강도를 더 줘도 품질 이득이 작고 불필요한 추상화·예외 처리를 얹는 과잉 설계가 난다. **긴 자율 코딩은 다르다** — 공식 측정에서 Sonnet 5.5 `medium`은 `high`보다 SWE-bench Pro 부분집합 약 7점 낮았다(작업당 비용 약 59%). 그런 일은 이 자리로 보내지 않는다(02 §F-1). **품질이 같으면 싼 쪽이 옳다**는 기준(§0 원칙)이 그대로 적용되는 자리다. 상위 모델의 어려운 작업은 모델 기본값 그대로 두므로, 아끼는 구간과 아끼지 않는 구간이 모델 경계로 갈린다.
    - ⚠️ **그 모델로 테스트 작성·리팩터링을 돌릴 땐 세션에서 `high`로 올린다(최종 리뷰는 상위 모델 — 02 §F 불변)** — 엣지 케이스와 부작용을 봐야 하는 작업이라 여기선 강도가 품질로 이어진다(02 §F-1의 해당 행).
    - **상위 모델은 적지 않는다** — 그 모델의 기본값이 공급자가 보정한 출발점이다(현행 Opus의 기본값은 `medium`이지만 위 단계 비교대로 사고량이 적은 값이 아니라, 세션 저장값으로 `high`를 박으면 쉬운 작업까지 사고량이 는다 — 어려운 지점은 02 로스터·운용표가 따로 올린다). 박아 둔 전체 ID 키는 다음 세대에 효력을 잃고 갈아야 할 ID만 는다(같은 기준으로 일반 스킬 frontmatter에도 `effort:`를 두지 않는다 — [[DEC-20260916-bsjeong87-04]] ⓑ. 무거운 단발 호출(plan-*)과 02 로스터의 `effort:`는 의도된 차등이다 — [[DEC-20261008-bsjeong87-04]] ③). 상위 모델을 조정하고 싶으면 그때 키를 더한다. **새 모델이 나오면 첫 세션에 `/effort`로 현재 값을 한 번 확인한다.**
  - 이 키는 **머신 종속**이다(요금제·가용 모델이 PC마다 달라 값이 갈리는 게 정상) — `global-config/` 미러 대조의 "구성 성격 키"에 들어가지 않는다.
  - 감지: 이미 `modelSettings`가 있으면 **유지/재구성/교체**를 묻는다(R27). 키가 없어도 기록에 `ⓕ 키 없음`이 있으면 미설치로 보지 않는다(다시 제시하지 않는다). 검증: `/model <모델>` 뒤 `/effort` 슬라이더가 그 값을 가리킨다. 제거: 해당 키 삭제 또는 `/effort auto`.
  - 프로젝트 `.claude/settings.json`엔 넣지 않는다(아래 함정과 같은 이유 — 팀 전원에게 강제된다).
- **절약 프로필** (Pro 요금제·한도 관리 사용자 — 00 STEP 3에서 선택): 절약은 품질 유지 전제의 2순위이므로 **모델 배정 하향 + 낭비 제거**로만 아낀다(effort는 프로필로 갈리지 않는다 — 아래). **이 항목은 절약의 세션 습관만 다룬다** — 한도 축의 다른 값(여유·종량)과 사용 형태(병렬·조직·무인)가 바꾸는 것은 02 §F-3이 정본이다(값 목록은 00 §C-6).
  - 하위 모델은 기본값(또는 위 묶음)이 이미 `medium`이므로 **절약 프로필이 따로 더 내릴 자리는 상위 모델뿐인데, 거기서 아끼면 재작업이 더 비싸다**(아래 불변). 절약의 실제 레버는 effort가 아니라 **모델 열**(02 §F 절약 배정 — 일상도 Sonnet, 고난이도는 상위 모델)과 아래 컨텍스트 습관이다. 기본값이 `medium`보다 높은 모델을 묶음 없이 쓰면 세션을 `/effort medium`으로 시작하고, 어려운 작업에 들어갈 때만 `/effort high`↑(슬라이더 `s`로 세션 한정 — Enter는 저장값을 바꾼다). `ultracode`·`max`는 비권장(토큰 소모 큼).
  - 컨텍스트 절약 습관: 무관한 작업 전 `/clear`, 긴 세션은 `/compact <초점>`(§D-3 `manual` 게이트를 걸었으면 `/wrap` 뒤에 쓴다), CLAUDE.md 200줄 이하 + `.claude/rules/` 경로 스코프(§D-2 팁) — 매 턴 실려가는 고정 비용을 줄이는 게 가장 큰 절약. **원문 대신 걸러 낸 결과를 넘긴다** — 테스트·로그·문서 조회처럼 출력이 장황한 일은 서브에이전트에 맡겨 요약만 받거나, 스크립트·훅으로 걸러(로그는 `ERROR` 줄만, CSV는 집계 결과만) 넘긴다(공식 costs). 단 스택트레이스·수치·조항처럼 **정확한 문자열이 중요한 자료는 요약과 함께 원문 위치(파일:줄)를 넘겨** 필요할 때 원문을 보게 한다 — 요약만 넘기면 누락을 알아챌 수 없다.
  - **줄이지 않는 것**(품질 불변): 트리아지·spec·최종 리뷰의 상위 모델(02 §F), 검증 게이트(04) — 여기서 아끼면 재작업이 더 비싸다.
  - 한도 가시화: claude-hud(03) 설치를 권장 — 측정 없는 절약은 감이다.
  - **종량**(API 키·사용량 과금)이면 한도 대신 청구액이 제약이다 — 캐시 TTL이 5분이라(§D-7) 자리를 비운 뒤 이어 가면 전체를 다시 처리한다. 지출 한도는 사용자가 Console·조직 설정에서 확인한다.
- ✅ **권장 — 프로젝트 `.claude/settings.json`엔 `effortLevel`을 넣지 않는다(기본값 사용)**. 이유 3가지:
  1. **세션 단위 값이라 작업별 최적이 될 수 없다.** 같은 프로젝트에서도 상태머신 설계는 xhigh가, 문서 수정·조회는 medium이 맞다. 한 값으로 고정하면 둘 중 하나는 항상 틀린다. 작업에 맞추는 건 `/effort` 한 번이면 된다.
  2. **서브에이전트 차등에 쓸 수 없다.** effort를 에이전트별로 다르게 주려면 `.claude/agents/*.md`(또는 스킬 SKILL.md) **frontmatter의 `effort:` 키**에 적는다(`model:` 핀과 같은 자리, 공식 확정 — 값: low/medium/high/xhigh/max, 세션 값을 오버라이드하되 환경변수엔 밀림). 프로젝트 `effortLevel`을 올려도 에이전트별로 갈라지지 않는다 — 아래 함정 참고.
  3. **repo에 커밋돼 팀원 전원에게 적용된다.** 개인 취향·PC 성능·요금제가 다른데 한 값이 강제된다.
- ⚠️ **함정 — 프로젝트 값이 `/effort` 선택을 조용히 덮어쓴다**: `/effort`로 고른 값은 **User 스코프**에 저장되는데, 그 프로젝트 `.claude/settings.json`에 `effortLevel`이 있으면 Project가 이겨서 **새 세션마다 프로젝트 값으로 되돌아간다**. 경고 메시지는 없다. "왜 자꾸 xhigh로 시작하지?" 싶으면 `.claude/settings.json`부터 확인할 것.
  - 실제 사례: 서브에이전트를 강하게 돌릴 의도로 프로젝트에 `"effortLevel": "xhigh"`를 박아둔 경우 — **서브에이전트엔 아무 영향이 없고 메인 세션만 계속 xhigh로 시작**하는 상태가 된다. 키를 제거해 사용자 `/effort`를 따르도록 정리하는 게 맞다.
- **그래도 프로젝트에 고정할 만한 경우**: 팀 전원이 같은 성격의 작업만 하는 repo(예: 대량 정형 마이그레이션 전용)에서 매번 올리는 걸 잊는 게 더 큰 손해일 때. 이때도 `xhigh`보다 **`high`가 무난**하다(품질 차이 대비 토큰·지연 부담이 급하게 커지는 구간이 xhigh 이상).
- **트레이드오프**: 높일수록 복잡한 설계·디버깅·마이그레이션 판단 품질↑, 대신 **토큰·지연 증가**. 어려운 전환/설계/리버스는 `high`~`xhigh`, 단순 편집·조회는 `low`~`medium` 권장. 상시 `max`는 비용 대비 비권장.
- `/model`(모델 선택)과 짝 명령: 모델에 따라 사용 가능한 단계가 다르다(위 모델별 지원 참고). 모델을 바꾸면 **그 모델의 저장값**(위 `modelSettings` 묶음, 없으면 모델 기본값)이 적용된다 — 직전 모델에서 고른 값이 따라오지 않는다.
- Enterprise 조직은 역할별 **effort 상한**을 걸 수 있다(상한 초과 지정 시 상한으로 클램프).
> ✅ 확정(code.claude.com/docs/en/model-config·/sub-agents·/skills): 단계 명칭 low~max + ultracode(설정), 서브에이전트·스킬 frontmatter 키는 **`effort:`**, `effortLevel` 저장은 low~xhigh만.

### D-7. 프롬프트 캐시 친화 운영 🟢
매 턴 대화 전체가 다시 실려가되, 요청 앞부분이 직전과 **같으면 캐시에서 읽는다**(정가의 ~10% — Opus·Sonnet 5.5·5.6은 5%, Fable 5.2·5.1은 2.5%). 한 곳이라도 바뀌면 **그 뒤 전부**를 다시 처리한다 — 절약의 두 번째 축은 "덜 쓰기"가 아니라 **"재처리 안 당하기"** 다. 모든 운용 프로필 공통.
- **캐시를 깨는 행동** — 작업 중엔 피하고, 필요하면 **세션 시작에 몰아서** 한다: `/model` 전환 · `/effort` 변경(effort도 캐시 키다 — 02 §F 운용 원칙의 "강도 상향은 새 세션" 항목. **예외: 일부 최신 모델은 `/effort` 변경이 캐시를 깨지 않는다**(모델 목록은 공식 prompt-caching 문서가 정본 — 2026-12-27 기준 Fable 5.1 이후·Opus 5.5 이후·Sonnet 5.5 이후·Haiku 5.5. Bedrock·Google Cloud·Claude apps 게이트웨이는 v2.1.347+부터, `CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS`·HIPAA 구성은 여전히 깬다) — 다른 모델은 여전히 깬다) · fast mode 켜기 · MCP 서버 연결/해제(도구가 **비deferred**로 프리픽스에 실린 경우만) · **MCP 서버를 제공하는** 플러그인 활성/비활성(스킬·커맨드·훅·테마만 주는 플러그인은 무해) · **도구 이름 단독 deny 규칙** 추가·제거(`Bash` 형태 — tool search가 꺼졌거나 지원되지 않을 때만. `Bash(rm *)` 같은 스코프 규칙은 무해) · `/compact` · 업그레이드 후 **새 대화**의 첫 턴(이어 연 대화는 시작할 때의 시스템 프롬프트를 유지한다).
- **캐시를 지키는 행동** — 마음껏: plan mode 진입·이탈 · 스킬·커맨드 호출(**예외: 세션과 다른 `model:` 스킬** — 호출 턴이 다른 모델로 가 컨텍스트 전체를 비캐시 1회, 02 §F. `effort:`만 다른 스킬의 캐시 영향은 공식 미명시 — §L 🟡) · `/recap` · `/rewind` · 권한 모드 전환 · 파일 편집 · CLAUDE.md 편집(루트·사용자 수준은 세션 시작에 한 번 읽어 **세션 중엔 적용도 안 된다** — 다음 `/clear`·`/compact`·재시작에 로드. **단 중첩 `CLAUDE.md`·`paths:` rules는 매칭 파일을 처음 읽을 때 로드되므로 그 전의 편집은 적용된다**) · 출력 스타일 **전환**(**모든 환경에서** 새 스타일이 대화 메시지로 전달돼 캐시를 지키면서 **다음 메시지부터 즉시 적용**, v2.1.251+. **스타일 파일 내용 편집**은 시작 시에만 읽혀 재시작해야 반영 — 05).
- **예외 `opusplan`**: plan 경계마다 모델이 바뀌어 **토글 1회 = 캐시 리셋**이다(02 §F).
- **`/compact`보다 `/clear`**: `/clear`는 요청을 보내지 않아 **비용 0**(단 **`/wrap` 뒤에** — `/clear`엔 훅 게이트가 없어 기록 안 된 결정이 그대로 사라진다), `/compact`는 요약을 만드는 **그 자체로 큰 요청**이다(캐시가 식은 오래된 세션에서 가장 비싸다 — §D-3 `manual` 게이트를 걸었다면 `/wrap` 뒤에). 가 본 길을 통째로 버릴 땐 `/rewind`가 더 싸다 — 이미 캐시된 지점으로 되감기 때문이다.
- **수명(TTL)은 버킷 2개**: 구독 플랜 한도 안에선 **메인 대화만 1시간**, 서브에이전트·워크플로·컴팩션은 **5분**. usage credits 소진 후·**API 키·클라우드는 전부 5분** — 이 경우 자리를 비웠다 돌아올 때 전체를 다시 읽는다. 늘리려면 `settings.json`에 `"promptCacheTtl": "1h"`(서브에이전트까지면 `"subagentPromptCacheTtl": "1h"`) — 값은 `5m`·`1h`만 유효.
- **자리를 비우면 요약될 수 있다(idle compaction — 기본 켜짐)**: 1시간 TTL에서 컨텍스트 20만 토큰 이상인 대화를 약 1시간 비우면 다음 메시지가 전체 대신 요약을 보낸다(터미널 v2.1.299+, VS Code·Desktop v2.1.314+). 재처리는 피하지만 세부가 요약으로 줄어드므로 **남길 결정이 있으면 자리 비우기 전에 `/wrap`** 한다. 끄려면 `/config`의 Idle compaction 또는 `"idleCompaction": false`(`autoCompactEnabled`를 끄면 함께 꺼진다). 이 요약에는 `auto` 매처 `PreCompact` 훅이 발화하고 §D-3 `manual` 게이트는 걸리지 않는다(공식 hooks).
- **범위는 머신+작업 디렉터리**다(시스템 프롬프트에 cwd가 박힌다) — **워크트리마다 캐시가 갈린다**. **측정**은 `/usage`(v2.1.251+ — `/cost`·상태줄 `prompt_cache`도 같은 값) → `Prompt cache (main)` 줄(캐시 비율·미스·웜 여부). 미스가 매 턴 쌓이면 위 "깨는 행동" 하나가 작업 중에 일어나고 있다는 뜻이다. 같은 화면이 스킬·서브에이전트·플러그인·MCP별 **사용량 귀속**도 보여준다 — 측정 없는 절약은 감이다(§D-6).

---

## E. 프로젝트 셋업 (환경별)

> 공통: 각 repo `CLAUDE.md`(프로젝트 사실 = **본체**) + `docs/` + §F-1 규칙블록 + §F-3 프로젝트 settings + §F-5 `.gitignore`.
> **`AGENTS.md`가 있는 repo**(다른 코딩 에이전트용 지시 파일 — v2.1.277+는 작업 디렉터리~상위에 `CLAUDE.md`·`.claude/CLAUDE.md`·`CLAUDE.local.md`가 **없을 때만** 이것을 읽는다): **감지** — repo 안의 `AGENTS.md`와 `CLAUDE.md`·`.claude/CLAUDE.md`·`CLAUDE.local.md`의 유무, `CLAUDE.md`면 첫 줄 `@AGENTS.md` import 유무. **판정은 이 PC가 지금 읽는지가 아니라 repo에 커밋된 파일로 한다** — 상위 폴더 라우터(§E-4)나 개인 `CLAUDE.local.md` 때문에 이 PC에서만 안 읽히던 경우에도 다른 PC·팀원은 `AGENTS.md`를 읽고 있다. **설치** — repo에 커밋된 `CLAUDE.md`·`.claude/CLAUDE.md`가 없어 새로 만든다면 새 `CLAUDE.md`의 **첫 줄에 `@AGENTS.md`**를 두고 그 아래에 프로젝트 사실을 쓴다(만드는 순간 `AGENTS.md`가 조용히 로드에서 빠진다 — 지금 동작을 지키는 것이라 묻지 않고 보고에 한 줄 적는다. v2.1.281 미만의 Bedrock·텔레메트리 off 세션은 `AGENTS.md`를 직접 못 읽어 import가 유일한 경로이기도 하다). **복사본과 함께 두지 않는다** — `CLAUDE_CODE_NEW_INIT=1`의 `/init`과 `/import`는 `AGENTS.md` 내용을 `CLAUDE.md`에 **복사**하므로, 그 복사본이 있는 `CLAUDE.md`에 import까지 넣으면 같은 지시가 두 번 로드된다(둘 중 하나만). symlink(`ln -s AGENTS.md CLAUDE.md`)는 쓰지 않는다 — Windows 클론에서 한 줄짜리 텍스트 파일이 된다. 이미 `CLAUDE.md`가 있고 import가 없으면 **넣지 않고 알리기만** 한다(그 repo는 이미 `AGENTS.md`를 안 읽고 있었다 — 바꾸는 건 사용자 결정, R27). **검증** — `CLAUDE.md` 첫 줄이 import인지 + 다음 세션 `/context`의 Memory files에 `AGENTS.md`가 뜨는지. **제거** — 따로 하지 않는다: `CLAUDE.md`가 남는 동안은 import 줄도 남긴다(지우면 `AGENTS.md`가 로드에서 빠져 설치 전보다 나빠진다). `CLAUDE.md`를 통째로 지울 때 함께 사라지고, `AGENTS.md`는 건드리지 않는다.
> `CLAUDE.md` 사실은 **코드를 읽어도 알 수 없는 것**만 — 스택·DB·제약과 저장소 밖에서 정한 결정, 확인 명령(테스트·린트), 두 번 바로잡아 준 것(구조·파일 배치 설명은 Claude가 직접 읽으므로 넣지 않는다). 행동 규칙(글로벌)과 중복 금지, 30~200줄. **없으면 `/init`으로 초안 생성 후 다듬기**(코드베이스 분석해 빌드·테스트 명령을 채워줌. `CLAUDE_CODE_NEW_INIT=1`이면 대화형 다단계 — CLAUDE.md+스킬+hooks까지 제안 후 승인받아 생성).

### E-1. 🅱️ 단일 repo (B)
- `docs/` **flat**: `PROJECT_PLAN.md` · `PROGRESS.md` · `DECISIONS.md` (§F-6 양식). 계획서를 쓰는 repo는 `docs/plans/`(단위 분할이면 `docs/<단위>/plans/`) — 02 ⓔ 산출물, 없어도 된다.
- 스킬: 글로벌 기본형(§F-2 A) 사용. `.gitattributes` merge=union(§F-4)은 **동시성 ⓑ·ⓒ면 필수**(§I 2).
- 커밋: `git add CLAUDE.md docs .claude .gitignore .gitattributes`(있는 것만 — 없는 경로 하나로 `git add` 전체가 실패한다) → 한 repo에서 커밋. §A STEP 1에서 웹 노출 신호가 있었으면 이 커밋 안내에 §J `웹 노출` 줄의 대응 3택을 함께 적는다.

### E-2. 🅰️ 통합 멀티레포 (A-1 공통상위 / A-2 흩어짐)
- **권장 기본값 = 개별 repo에서 각자 적용**(§E-1). 루트 레이어(§E-4)는 통합 조회가 필요한 개인의 **선택 사항**이고 팀 표준으로 강제하지 않는다 — 루트를 쓰면 §F-2 C(글로벌 스킬 교체)가 따라오는데 그건 그 PC의 **다른 프로젝트 전부**에 전파된다.
- **레포를 물리적으로 합치지 말 것**(독립 git이면 깨짐). 각 repo는 E-1(또는 +E-3)을 각자 적용 — **누가 적용하나는 단위별로 묻는다**: 루트에서 통합 설치를 돌릴 때 하위 repo까지 §E-1을 적용할지, 각 팀원이 자기 repo에서 따로 적용할지 선택받는다(§E-4 루트 레이어 자체는 하위를 손대지 않는다 — 두 층은 별개다). **하위에 적용할 땐 회사/개인 판정·게이트·커밋 안내도 그 단위 기준** — 루트가 개인 repo라도 하위는 회사 repo일 수 있다.
- **A-1**(한 폴더 아래): 상위 폴더에서 `claude` 한 번 → 전 repo 인식(`--add-dir` 불필요). 상위 폴더는 보통 git 아님(개인 git repo로 두는 변형은 §E-4).
- **A-2**(흩어짐): `claude --add-dir ../repoB --add-dir ../repoC` (세션 한정) 또는 IDE 멀티루트/attach.
- **루트 통합 레이어**는 §E-4.
- 커밋: **repo별로 따로**. "변경한 repo별로 각각 add/commit" (한 번에 커밋 불가).

### E-3. ➕ MSA 단위 분할 (동시성 ⓒ, 또는 ⓑ에 갈래 셋 이상 — 각 repo에 추가)
그 repo의 1차 단위로 docs를 쪼갠다(프론트=app, 백엔드=module, RAG=domain 등). **단위는 빌드 모듈 전부가 아니라 팀이 실제로 동시 편집하는 1차 단위만** — Maven/Gradle 멀티 모듈 목록은 후보일 뿐이다(모듈 수만큼 만들면 아래 "빈 폴더 금지"와 충돌한다).
```text
<repo>/docs/
├── PROJECT_PLAN.md        # [공통] 마스터 로드맵 + 활성 단위 인덱스 (루트 공유)
├── README.md              # 색인
├── <unitA>/               # 📂 단위별 폴더 (정책)
│   ├── PROGRESS.md        #   append 전용 + 메타데이터, 충돌은 merge=union
│   └── DECISIONS.md
└── <unitB>/ ...
```
- `.gitattributes`(§F-4) + **솔루션-aware 스킬**(§F-2 B)로 대상 단위 판별(동명 우선순위 주의 — §F-2). **이 repo에서 작업하는 팀원 전원이 B를 써야 한다** — 기본형 A는 `docs/PROGRESS.md`만 보므로 단위 폴더를 읽지 못하고 **조용히 빈손으로 끝난다**. B엔 단일 repo 폴백이 있어 교체해도 그 PC의 다른 프로젝트는 깨지지 않는다.
- 주제 문서는 평면(`docs/<unit>/이름.md`)으로 시작 → 한 단위 3개+면 하위 폴더 승격. 빈 폴더 금지.

### E-4. 🅰️ 루트 통합 레이어 (A-1/A-2에 얹는 레이어 — 소유는 개인 **또는 팀**, 층과 별개 축)
하위 repo는 **손대지 않는다.** 루트(상위 폴더)에만 추가:
- 루트 `CLAUDE.md` = **짧은 라우터**(§F-2 D). 50줄 안팎, repo 사실은 넣지 않음(각 repo가 본체).
- **감지 — `CLAUDE.md` 없이 `AGENTS.md`만 쓰는 하위 repo**: 라우터가 생기면 그 repo 안에서 연 세션은 `AGENTS.md`를 읽지 않는다(상위 폴더의 `CLAUDE.md`도 세기 때문이다 — §E 공통). 라우터는 하위 repo를 손대지 않으므로 **고치지 않고, 루트 레이어를 쓸지 묻기 전에**(§I 5) 그런 repo 목록을 선택지 설명에 함께 보여 준다 — 쓰기로 했으면 해법은 그 repo에 §E를 적용하는 것이다(커밋된 `CLAUDE.md`가 없으니 §E 공통대로 첫 줄 `@AGENTS.md`가 들어간다).
- 루트 통합 `/resume`·`/wrap` = §F-2 C(**개인 글로벌 교체 방식** — 동명 우선순위 주의 §F-2). 하위 repo 스킬은 루트 실행 시 곧바로 로드되지 않고, Claude가 그 하위의 파일을 처음 읽거나 고칠 때 로드된다(이름이 겹치면 디렉터리-한정 이름 `<하위>:resume` — 미리 올리려면 `/add-dir <하위>`) — 비한정 `/resume`가 실행하는 건 개인/루트 쪽이므로 통합 절차는 거기 둔다.
- (선택) 루트 `docs/INDEX.md` = **얇은 크로스-repo 인덱스**(§F-2 E). 크로스-repo 세션만 한 줄+링크.
- 루트를 개인 git repo로 둘 수도 있음(백업용) → 하위 repo들을 `.gitignore`로 제외. 하위가 회사 repo면 **개인 원격에 실리는 사내 정보(경로·모듈 별칭 등)가 회사 정책상 무해한지 확인**한다.
- **팀원마다 설치 층위가 달라도 공존한다** — 어떤 팀원은 루트(이 레이어)에서, 어떤 팀원은 하위 repo 하나(§E-1)에서 적용해도 충돌 지점이 없다: 루트 레이어는 하위 repo를 손대지 않고, 하위 적용은 그 repo 안에만 산출물을 만든다. 단 **상위 폴더 자체가 팀 공유 git repo면** 루트 라우터·INDEX가 커밋되어 하위 repo만 쓰는 팀원에게도 도착하므로, 커밋 전에 팀 합의를 받는다(**소유는 층과 별개 축이다** — 개인 소유면 비공유·자유, 팀 공유 repo면 합의·커밋 대상. 아래 D·E 템플릿의 "개인" 표기는 개인 소유일 때의 값이고, 팀 소유면 "팀 공유"로 바꿔 쓴다).

---

## F. 단일 출처 블록 (SSOT · 복붙)

### F-1. 문서·기록 규칙 블록 ⭐ (각 repo `CLAUDE.md` 끝에 추가 — **이 블록 하나가 정본**)
> **언어**: 아래 블록과 이 블록이 규정하는 산출물(`CLAUDE.md` 본문·`docs/` 기록 항목·커밋 메시지)은 00 STEP 3의 **`언어=ko|en`** 값으로 쓴다(00 없이 단독 적용이면 그 자리에서 묻는다). 형식·키워드(`[갈래][상태]`·`Done`/`Pending`·`dropin-applied` 줄의 필드와 상태 어휘(`미선택:`·`대기`·`게이트 차단`·`해당 없음` 등 — 00 STEP 5 표)·PROJECT_PLAN의 `미해결/관찰 중`·`다음 ○○: YYYY-MM경`)는 **언어와 무관하게 그대로** 둔다 — `/resume`·`/wrap`·`check.ps1`이 그 문자열로 찾는다.
> **별칭**: 00 STEP 3의 `별칭=`이 `없음`이 아니면 아래 블록의 **`/resume`·`/wrap` 호출 토큰도 붙인 이름으로** 바꾼다(§F-2 서두의 치환 규칙과 같은 범위 — 별칭을 붙인 스킬만). 이 블록은 각 프로젝트 `CLAUDE.md`에 복붙되므로, 여기서 안 바꾸면 **팀원이 문서를 보고 없는 명령을 친다**.
```markdown
## 문서·기록 규칙 (Claude가 자동 적용)

### 작업 기록 구조
- 기록(PROGRESS·DECISIONS)은 flat(docs/) 또는 단위 분할(docs/<단위>/, MSA 정책). 마스터 PROJECT_PLAN.md만 docs/ 루트.
- /resume·/wrap은 대상(repo+단위)을 PWD>브랜치>질문 순으로 판별.
- 기록 항목 양식: [갈래][상태(Done/Pending/Blocked/Reverted)] 설명 — @작성자 (브랜치) YYYY-MM-DD. 최상단 append. **갈래·날짜를 비우지 않는다** — 다인 공유 파일에서 갈래는 /resume의 유일한 필터고, 날짜는 union 병합이 순서를 섞을 때 유일한 시간 근거다.
- **공유 기록·커밋 메시지의 말투는 평서체(-다/-했다)로 통일**한다 — 대화 말투(글로벌 §5)와는 별개 축이다. 다인 repo에서 각자의 글로벌 설정이 제각각이면 **한 파일 안에서** 말투가 갈리는데, 개인 취향이 아니라 공유물 오염이라 이쪽(git 전파) 규칙이다. 인용(사용자 발언·훅 문자열·문서 원문)은 예외.

### 동시편집 충돌
- PROGRESS·DECISIONS는 append 전용(기존 줄 수정 금지 — 예외는 아래 되돌림·Superseded **표시** 한 조각뿐이고, 병합 뒤 같은 항목이 표시 유무로 두 벌이면 표시 없는 쪽을 지운다 — union은 충돌 없이 둘 다 남긴다). .gitattributes의 merge=union이 동시 append를 자동 합침.
- **PROJECT_PLAN.md·CLAUDE.md엔 merge=union을 걸지 않는다** — 체크박스 토글·기록 줄 교체는 줄 수정이라 union이면 양쪽이 다 남아 파손된다. 충돌은 손으로: PROJECT_PLAN은 체크박스=완료 우선·미해결=합집합, CLAUDE.md의 dropin-applied는 적용일 최신 줄 기준(동률·필드별 예외(`출처=`·`형태=`)는 00 STEP 5).
- **되돌림**: 원항목을 지우지 말고 [Reverted] 새 항목 append + 원항목 끝에 "→ Reverted <날짜>". git revert가 PROGRESS 줄까지 지우면 그 줄은 되살린다(기록은 코드와 함께 되돌리지 않는다).
- DECISIONS id는 동시 발번 충돌을 피해 날짜+작성자 포함(예: DEC-20260703-min).

### 여러 대상 동시 변경 (방법 A)
- 주 대상 docs에 본문, 함께 바뀐 대상엔 [공통] 교차 한 줄 + 링크.
- 다른 repo는 접근 가능(cwd 또는 additionalDirectories)하면 자동 교차기록, 불가하면 "○○에 기록 필요" 알림. **그 알림은 나에게만 뜬다** — 상대에게 도달하는 채널은 그 repo의 git뿐이니, 주 대상 기록에 영향받는 repo·대상을 명시하고 **그 변경의 PR·이슈 본문에도 한 줄** 남긴다(개별 repo에서 각자 여는 팀에선 이 경로가 기본값이다).

### 세션 워크플로 규율
- **같은 폴더의 동시 세션은 기본이 워크트리다** — 같은 폴더의 두 세션은 작업 트리·git 인덱스·HEAD·기록 파일을 공유해 서로의 미커밋이 섞인다(`merge=union`은 git 병합 때만 동작해 여기선 무력). 그래서 두 번째 작업은 `claude --worktree <이름>`(Claude가 만들면 아래 번호 규칙)으로 연다. **같은 폴더 예외는 아래 넷을 모두 만족할 때만이다**: ⓐ 이미 같은 작업 브랜치 위이고 브랜치를 바꾸지 않는다(기본 브랜치 위면 예외가 아니다) ⓑ 짧은 작업이고 다른 세션과 다른 파일만 고친다 — 다른 세션이 고친 파일은 session-board(03 §12)가 있으면 그것과 `git status`로, 없으면 `git status`로 확인한다(보드는 셸로 고친 파일을 못 본다) ⓒ 공용 파일(lockfile·설정·`CLAUDE.md`)과 저장소 전체 명령(포맷터·`lint --fix`·패키지 설치·전체 테스트)을 건드리지 않고, 기록 파일은 `/wrap`으로만 한 세션씩 append한다 ⓓ 커밋은 경로 지정(`git commit -- <내 파일>`)만 쓰고 `switch`·`pull`·`stash`·`reset`·`rebase`는 쓰지 않는다. 작업 중 하나라도 어긋나게 되면 그 시점에 멈추고 사용자에게 워크트리로 옮길지 묻는다(미커밋을 옮기는 일은 사용자 결정). 이어받을 대화는 `claude -n <이름>`·`/rename`으로 이름을 붙여 `claude --resume <이름>`으로 연다 — `claude -c`는 그 폴더의 가장 최근 대화 하나만 연다. 아래 /resume·/wrap의 "세션 밖 변경" 처리는 이 규칙이 깨졌을 때의 안전망이다.
- **워크트리는 3자리 고유번호를 붙인다** — 이름 `NNN-<요약>`(위치 `.claude/worktrees/NNN-<요약>`), 브랜치 `<타입>/NNN-<요약>`. 번호는 `git worktree list`·`git branch -a`의 최대 번호 + 1이다(브랜치가 남은 번호는 다시 쓰지 않는다 — 브랜치까지 지운 번호는 보이지 않아 보장하지 않는다). Claude는 `git fetch` 뒤 `git worktree add .claude/worktrees/NNN-<요약> -b <타입>/NNN-<요약> origin/<기본 브랜치>`(원격이 없으면 기본 브랜치 — 파생 작업이면 기본 브랜치 대신 부모, 아래 `파생 작업 확인`)로 만들고 `EnterWorktree`(`path`)로 들어가 번호를 알린다(`name`·`claude --worktree`는 브랜치가 `worktree-<이름>`이 되지만 `/resume NNN`은 찾는다). 이어 갈 땐 **`/resume NNN`**. 세션 종료 때 자동 정리되지 않는다 — 병합 뒤 `git worktree remove`·브랜치 삭제는 사용자 결정. 서브에이전트 `isolation: worktree`는 대상이 아니다.
- **git repo면 작업은 브랜치에서 한다** — 새 기능·수정·리팩터링·문서 개편처럼 한 번에 끝나지 않거나 되돌릴 수 있어야 하는 작업은 기본 브랜치(원격 HEAD — 보통 main·master)에 직접 하지 않고, 작업 시작 때 작업 브랜치(`<타입>/<요약>` — 타입은 커밋 양식과 같은 feature·fix·docs·chore 등)를 따서 거기서 한다. **원격이 있으면 따기 전에 `git fetch`로 기본 브랜치의 원격 최신을 확인하고 뒤처졌으면 `git pull --ff-only`로 맞춘 뒤 분기한다**(미커밋이 있으면 건드리지 않고 보고한다). 따는 즉시 브랜치 이름을 한 줄로 알린다. 예외는 둘뿐이다: ⓐ 한두 줄 오타·주석 수준의 정말 간단한 작업 ⓑ 즉시 내보내야 하는 hotfix. 이미 같은 작업의 브랜치 위라면 그대로 쓴다. **작업이 이어지는 동안 커밋 전·병합을 안내하기 전에 `git fetch`로 기본 브랜치(파생 작업이면 부모 브랜치)가 앞서갔는지 확인하고, 앞섰으면 몇 커밋인지·같은 파일을 건드렸는지를 보고한다.** 그 변경을 작업 브랜치로 가져오는 일(merge·rebase)은 사용자 결정이며, push 전 로컬 브랜치면 rebase를, push했거나 공유 중이면 merge를 제안한다. **병합·push·브랜치 삭제는 하지 않고 사용자 결정으로 남긴다**(기록 아카이브의 즉시 푸시는 길이 관리 규칙을 따른다). 브랜치를 땄다면 기록 양식의 `(브랜치)` 칸에 그 이름을 적는다.
- **작업 브랜치·워크트리를 새로 만들기 전에 파생 작업 확인을 한다** — `git for-each-ref --no-merged=origin/<기본 브랜치> --sort=-committerdate --format='%(refname:short) %(committerdate:short)' refs/heads refs/remotes`(원격이 없으면 `<기본 브랜치>`)에서 최근 14일 안에 커밋된 브랜치를 고른다(기본 브랜치·원격 HEAD는 빼고, 로컬과 원격에 같은 이름이 있으면 하나로 센다 — 작업 트리의 브랜치도 여기 든다). 없으면 묻지 않고 기본 브랜치에서 딴다. 있으면 한 번 묻는다 — `독립 작업` / `<브랜치>의 파생 작업`(최근순 3개, 나머지는 직접 입력). 파생이면 그 브랜치(원격에 있으면 `origin/<부모>`)에서 따고 `git config branch.<새 브랜치>.parent <부모>`로 남기며, 기록의 `(브랜치)` 칸은 `<새 브랜치> ← <부모>`로 적는다. 이후 앞섬 확인은 부모 기준이다. `/resume`은 그 값(config가 없으면 PROGRESS의 `← <부모>`)으로 **부모 브랜치 보고**를 한다 — 부모가 몇 커밋 앞섰는지, 부모가 기본 브랜치에 병합됐거나 원격에서 지워졌으면 옮기기 안내(merge로 따라왔으면 기본 브랜치를 병합, rebase로 따라왔으면 `git rebase --onto origin/<기본 브랜치> <부모와의 merge-base> <새 브랜치>`, 끝나면 `git config --unset branch.<새 브랜치>.parent`). 가져오기·옮기기는 사용자 결정이다.
- **커밋은 이 세션이 편집한 파일만 스테이징한다** — 커밋 전에 `git status`로 이 세션이 편집한 파일을 가려 파일명으로 `git add`하고, `git add -A`·`git commit -a`는 쓰지 않는다. 같은 폴더의 다른 세션이 남긴 미커밋을 쓸어 담지 않기 위해서다(`/wrap` 밖의 임의 커밋 경로엔 게이트가 없어 사람의 습관이 유일한 방어다 — 실사례: 남의 교차 기록 한 줄이 내 커밋에 실렸다). git이 없는 폴더는 면제.
- 작업 요청엔 **성공 기준·검증 명령**(테스트/빌드/재현 스크립트)을 함께 받는다. 구현 후 그 검증을 실행해 **증거(출력)로 보고** — "됐다"는 말로 끝내지 않는다.
- append-only(과거 수정·삭제 금지). 결정이 바뀌면 새 DEC + 기존에 "Superseded by DEC-…" 표시. 상호참조는 [[DEC-…]]·날짜.
- /resume: **remote 있고 워킹트리 clean이면 `git pull --ff-only` 먼저**(아니면 `git fetch` 후 뒤처짐만 보고 — 병합은 사용자 결정) → **git status·브랜치로 미커밋(진행 중) 작업 발견** → 그다음 PROGRESS 최상단(**최근 ~5항목만** — 길면 항목당 앞 ~700자. 줄 수가 아니라 항목 수다, 통째 읽기 금지. **상단 날짜가 역순이면 날짜 기준**으로 다시 고른다 — 장수 통합 브랜치 병합 뒤엔 최상단이 최근이 아니다) + PROJECT_PLAN(현재 Phase·**미해결/관찰 중** — 인계 항목이 여기 있다) + 최근 DEC 3건. **다인 공유 파일이면 최상단 5항목이 남의 갈래로 채워진다** — 현재 브랜치·PWD가 가리키는 갈래를 우선 읽고 나머지는 갈래별 한 줄로 요약한다. 미커밋은 **세션 밖 변경**일 수 있다(같은 폴더에서 다른 세션이 진행 중) — 내 작업으로 단정해 잇거나 커밋·되돌리기·stash하지 않고 그렇게 함께 보고해 확인한다.
- /wrap: PROGRESS append + 새 DEC + PROJECT_PLAN 체크박스 갱신 + **미커밋이면 경고**(커밋 전엔 다음 /resume가 git status로만 발견). 변경 파일 보고는 **이 세션이 편집한 파일** 기준 — 그 밖의 미커밋은 **세션 밖 변경**으로 따로 표시하고 이 세션 기록·커밋 안내에 섞지 않는다(섞으면 남의 미완성 변경이 내 커밋에 실린다).
- **미해소 `[Pending]`·`[Blocked]`는 PROJECT_PLAN "미해결/관찰 중"에 한 줄로 올려 닫힐 때까지 유지**한다. 닫는 것은 PROJECT_PLAN에서만 일어나므로 PROGRESS 마커는 남는다 — `/resume`은 그 마커를 **PROJECT_PLAN과 대조**해 거기 없으면 닫힌 것으로 본다(안 그러면 닫힌 항목을 매번 열린 것으로 보고한다). PROGRESS는 append 전용이고 /resume은 최근 ~5항목만 읽으므로, 그 항목이 5항목 창 밖으로 밀리는 순간 어느 절차도 다시 보지 않는다.
- 정기 항목(재검증·점검 주기)은 PROJECT_PLAN에 **`다음 ○○: YYYY-MM경`** 형식으로 남긴다 — /resume의 "예정일 경과" 안내가 읽는 형식이라, 안 적으면 그 안내는 발화하지 않는다. 반대로 그 안내는 **미완료 항목만** 읽는다(`[x]`·취소선으로 종결된 항목은 제외) — 종결 시 예정일 문자열을 지우지 않아도 되고, 지우면 이력이 사라진다. **예정일 줄이 `(또는 <조건>)`을 달고 있고 이번 세션이 그 조건을 충족했으면**(예: 대량 개정 직후) `/wrap`이 `YYYY-MM경`을 **이번 달로 당겨 적는다**(원래 값은 괄호에 남긴다 — `다음 ○○: 2026-09경(원 2027-02 — 대량 개정 2026-09-09)`). `/resume`은 **달력값만** 읽어 조건절에는 침묵하므로, 당겨 적지 않으면 그 조건은 아무 데도 도달하지 않는다. **단 이번 세션이 그 일을 이미 했으면 당기지 않고 수행 사실만 적는다**(방금 한 일에 예정일을 당기면 다음 `/resume`이 즉시 "경과"로 보고한다).
- **다음 세션이 이어받을 것**(`docs/plans/` 계획서 경로·다음 행동)은 **PROGRESS 항목 끝에 두지 않는다** — 항목 **앞쪽**에 적고, 세션 이후에도 유효하면 **PROJECT_PLAN**에 한 줄로 올린다. 항목 끝은 /resume의 **700자 컷**에 잘려 도달하지 않는다(경로·다음 계획을 끝에 붙이는 관행이 흔해 실제로 잘린다 — 파일은 남는데 가리키는 손가락만 잘린다). 다음 행동이 **없으면 없다고 적는다** — 안 적으면 다음 세션이 미해결 목록에서 재구성하게 되고, 그 재구성이 맞았는지 확인할 방법이 없다.

### 길이 관리
- PROGRESS·DECISIONS가 약 800줄 **또는 약 120KB**(먼저 닿는 쪽)를 넘으면 가장 오래된 항목부터 docs/archive/로 옮기고 활성 파일 **최상단(제목 바로 아래) 포인터 한 줄**("이전 기록: docs/archive/…"). 두 축인 이유 — 1항목=1줄로 적는 저장소는 줄 수가 임계의 4분의 1일 때 이미 100KB를 넘는다. **얼마나 자를지는 달력이 아니라 목표치로 정한다** — 활성 파일이 **임계의 절반 이하**가 될 때까지(가능하면 날짜 경계에 맞춰). 분기·월 같은 달력 단위는 부피와 무관해서, 그 단위로 잘라도 임계 아래로 못 내려가면 매 세션 다시 발화한다. 맨 아래가 아니라 최상단인 이유 — /resume가 최근 ~5항목만 읽어 아래 포인터는 보이지 않는다. 이후 append는 **포인터 줄 아래부터**(포인터 최상단 고정). **과거 이력 검색은 활성 파일이 아니라 `docs/` 폴더 단위로**(아카이브 자동 포함) — 파일만 검색하면 "기록 없음"으로 오판한다. **아카이브 커밋은 같은 세션에 즉시 푸시한다** — 이 파일들은 `merge=union`이라 동시 append는 살리지만 **삭제는 지키지 못한다**. 다른 PC가 그 사이 append하고 병합되면 옮긴 항목이 활성 파일로 되살아나 id가 중복되고 크기 축이 원복된다. 노출 시간을 0에 가깝게 줄이는 것이 유일한 방어다(push 권한이 없으면 PR을 즉시 연다).
- `PROJECT_PLAN`의 "미해결/관찰 중"은 **종결 항목이 40건**을 넘으면 미해결 아카이브 — 가장 오래된 종결일부터 `docs/archive/`로 옮겨 **20건 이하**로 하고, **열린 항목은 옮기지 않는다**(옮기면 /resume이 인계 항목을 못 본다). 그 절 머리에 포인터 한 줄. 크기가 아니라 건수 축인 이유 — 절이 여럿이라 파일 크기는 어느 절 탓인지 못 가리킨다.

### 공유 vs 개인 / 시크릿
- 공유(커밋): CLAUDE.md·.claude/skills·.claude/settings.json·.gitattributes·docs/·.mcp.json(팀 MCP 서버 — 각자 첫 실행 때 승인).
- 개인(커밋 금지): .claude/settings.local.json·CLAUDE.local.md. 개인 노트는 auto-memory(~/.claude/projects/<proj>/memory, 머신 로컬·200줄/25KB).
- 시크릿(.env·키·비밀번호)은 읽지도 커밋하지도 않는다.
- **웹 노출**: 커밋한 Claude 파일(`CLAUDE.md`·`.claude/`·`docs/`·`.mcp.json` 등)은 저장소째 운영 서버에 올리면 URL로 읽힌다(검수·테스트 서버는 무관). 운영 배포 목록·배포 스크립트를 만들거나 고칠 때, 운영 배포를 도울 때 이 파일들이 빠지는지 확인하고 빠지지 않으면 사용자에게 알린다(제외·차단 설정은 사용자 결정). 확인: 배포 뒤 `https://<운영 도메인>/CLAUDE.md`가 `404`·`403`인지.

### 토큰 참고
- docs/는 자동 선로딩되지 않고 필요 시만 읽힌다. 분할은 토큰이 아니라 정리·타겟 정확도용.
```

### F-2. `/resume`·`/wrap` 스킬 (환경에 맞는 것 하나 선택)

> **별칭 치환 규칙**(00 STEP 3 `별칭=`): 치환 대상은 **`/<원래이름>` 토큰**뿐이다 — 슬래시 붙은 호출 형태만 바꾸고, `${CLAUDE_SKILL_DIR}` 같은 런타임 변수·파일 경로·설명 문장 속 낱말은 건드리지 않는다. 단 **settings `hooks` 명령에 박힌 스킬 폴더 경로**(03 §12 사본)는 폴더 rename과 함께 새 이름으로 고친다 — 안 고치면 훅이 옛 경로를 불러 조용히 죽는다. **기록된 `별칭=`이 적용된(또는 이번에 적용할) 스킬을 가리키는 토큰만** 치환한다 — 회차와 무관하다(재적용에서 한 스킬만 다시 깔아도 그 본문이 부르는 다른 별칭 스킬은 치환 대상이다). 별칭을 안 붙인 스킬을 가리키는 참조를 함께 바꾸면 **없는 명령을 가리킨다**. ⚠️ **상호 참조는 편도라 놓치기 쉽다**: 아래 A·B·C 모두 **wrap 본문이 `/resume`을 언급**하지만 resume 본문은 `/wrap`을 언급하지 않는다 — "서로 참조하니 양쪽만 보면 된다"고 넘기면 wrap 쪽의 언급이 그대로 남는다(**개수는 세지 않는다** — R14, 템플릿이 늘 때마다 숫자가 어긋난다). 이 규칙은 **§F-1 블록·§D-2 `## 10.`(`/dropin-apply 추천`)과 §D-3 hooks 문구**(SessionStart·PreCompact의 echo 문자열 — 선택 확장 포함)**에도 그대로 적용**된다(그 블록·템플릿·문구에 있는 `/resume`·`/wrap` 토큰 **전부**가 대상이고, §F-1 블록은 각 프로젝트 `CLAUDE.md`에 복붙된다). 별칭을 바꾸면(00 STEP 3 별칭 불일치 3택 중 rename·STEP 5 ⓐ rename — "이 PC만 예외 유지"는 커밋된 블록을 바꾸지 않고 고지만 한다) 이 PC의 스킬 본문·hooks 문구·글로벌 §9와 **이번 대상의 §F-1 블록**을 같은 회차에 갱신한다 — 다른 프로젝트의 §F-1 블록은 커밋물이라 고지만 한다.
>
> **C ⊃ B ⊃ A** — 한 PC에 여러 환경이 섞이면(단위분할 repo + 통합 워크스페이스 + 단일 repo) **가장 넓은 것 하나**를 고른다. 각 변형이 좁은 환경용 폴백을 갖추므로 넓은 쪽이 좁은 쪽을 안전하게 포함한다. 글로벌은 PC당 하나뿐이라 "환경마다 다른 것"은 성립하지 않는다.
> ⚠️ **이 포함 관계는 §F-1 규약을 공유하는 세 변종 사이에서만 성립한다.** 설치 전에 **이 PC로 열게 될 repo에 동명 `resume`·`wrap`이 있는지** 본다(`ls <각 repo>/.claude/skills/{resume,wrap}`) — 있으면 그것이 §F-1을 따르는지 확인한다(첫 화면에 아카이브 포인터 `최상단(제목 바로 아래)`·`[갈래][상태]` 양식이 있는가). **외부에서 독립 저작된 동명 스킬이 하나라도 있으면 글로벌에 두지 않는다** — `personal > project`라 그 repo에서도 이쪽이 실행되는데, C형은 폴백이 촘촘해 **에러 없이 어긋난 채 성공**한다(침묵형 실패). 그 경우 처방은 repo마다 프로젝트 사본(A/B/C 중 그 repo에 맞는 것)을 넣고 글로벌은 비우는 것이다. `dropin-` 계열은 남의 규약과 겹칠 일이 없어 대상 아니다.

> 참고(2026-07 현행): **커스텀 커맨드(`.claude/commands/`)는 스킬로 통합**됐다 — 둘 다 `/이름`을 만들고 동작이 같으며 스킬 쪽이 상위집합(보조 파일·frontmatter 확장). frontmatter에서 `name:`은 이제 선택(폴더명이 기본 명령명), `description:`은 권장(Claude의 자동 로드 판단 기준).
> ⚠️ **중복 등록 방지**: 스킬 설치 전 **같은 이름의 구형 커맨드**(`~/.claude/commands/<이름>.md`·프로젝트 `.claude/commands/`)가 있는지 확인하고 있으면 삭제한다 — 이름이 같으면 스킬이 실행되지만(공식 skills), 스킬을 지우거나 이름을 바꾸는 순간 옛 내용이 되살아난다(정본은 `skills/`). 필요 시 확장 키: `disable-model-invocation: true`(수동 호출 전용), `user-invocable: false`(Claude 전용), `model:`·`effort:`(스킬 실행 중 오버라이드 — `model:`은 `/이름`으로 직접 부를 때만이고, Claude가 스스로 부르면 세션 모델 그대로다), `context: fork`(서브에이전트에서 실행)·`agent:`(fork 시 서브에이전트 유형)·`background:`(fork 기본 true), `when_to_use:`(description에 이어붙는 트리거 문구 — 1,536자 상한 공유), `paths:`(글롭 매칭 파일 작업 때만 자동 로드, 쉼표 구분), `hooks:`(호출 시 등록돼 세션 끝까지), `shell:`(bash|powershell), `allowed-tools:`(그 턴 무프롬프트 도구 허용 — **제한이 아니다**: 목록에 없는 도구도 호출 가능하고 권한 설정을 따른다, 제한은 `disallowed-tools:`. 또 🔴 **워크스페이스 신뢰가 이 키를 막지 않는다**: repo에 커밋된 프로젝트 스킬은 신뢰한 적 없는 폴더에서도, `-p` 실행에서도 이 허용이 적용된다. 스킬은 **스스로에게 넓은 도구 권한을 줄 수 있으므로**, 남의 repo에서 Claude Code를 처음 돌리기 전에 `.claude/skills/*`의 이 키를 본다 — §F-1이 `.claude/skills` 커밋을 권하는 만큼 **받는 쪽에도 같은 값이 청구된다**), `argument-hint:`(자동완성 인자 힌트), `arguments:`(명명 인자 — 본문 `$이름` 치환, 위치 순 매핑·공백 포함 값은 따옴표), `metadata:`(자유형식 커스텀 데이터 — Claude Code 자체는 이 값으로 동작을 바꾸지 않는다), `license:`·`compatibility:`(각 문자열, Agent Skills 공통 스펙 — `compatibility:`는 500자 상한. 2026-09-16 공식 확인).
> ⚠️ **`SKILL.md`는 BOM 없이 UTF-8로 쓴다**: 파일 앞에 BOM(`EF BB BF`)이 붙으면 v2.1.239 미만에서는 **frontmatter가 인식되지 않아** 그 스킬이 조용히 죽는다 — 오류도 경고도 없고 `/` 메뉴에 안 뜨는 것으로만 나타나 원인을 엉뚱한 데서 찾게 된다. PowerShell의 `Out-File`·`Set-Content`는 판본에 따라 BOM을 붙이므로 편집 도구로 쓰거나 인코딩을 명시한다.
> ⚠️ **동명 스킬 우선순위(공식, 2026-08-12 확인)**: **enterprise > personal > project** — 프로젝트 `.claude/skills/`는 글로벌(개인) 동명 스킬을 덮지 **못한다**(같은 이름이면 개인 쪽이 실행. 스킬과 커맨드가 같은 이름이면 스킬 우선). 따라서 **B·C를 선택하면 글로벌 기본형(A)을 그 내용으로 교체(또는 제거)** — 한 이름 한 정의. B를 repo에 커밋해 공유해도 개인 글로벌에 동명 기본형이 있는 PC에선 개인 쪽이 실행되므로 팀에 고지한다.
>
> 🔴 **이 우선순위를 다른 스코프에 옮겨 적지 마라 — 방향이 하위 시스템마다 다르다.** **설정**은 좁은 쪽이 이기고(관리형 > 명령행 > 프로젝트 로컬 > 프로젝트 공유 > 사용자), **스킬**은 넓은 쪽이 이기며(위), **서브에이전트**는 **가까운 쪽**이 이긴다(프로젝트 > 개인 — 작업 디렉터리에 가장 가까운 정의). 같은 "스코프"라는 낱말이 세 방향으로 작동한다. 한쪽 직관을 그대로 옮겨 쓴 문장은 문서끼리 모순되지 않고 바깥과만 어긋나 내부 검사로 잡히지 않는다. 스코프를 말할 때마다 **그 시스템의 공식 문서로 방향을 다시 확인한다.**
> ⚠️ **교체는 그 PC의 모든 프로젝트에 전파된다**: 글로벌은 PC당 하나라, 한 프로젝트에서 B·C로 바꾸면 같은 PC의 **다른 프로젝트도 그것을 실행**한다(단일 repo에서 B의 "단위 판별"이 헛도는 식). 그래서 B·C 템플릿은 **대상이 전제와 다를 때의 폴백**(단위 없음·단일 repo·비-git)을 반드시 갖춘다 — 아래 각 템플릿 0)·1)의 폴백 줄. 폴백 없이 교체하지 않는다. **역방향도 같다** — 통합형(C)이 깔린 PC에서 단일 repo에 01을 적용하며 A로 되돌리면 그 PC의 통합 워크스페이스가 A로 돌게 된다. 어느 방향이든 교체 전에 **그 PC의 다른 사용처가 무해한지** 확인하고 고지한다(00 §A STEP 3 불변 ①의 유지/재구성/교체 질문이 이 판단의 자리다).
> ⚠️ **동명 스킬이 `/` 메뉴에 2개 뜨는 것은 B·C형에서 정상이다**: 위 우선순위 때문에 B·C는 repo `.claude/skills/`에 커밋한 사본과 교체한 글로벌 사본이 **한 PC에 공존**하고, 자동완성은 출처별로 따로 등록하므로 `/resume`·`/wrap`이 같은 이름으로 2개 보인다(공식 2026-08-23 확인: 메뉴 병합·중복 경고 규정 없음, 실행은 개인 쪽. 루트+하위 repo 양쪽 `.claude/skills/`는 하위가 독립 git repo면 겹치지 않는다 — 상위 탐색은 저장소 루트까지다). 점검 포인트는 **개수가 아니라 두 사본의 내용 일치** — `git diff --no-index --ignore-cr-at-eol ~/.claude/skills/<이름>/SKILL.md .claude/skills/<이름>/SKILL.md`가 비어야 하고, 다르면 "한 이름 한 정의" 위반이니 글로벌을 B·C 내용으로 다시 교체한다. 구형 `commands/` 잔재로 인한 2개는 이와 달리 삭제 대상이다(위 "중복 등록 방지").

**A) 기본형** (단일 repo · 글로벌 `~/.claude/skills/`)
```markdown
# resume/SKILL.md
---
name: resume
description: 세션 시작 시 원격 최신화(clean이면 git pull --ff-only)·git status로 미커밋 작업 먼저 확인 후 CLAUDE.md·docs/PROGRESS.md 최상단·PROJECT_PLAN.md를 읽고 지난 상태·다음 작업 보고.
---
# /resume — **인수가 3자리 숫자(`/resume NNN`)면 먼저 그 워크트리로 들어간다**(§F-1 `워크트리는 3자리 고유번호`) — `git worktree list`에서 경로가 `.claude/worktrees/NNN-`로 시작하는 것을 `EnterWorktree`(`path`)로 전환하고, 없으면 `git branch -a`에서 `/NNN-`·`worktree-NNN-`이 든 브랜치를 `git worktree add .claude/worktrees/NNN-<요약> <브랜치>`로 되살려 전환한다(원격만 있으면 로컬 추적 브랜치를 만든다). 맞는 것이 여럿이면 목록을 보이고 묻고, 없거나 전환에 실패하면 사유를 알리고 현재 폴더에서 평소대로 진행한다. 이후 아래 전부를 **그 워크트리 안에서** 하고 PROGRESS는 그 브랜치의 갈래부터 읽는다. → remote 있고 워킹트리 clean이면 `git pull --ff-only` 먼저(아니면 `git fetch` 후 뒤처짐만 보고) → git status·브랜치로 미커밋(진행 중) 작업 발견, `git worktree list`에 본체 밖 작업 트리가 있으면 번호·브랜치를 함께 보고, 현재 브랜치에 부모가 기록돼 있으면 **부모 브랜치 보고**(§F-1 `파생 작업 확인`)(미커밋은 **세션 밖 변경**일 수 있다 — 같은 폴더의 다른 세션 몫일 수 있으니 그렇게 함께 보고하고, 내 작업으로 단정해 잇거나 커밋·되돌리기·stash하지 않고 먼저 확인) → CLAUDE.md(**프로젝트+글로벌 `~/.claude/CLAUDE.md`** — 글로벌만 적용한 PC에선 글로벌 줄이 유일한 기록), docs/PROGRESS.md(최상단 최근 ~5항목(상단 날짜가 역순이면 **날짜 기준**)만 — 길면 항목당 앞 ~700자. **다인 공유면 현재 브랜치·PWD가 가리키는 갈래를 우선** 읽고 남의 갈래는 한 줄 요약), docs/DECISIONS.md 최근 3건(최상단 Read limit), PROJECT_PLAN.md를 읽고 "지난 X, 다음 Y?" 보고(PROGRESS의 `[Pending]`·`[Blocked]`는 PROJECT_PLAN "미해결/관찰 중"**과 대조**해 거기 없으면 닫힌 것으로 본다 · 항목이 **다음 행동 없음**을 명시하면 Y를 재구성하지 말고 새 작업을 묻는다). + 조건부 안내: dropin-applied 30일 경과면 `/dropin-check`·`/dropin-update`, PROJECT_PLAN 예정일 경과 항목(**미완료 항목만** — `[x]`·취소선 종결 항목 제외), dropin-applied 괄호의 조치 대기 메모·`게이트 차단(사유)`·**`소스없음(사유)`/`확보 실패(사유)`**(예: gh 인증 대기 / 06 게이트 차단(조직 미승인) / 04 소스없음(네트워크 차단) — 해소됐다면 재적용으로 설치+기록 갱신) 안내. 글로벌 `## 10.`(작업 중 추천)이 있으면: 대상에 dropin-applied 기록이 있으면 루트 파일 **이름만** glob해(내용 읽지 않음) 00 §C-2 감지 신호 중 이름만으로 판정되는 것에 걸리는 미적용·`추천 거절`·`해당 없음`·`팀 구성 우선` 아닌 항목을 "`/dropin-apply 추천`" 한 줄(기록이 없으면 안내하지 않는다).
**폴백**: 비-git 폴더면 pull·status 단계를 건너뛰고 docs 체계만 읽는다. `docs/PROGRESS.md`가 없는데 `docs/<하위>/PROGRESS.md`가 있으면 **단위분할 repo**다 — A로는 대상 단위를 판별할 수 없으니 그 사실을 알리고 §F-2 B로 교체를 안내한다(조용히 빈손으로 끝내지 않는다).
```
```markdown
# wrap/SKILL.md
---
name: wrap
description: 세션 종료 시 docs/PROGRESS.md 최상단에 오늘 작업 append, 새 결정 DECISIONS, PROJECT_PLAN 체크박스, 미커밋 경고, 변경 파일 보고.
---
# /wrap — docs/PROGRESS.md 최상단 append(작업/결정/다음/미해결 — **§F-6 양식** `[갈래][Done|Pending|Blocked|Reverted] … — @작성자 (브랜치) YYYY-MM-DD`, **갈래·날짜를 비우지 않는다**. 되돌림은 `[Reverted]` 새 항목 append + 원항목 표시. **다음 세션이 이어받을 것**(`docs/plans/` 계획서 경로·다음 행동)은 항목 **앞쪽**에 적고, 세션 이후에도 유효하면 PROJECT_PLAN "미해결/관찰 중"에도 한 줄(이어받은 세션의 /wrap이 닫는다) — 항목 끝은 /resume의 **700자 컷**에 잘려 도달하지 않는다. 다음 행동이 없으면 없다고 적는다) + 새 DEC + PROJECT_PLAN 체크박스(+ 있으면 `docs/WBS.md` 등 파생 뷰 동기화 — SSOT=PROJECT_PLAN). 미커밋이면 경고. 변경 파일 보고는 **이 세션이 편집한 파일** 기준 — 그 밖의 미커밋은 **세션 밖 변경**으로 따로 표시하고 이 세션 기록·커밋 안내에 섞지 않는다(같은 폴더의 다른 세션 몫일 수 있다). append 후 PROGRESS·DECISIONS 부피 확인 — ~800줄 **또는 ~120KB** 초과면 아카이브(docs/archive/ 이동+최상단 포인터 — 가장 오래된 항목부터 활성 파일이 임계의 절반 이하가 될 때까지) 안내(/resume는 최근 ~5항목만 읽어 감지 못 함). 같은 자리에서 PROJECT_PLAN "미해결/관찰 중"의 종결 항목이 40건을 넘으면 미해결 아카이브 안내(가장 오래된 종결일부터 20건 이하로 · 열린 항목은 옮기지 않는다). + **(유지보수자 전용 단계 — remote가 `EleninJayTech/claude-dev`인 개발 저장소 클론이 있을 때만. 배포 저장소(`claude`) 클론의 `global-config/`엔 배포용 설치 스킬뿐이라(목록의 정본은 배포 워크플로의 복사 대상 — 개수를 적지 않는다) 미러가 아니다 — 거기서는 조용히 생략하고 결함으로 보고하지 않는다. 유지보수자 PC인데 개발 클론을 찾지 못했으면 생략 대신 "미러 대조 미확인" 한 줄)** 이번 세션에 `~/.claude/`나 그 저장소 `global-config/`를 고쳤으면 화이트리스트(정본은 개발 저장소 `global-config/README.md` 표) 해시 대조 — 차이 시 어느 쪽이 최신인지 판정해 방향 보고+복사 안내(`settings.json`은 키 단위 — **구성 성격 키(`permissions.deny`·`hooks`·`attribution`·`autoMemoryEnabled`)의 차이만** 실제 차이로 보고 나머지는 전부 머신 종속으로 제외. 이 **포함 기준이 정본**이고 괄호는 예시다 — 제외 키를 나열해 맞추면 사본마다 목록이 갈라진다, DEC-20260721-bsjeong87-02. 글로벌 `CLAUDE.md`의 `dropin-applied` 줄도 PC별 값이라 차이로 치지 않는다. **줄바꿈을 정규화한 뒤 비교** — 저장소에 EOL 지시가 없으면 워킹트리 줄바꿈이 그 PC의 `core.autocrlf`에 좌우돼 내용이 같아도 해시가 갈린다).
**폴백**: 비-git 폴더면 git status·커밋 단계를 건너뛰고 기록 append만. `docs/`가 없거나 **기록 3종이 제자리에 없으면**(`PROJECT_PLAN`은 repo `docs/` 루트, `PROGRESS`·`DECISIONS`는 대상 단위 — flat이면 둘 다 `docs/`) 있는 파일에만 기록하고 **없는 것을 지목해** "01 §E-1 기록 체계 미설치"를 알린다(PROJECT_PLAN 부재면 미해결 승격이, DECISIONS 부재면 새 결정이 갈 곳을 잃는다. 저장되지 않은 몫을 명시하고 요약을 출력). 단 `docs/PROGRESS.md`가 없는데 `docs/<하위>/PROGRESS.md`가 있으면 **단위분할 repo**이니 미설치가 아니라 §F-2 B로 교체를 안내한다(resume과 같은 판정).
```

**B) 솔루션-aware** (MSA 단위분할 repo · 각 repo `.claude/skills/`에 커밋해 공유 — 개인 글로벌에 동명 기본형(A)이 있는 PC는 글로벌을 이 내용으로 교체, 위 주의)
```markdown
# resume/SKILL.md
---
name: resume
description: 단위분할 재개. git status로 미커밋 작업 먼저, 대상 단위(app/module/domain)를 PWD>브랜치>질문 순 판별해 docs/<단위>/PROGRESS.md를 읽는다.
---
# /resume (솔루션-aware)
-1) **인수가 3자리 숫자(`/resume NNN`)면 먼저 그 워크트리로 들어간다**(§F-1 `워크트리는 3자리 고유번호`) — `git worktree list`에서 경로가 `.claude/worktrees/NNN-`로 시작하는 것을 `EnterWorktree`(`path`)로 전환하고, 없으면 `git branch -a`에서 `/NNN-`·`worktree-NNN-`이 든 브랜치를 `git worktree add .claude/worktrees/NNN-<요약> <브랜치>`로 되살려 전환한다(원격만 있으면 로컬 추적 브랜치를 만든다). 맞는 것이 여럿이면 목록을 보이고 묻고, 없거나 전환에 실패하면 사유를 알리고 현재 폴더에서 평소대로 진행한다. 이후 아래 전부를 **그 워크트리 안에서** 하고 PROGRESS는 그 브랜치의 갈래부터 읽는다.
0) remote 있고 clean이면 `git pull --ff-only` 먼저(아니면 fetch 후 뒤처짐 보고) → git status·현재 브랜치 확인 — 미커밋/비-main 브랜치면 그 단위 작업 우선(untracked일 수 있음). `git worktree list`에 본체 밖 작업 트리가 있으면 번호·브랜치를 함께 보고, 현재 브랜치에 부모가 기록돼 있으면 **부모 브랜치 보고**(§F-1 `파생 작업 확인`). 미커밋은 **세션 밖 변경**일 수 있다(같은 폴더의 다른 세션) — 함께 보고하고 커밋·되돌리기·stash 전에 확인.
1) 대상 단위 판별: PWD가 <단위> 안 → 그 단위 / 브랜치명(feature/<단위>) / 불명확하면 질문.
   **폴백**: `docs/<단위>/`가 없는 단일 repo면 단위 판별을 건너뛰고 `docs/`(flat) 기준으로 A와 동일하게 진행. 비-git 폴더면 0)도 건너뛴다.
2) docs/<단위>/PROGRESS.md 최상단(최근 ~5항목(상단 날짜가 역순이면 **날짜 기준**)만 — 길면 항목당 앞 ~700자, 통째 읽기 금지. 다인 공유면 현재 브랜치·PWD가 가리키는 **갈래를 우선** 읽고 남의 갈래는 한 줄 요약) + docs/PROJECT_PLAN.md + 최근 DEC 3건 → "이 단위 지난 X, 다음 Y?" 보고(`[Pending]`·`[Blocked]`는 PROJECT_PLAN "미해결/관찰 중"**과 대조**해 거기 없으면 닫힌 것 · 항목이 **다음 행동 없음**을 명시하면 Y를 재구성하지 말고 새 작업을 묻는다).
3) 조건부 안내: dropin-applied 30일 경과면 /dropin-check·/dropin-update, PROJECT_PLAN 예정일 경과 항목(**미완료 항목만** — `[x]`·취소선 제외), dropin-applied 괄호의 조치 대기 메모·`게이트 차단(사유)`·`소스없음(사유)`/`확보 실패(사유)` 안내(대상 CLAUDE.md + 글로벌 `~/.claude/CLAUDE.md` 둘 다). 글로벌 `## 10.`(작업 중 추천)이 있으면: 대상에 dropin-applied 기록이 있으면 루트 파일 **이름만** glob해(내용 읽지 않음) 00 §C-2 감지 신호 중 이름만으로 판정되는 것에 걸리는 미적용·`추천 거절`·`해당 없음`·`팀 구성 우선` 아닌 항목을 "`/dropin-apply 추천`" 한 줄(기록이 없으면 안내하지 않는다).
```
```markdown
# wrap/SKILL.md
---
name: wrap
description: 단위분할 마무리. 대상 단위 docs/<단위>/PROGRESS.md에 [상태]+작성자+브랜치 기록, 단위간 변경은 [공통] 교차, 미커밋 경고.
---
# /wrap (솔루션-aware)
대상 단위 판별 후 docs/<단위>/PROGRESS.md 최상단에 §F-6 양식으로 기록(`[갈래][Done|Pending|Blocked|Reverted] … — @작성자 (브랜치) YYYY-MM-DD` — **갈래·날짜를 비우지 않는다**). 되돌림은 [Reverted] 새 항목 append + 원항목 표시(revert가 지운 줄은 되살린다).
**폴백**: 단위 폴더가 없는 단일 repo면 `docs/PROGRESS.md`에 A와 동일하게. 비-git 폴더면 git status·커밋 단계를 건너뛰고 기록만. `docs/`가 없거나 **기록 3종이 제자리에 없으면**(`PROJECT_PLAN`은 repo `docs/` 루트, `PROGRESS`·`DECISIONS`는 대상 단위 — flat이면 둘 다 `docs/`) 있는 파일에만 append하고 **없는 것을 지목해** "01 §E-1 기록 체계 미설치"를 알린다(PROJECT_PLAN 부재면 미해결 승격이, DECISIONS 부재면 새 결정이 갈 곳을 잃는다).
**다음 세션이 이어받을 것**(`docs/<단위>/plans/` 계획서 경로·다음 행동)은 항목 **앞쪽**에 적고, 세션 이후에도 유효하면 PROJECT_PLAN "미해결/관찰 중"에도 한 줄(이어받은 세션의 /wrap이 닫는다) — 항목 끝은 /resume의 **700자 컷**에 잘려 도달하지 않는다. 다음 행동이 없으면 없다고 적는다.
PROJECT_PLAN 체크박스 갱신(+ 있으면 `docs/WBS.md` 등 파생 뷰 동기화 — SSOT=PROJECT_PLAN). 다른 단위도 바뀌면 그 단위에 [공통] 교차 한 줄. 미커밋이면 경고. 변경 보고는 **이 세션이 편집한 파일** 기준 — 그 밖의 미커밋은 **세션 밖 변경**으로 따로 표시(A와 동일). 완료 모호 시 확인 후 기록.
append 후 해당 PROGRESS·DECISIONS 부피 확인 — ~800줄 또는 ~120KB 초과면 아카이브 안내(가장 오래된 항목부터 임계의 절반 이하까지). PROJECT_PLAN "미해결/관찰 중"의 종결 항목이 40건을 넘으면 미해결 아카이브 안내(가장 오래된 종결일부터 20건 이하로 · 열린 항목은 옮기지 않는다).
**(유지보수자 전용 단계 — remote가 `EleninJayTech/claude-dev`인 개발 저장소 클론이 있을 때만. 배포 저장소(`claude`) 클론의 `global-config/`엔 배포용 설치 스킬뿐이라(목록의 정본은 배포 워크플로의 복사 대상 — 개수를 적지 않는다) 미러가 아니다 — 거기서는 조용히 생략하고 결함으로 보고하지 않는다. 유지보수자 PC인데 개발 클론을 찾지 못했으면 생략 대신 "미러 대조 미확인" 한 줄)** 이번 세션에 `~/.claude/`나 그 저장소 `global-config/`를 고쳤으면 화이트리스트(정본은 개발 저장소 `global-config/README.md` 표) 해시 대조 — 차이 시 방향 판정+복사 안내. **판정 기준은 A와 동일**(구성 성격 4키만 실제 차이·포함 기준이 정본·글로벌 `CLAUDE.md`의 `dropin-applied` 줄 제외·줄바꿈 정규화 후 비교).
```

**C) 통합형** (루트 통합 레이어 — **개인 글로벌 `~/.claude/skills/`의 기본형(A)을 이 내용으로 교체**. 루트 `.claude/skills/`에만 두면 동명 개인 스킬이 이겨 실행되지 않는다, 위 주의)
```markdown
# resume/SKILL.md
---
name: resume
description: 통합 워크스페이스 재개. 루트+하위 repo git status로 미커밋 먼저, 대상 repo+단위 판별해 <repo>/docs[/<단위>]/PROGRESS.md와 (있으면) 루트 docs/INDEX.md를 읽는다.
---
# /resume (통합)
-1) **인수가 3자리 숫자(`/resume NNN`)면 먼저 그 워크트리로 들어간다**(§F-1 `워크트리는 3자리 고유번호`) — 대상 repo(루트에서 부르면 하위 repo 전부)의 `git worktree list`에서 경로가 `.claude/worktrees/NNN-`로 시작하는 것을 `EnterWorktree`(`path`)로 전환하고, 없으면 `git branch -a`에서 `/NNN-`·`worktree-NNN-`이 든 브랜치를 `git worktree add .claude/worktrees/NNN-<요약> <브랜치>`로 되살려 전환한다(원격만 있으면 로컬 추적 브랜치를 만든다). 맞는 것이 여럿이면 목록을 보이고 묻고, 없거나 전환에 실패하면 사유를 알리고 현재 폴더에서 평소대로 진행한다. 이후 아래 전부를 **그 워크트리 안에서** 하고 PROGRESS는 그 브랜치의 갈래부터 읽는다.
0) 루트+하위 repo 각각: remote 있고 clean이면 `git pull --ff-only` 먼저(아니면 fetch 후 뒤처짐 보고) → git status·브랜치로 미커밋(진행 중) 작업 발견, `git worktree list`에 본체 밖 작업 트리가 있으면 번호·브랜치를 함께 보고, 현재 브랜치에 부모가 기록돼 있으면 **부모 브랜치 보고**(§F-1 `파생 작업 확인`)(미커밋은 **세션 밖 변경**일 수 있다 — A와 동일하게 함께 보고하고 커밋·되돌리기·stash 전에 확인).
1) 대상 repo(+단위) 판별: PWD > 브랜치 > 질문.
   **폴백**: 하위 repo가 없는 단일 repo면 0)·1)을 그 repo에만 수행하고 **INDEX만 생략**한다 — **단위 판별은 유지**한다(단일 repo인데 `docs/<단위>/`로 쪼갠 경우가 흔하다. A로 강등하면 그 기록을 못 찾는다). 비-git 폴더면 0)을 건너뛰고 docs 체계만 읽는다.
2) <repo>/docs[/<단위>]/PROGRESS.md 최상단(최근 ~5항목(상단 날짜가 역순이면 **날짜 기준**)만 — 길면 항목당 앞 ~700자, 통째 읽기 금지. 다인 공유면 현재 브랜치·PWD가 가리키는 **갈래를 우선** 읽고 남의 갈래는 한 줄 요약) + 최근 DEC 3건 + <repo>/docs/PROJECT_PLAN.md + 루트 docs/INDEX.md 최근 항목 → 보고(`[Pending]`·`[Blocked]`는 PROJECT_PLAN "미해결/관찰 중"**과 대조**해 거기 없으면 닫힌 것 · 항목이 **다음 행동 없음**을 명시하면 다음 행동을 재구성하지 말고 새 작업을 묻는다).
   **대상이 루트(워크스페이스 전체)면 하위 각 repo PROGRESS 최상단 ~2항목도 훑어** 최근 활동을 repo당 한 줄로 보고(팀원이 하위에서 남긴 기록은 INDEX에 없다).
3) 조건부 안내: dropin-applied 30일 경과면 /dropin-check·/dropin-update, 예정일 경과 항목(**미완료 항목만** — `[x]`·취소선 제외), 조치 대기 메모·`게이트 차단(사유)`·`소스없음(사유)`/`확보 실패(사유)` 안내(대상 CLAUDE.md + 글로벌 `~/.claude/CLAUDE.md` + 루트 `CLAUDE.md`의 기록 — 루트 레이어 적용분도 안내한다). 글로벌 `## 10.`(작업 중 추천)이 있으면: 대상에 dropin-applied 기록이 있으면 루트 파일 **이름만** glob해(내용 읽지 않음) 00 §C-2 감지 신호 중 이름만으로 판정되는 것에 걸리는 미적용·`추천 거절`·`해당 없음`·`팀 구성 우선` 아닌 항목을 "`/dropin-apply 추천`" 한 줄(기록이 없으면 안내하지 않는다).
```
```markdown
# wrap/SKILL.md
---
name: wrap
description: 통합 마무리. 건드린 repo마다 <repo>/docs[/<단위>]/PROGRESS.md 기록, 여러 repo면 [공통] 교차, (선택) 루트 INDEX 한 줄, 미커밋 경고, 커밋은 repo별 안내.
---
# /wrap (통합)
1) 각 repo git status로 변경 감지(**폴백**: 단일 repo면 그 repo만 — 3)·4)는 생략해 A와 동일. 비-git 폴더면 git 단계를 건너뛰고 기록만). **드롭인 적용·재적용 세션이면 대상 프로젝트도 "변경된 repo"다** — 주 대상에만 적고 대상 프로젝트의 교차 기록을 빠뜨리기 쉽다(2026-08-13 하루에 두 번 재발). 2) 변경 repo마다 docs[/<단위>]/PROGRESS.md 최상단 append(§F-6 양식 — `[갈래][…] … — @작성자 (브랜치) YYYY-MM-DD`, **갈래·날짜를 비우지 않는다**. 되돌림은 [Reverted] 새 항목 + 원항목 표시)(**폴백**: 그 단위에 `docs/`가 없거나 **기록 3종이 제자리에 없으면**(`PROJECT_PLAN`은 repo `docs/` 루트, `PROGRESS`·`DECISIONS`는 그 단위) 있는 파일에만 append하고 **없는 것을 지목해** "01 §E-1 기록 체계 미설치"를 알린다(PROJECT_PLAN 부재면 미해결 승격이, DECISIONS 부재면 새 결정이 갈 곳을 잃는다). **루트는 예외** — 얇은 라우터의 루트 `docs/`엔 PROGRESS·DECISIONS·PROJECT_PLAN이 없는 것이 정상이니(`INDEX.md`·워크스페이스 레이어 산출물은 함께 있을 수 있다) 미설치로 보지 않는다).
3) 여러 repo면 주 대상 본문 + 나머지 [공통] 교차. 변경 repo마다 PROJECT_PLAN 체크박스(+ 있으면 `docs/WBS.md` 등 파생 뷰 동기화 — SSOT=PROJECT_PLAN). 4) (선택) 루트 docs/INDEX.md 크로스-repo 한 줄+링크. **다음 세션이 이어받을 것**(`<repo>/docs[/<단위>]/plans/` 계획서 경로·다음 행동)은 항목 **앞쪽**에 적고, 세션 이후에도 유효하면 PROJECT_PLAN "미해결/관찰 중"에도 한 줄(이어받은 세션의 /wrap이 닫는다) — 항목 끝은 /resume의 **700자 컷**에 잘려 도달하지 않는다. 다음 행동이 없으면 없다고 적는다.
5) repo별 변경 파일 보고(**이 세션이 편집한 파일** 기준 — 그 밖의 미커밋은 **세션 밖 변경**으로 따로 표시, A와 동일) + 미커밋 경고. 커밋은 repo별 따로(팀 양식). append한 PROGRESS·DECISIONS가 ~800줄 또는 ~120KB 초과면 아카이브 안내(가장 오래된 항목부터 임계의 절반 이하까지). PROJECT_PLAN "미해결/관찰 중"의 종결 항목이 40건을 넘으면 미해결 아카이브 안내(가장 오래된 종결일부터 20건 이하로 · 열린 항목은 옮기지 않는다).
6) **(유지보수자 전용 단계 — remote가 `EleninJayTech/claude-dev`인 개발 저장소 클론이 있을 때만. 배포 저장소(`claude`) 클론의 `global-config/`엔 배포용 설치 스킬뿐이라(목록의 정본은 배포 워크플로의 복사 대상 — 개수를 적지 않는다) 미러가 아니다 — 거기서는 조용히 생략하고 결함으로 보고하지 않는다. 유지보수자 PC인데 개발 클론을 찾지 못했으면 생략 대신 "미러 대조 미확인" 한 줄)** 이번 세션에 `~/.claude/`나 그 저장소 `global-config/`를 고쳤으면 화이트리스트(정본은 개발 저장소 `global-config/README.md` 표) 해시 대조 — 차이 시 방향 판정+복사 안내. **판정 기준은 A와 동일**(구성 성격 4키만 실제 차이·포함 기준이 정본·글로벌 `CLAUDE.md`의 `dropin-applied` 줄 제외·줄바꿈 정규화 후 비교).
```

**D) 루트 라우터 `CLAUDE.md`** (통합 레이어)
```markdown
# 통합 워크스페이스 (개인 라우터)
> 각 repo 사실은 그 repo의 CLAUDE.md가 본체. 여긴 길잡이만(50줄 안팎).

## 모듈 별칭 → repo
- "<프론트 …>" → <repoA> / "<백엔드 …>" → <repoB> / "<RAG …>" → <repoC>

## 통합 워크플로 규칙 (Claude가 자동 적용)
- /resume·/wrap은 대상 repo+단위를 PWD>브랜치>질문 순 판별, 그 repo docs[/<단위>]/에 기록.
- 여러 repo를 건드리면 각 repo에 기록(주 대상 본문 + [공통] 교차). 크로스-repo 세션만 루트 docs/INDEX.md에 한 줄+링크.
- 커밋은 repo별로 따로(독립 git). 루트 레이어는 소유에 따라 비공유(개인) 또는 팀 repo 커밋(팀 — §E-4).
```

**E) 루트 `docs/INDEX.md`** (얇은 크로스-repo 인덱스)
```markdown
# 통합 작업 인덱스 (개인 또는 팀 공유 · 얇게 · 링크 기반)
> 본문은 각 repo docs[/<단위>]/. 여긴 크로스-repo 세션 한 줄 + 링크만. 길어지면 archive.
- 2026-07-03 [<repoB>:<unit> · <repoA>:<unit>] 채널 연동 → <repoB>/docs/<unit>/PROGRESS.md · <repoA>/docs/<unit>/PROGRESS.md
```

### F-3. 프로젝트 `.claude/settings.json` (allow/ask/deny + 크로스-repo)
```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "additionalDirectories": ["../<자주 함께 고치는 repo>"],
    "allow": [
      "Bash(git status:*)", "Bash(git log:*)", "Bash(git diff:*)", "Bash(git add:*)", "Bash(git commit:*)",
      "Bash(git switch:*)", "Bash(git checkout:*)", "Bash(git pull:*)", "Bash(git push:*)",
      "Bash(ls:*)", "Bash(cd:*)", "Bash(pwd)", "Bash(which:*)"
    ],
    "ask": [
      "Bash(git push --force:*)", "Bash(git push -f:*)", "Bash(git reset --hard:*)",
      "Bash(git clean:*)", "Bash(git rebase:*)", "Bash(rm -rf:*)"
    ],
    "deny": [
      "Bash(cat *_secure_config*)", "Bash(cat *.env*)",
      "Bash(type *.env*)", "Bash(Get-Content *.env*)", "Bash(gc *.env*)",
      "PowerShell(Get-Content *.env*)",
      "Bash(dd *)", "Bash(mkfs*)", "Bash(shutdown*)", "Bash(reboot*)",
      "Bash(rm -rf /)", "Bash(rm -rf /*)", "Bash(rm -rf ~*)"
    ]
  }
}
```
> `Bash(git push:*)` allow는 의도된 값이다 — 일상 push마다 프롬프트를 띄우지 않기 위해서고, `git push --force`·`-f` 형태는 위 `ask`가 묻는다. 허용은 권한일 뿐 push 여부는 §F-1 작업 브랜치 규칙대로 사용자가 정한다. 이 설정은 기본 브랜치 push를 막지 않으므로, 실제로 막아야 하면 원격의 브랜치 보호를 쓴다.
> `allow`엔 스택별 빌드/테스트 추가(`./gradlew:*`·`npm run:*`·`pytest:*` 등). 전체허용 `Bash(*)`는 개인 선택(팀 권장 아님).
> ⚠️ **`additionalDirectories`는 크로스-repo 작업이 있을 때만 — 단일 repo면 이 키를 통째로 뺀다.** 위 블록의 `../<자주 함께 고치는 repo>`는 플레이스홀더라, 지우지 않고 그대로 적용하면 **존재하지 않는 경로가 팀 공유 파일에 커밋된다**. JSON엔 주석을 달 수 없어 블록 안에 조건을 적을 수 없으니 이 줄이 정본이다. 경로는 **상대 경로로만** 적는다 — 절대경로는 그 PC에서만 유효해 팀 공유 파일에 커밋되면 다른 팀원 PC에서 부재 경로가 된다(머신 종속 경로가 꼭 필요하면 개인 파일 `.claude/settings.local.json`으로).

### F-4. `.gitattributes` (각 repo 루트 · 동시 append 충돌 자동 병합)
```
docs/PROGRESS.md       merge=union
docs/DECISIONS.md      merge=union
docs/**/PROGRESS.md    merge=union
docs/**/DECISIONS.md   merge=union
```
> ⚠️ `merge=union`은 동시 top-insert 순서가 약간 섞일 수 있음(둘 다 보존). DEC 번호는 날짜+작성자로. **검수·release 같은 장수 통합 브랜치로 반복 병합하면 "약간"이 아니다** — 최상단이 최근이 아니게 되므로 §F-6 양식의 **날짜**로 읽는다.
> ⚠️ **`PROJECT_PLAN.md`·`CLAUDE.md`는 이 목록에 넣지 않는다.** 체크박스 토글·기록 줄 교체는 append가 아니라 **줄 수정**이라, union을 걸면 `- [ ]`와 `- [x]`가 **둘 다 살아남아 파손**된다. 충돌하면 손으로 합친다 — PROJECT_PLAN은 **체크박스=완료 우선·미해결 목록=합집합**, `CLAUDE.md`의 `dropin-applied`는 **적용일이 최신인 줄 기준**(동률·필드별 예외는 00 STEP 5).

### F-5. `.gitignore` (각 repo)
```
# Claude 런타임
.claude/cache/
.claude/sessions/
.claude/logs/
# claude --worktree·에이전트 isolation이 만드는 격리 checkout (주석은 별도 줄 — .gitignore는 줄 머리 #만 주석이다)
.claude/worktrees/
# Claude 개인 구성 (커밋 금지)
.claude/settings.local.json
.claude/*.local.md
CLAUDE.local.md
```
> A-1 **루트를 git repo로 둘 때**(소유 무관 — 개인·회사 어느 쪽이든): 루트 `.gitignore`에 하위 repo 폴더(`<repoA>/` 등)도 제외. 중첩 repo 제외는 소유가 아니라 **git 중첩**이 만드는 요구다.

### F-6. 상태 뱃지 · 기록 양식
| 뱃지 | 의미 |
| --- | --- |
| 🚀 `[Done]` | PR/병합 가능한 독립 완결 |
| ⏳ `[Pending]` | 정상 빌드, 잔여 스펙 있어 이어서 |
| 🚨 `[Blocked]` | 컴파일 에러/외부 의존 교착으로 동결 |
| ↩️ `[Reverted]` | 병합·검수 후 되돌려짐(코드는 빠졌고 기록은 남는다) |
```markdown
- [<갈래>][Done] 게시판 카테고리 트리 추가 — @작성자 (feature/<갈래>) 2026-07-03
```
- **`[<갈래>]`는 flat repo에서도 비우지 않는다**(값 = 프로젝트·기능명). 다인 공유 파일에서 `/resume`이 **내 갈래를 가려낼 유일한 근거**다. **멀티레포에서 갈래는 repo가 아니라 repo 안의 단위**다(repo는 파일 경로가 이미 구분한다 — repo를 적으면 한 파일 안의 모든 항목이 같은 값이 돼 필터 구실을 못 한다).
- **날짜를 적는다** — union 병합이 최상단 순서를 섞으므로(§F-4) 순서에 의존하면 "최근"이 최근이 아니게 된다.
- **되돌림**: 원항목을 지우지 말고 **새 항목으로 append**(`[Reverted] <원작업> — <사유>`) + 원항목 끝에 `→ Reverted <날짜>`. `git revert`가 PROGRESS 줄까지 지우면 **그 줄은 되살린다** — 기록은 코드와 함께 되돌리지 않는다(append 전용 원칙이 git 조작으로 깨지는 자리다).

---

## G. 매일 운영 루틴
```text
프로젝트(또는 상위 폴더)에서 claude 실행
  → /resume             (원격 최신화 포함: clean이면 pull-first → git status로 미커밋 먼저 → 대상 판별 → 지난 기록)
  → @경로/파일 작업      (작게 쪼개기 · 여러 파일 건드리면 plan mode(Shift+Tab)로 시작
                         · 무관한 작업으로 넘어갈 땐 /clear
                         · 모델·강도 변경은 세션 시작에 몰아서 — §D-7)
  → /wrap               (대상 docs에 [상태] 기록 + 미커밋 경고)
  → repo별 git 커밋·푸시 (독립 git이면 각각. 미커밋 두지 말 것)
```
> ⚠️ **기록만 하고 커밋 안 하면 다음 세션이 못 찾는다**(미커밋은 git status로만 발견). 반드시 커밋.
> 💡 같은 문제로 **교정 2회 실패 시** 계속 고치지 말고 `/clear` 후 배운 것을 반영한 새 프롬프트로 — 거의 항상 이쪽이 빠르다.
> 💡 방향이 틀어지면 **`Esc`**(그때까지의 작업은 남는다). 이미 잘못 고쳤으면 **빈 입력창에서 `Esc` 두 번** 또는 `/rewind`로 코드·대화·둘 다를 이전 프롬프트 시점으로 되감는다 — **Bash로만 바꾼 파일은 되돌아가지 않으니** git으로 되돌린다.
> 💡 요구가 아직 흐리면 "스펙을 쓸 수 있을 때까지 나를 인터뷰해 줘, 다 되면 SPEC.md로"라고 요청하고, 구현은 그 파일을 들고 **새 세션**에서 시작한다(깨끗한 컨텍스트 + 글로 된 완료 기준).
> ⚠️ **같은 폴더의 동시 세션은 기본이 워크트리다**(§F-1에 같은 줄이 있어 프로젝트 `CLAUDE.md`에도 복붙된다) — 작업 트리·git 인덱스·HEAD·기록 파일을 공유해 서로의 미커밋이 섞인다. 두 번째 작업은 `claude --worktree <이름>`(격리 한계는 02 §C)으로 열고, **같은 폴더 예외**(같은 작업 브랜치 고정·다른 파일만·공용 파일과 전체 명령 금지·경로 지정 커밋 — 넷 다)는 §F-1 조건을 모두 만족할 때만이며 어긋나면 그 시점에 이동을 묻는다. 이어받을 대화는 `claude -n <이름>`·`/rename`으로 이름을 붙여 `claude --resume <이름>`으로 연다 — `claude -c`는 그 폴더의 **가장 최근 대화 하나**만 연다.

---

## H. 적응 규칙 (프로젝트마다 다른 것 → Claude가 채움)
| 변수 | 조정 |
| --- | --- |
| repo 수·위치 · 단위별 git 여부 | §B 표에서 유형 결정(이름을 여기 열거하지 않는다 — 표가 정본) |
| 동시성 ⓐ/ⓑ/ⓒ(§I 2) | **ⓑ부터 merge=union 필수**, ⓒ면 §E-3 단위분할+솔루션aware(ⓑ도 갈래 3+면 권장), ⓐ면 flat |
| 스택 | `allow`의 빌드/테스트 명령, `deny`의 산출물 경로 |
| 커밋 양식 | 팀 규칙에 맞춤(아래 기본값) |
| 단위 이름 | 프론트=app / 백엔드=module / RAG=domain 등 그 repo 1차 분할축 |

**커밋 양식(기본)**: `<타입>: <스코프> - <설명>` (타입 풀워드 `feature`/`fix`/`hotfix`/`refactor`/`docs`/`chore`). 팀에 다른 규칙 있으면 그걸 우선.

---

## I. 질문 템플릿 (부족하면 이걸 묻는다 · 추천값 포함)
1. **환경 유형**: 단일 repo(B) / 통합(A-1·A-2) 중 무엇? (코드로 판별했으면 확인만)
2. **동시성**(코드로 판별했으면 확인만 — §A STEP 1): ⓐ 혼자 / ⓑ 여러 명·**서로 다른 갈래**(각자 다른 프로젝트·기능) / ⓒ 여러 명·**같은 갈래**. → ⓑ부터 `merge=union` **필수**, ⓒ는 MSA 단위분할 **필수**(ⓑ도 갈래가 셋 이상이면 권장). **"같은 갈래"만 묻지 않는 이유** — 서로 다른 프로젝트를 하는 팀은 그 질문에 "아니오"가 나와 기록이 한 파일에 몰린다.
3. **크로스-repo**: 자주 함께 고치는 repo가 있나? → `additionalDirectories`에 등록.
4. **커밋 양식**: 팀 표준 커밋 메시지 규칙이 있나? (없으면 §H 기본값)
5. **루트 레이어**: 통합 환경이면 루트 레이어(§E-4)를 **쓸까**(기본: 아니오 — 권장 기본값은 개별 repo 각자 적용. `AGENTS.md`만 쓰는 하위 repo가 있으면 라우터가 그 repo 세션의 `AGENTS.md`를 끊는다는 사실을 선택지 설명에 병기 — §E-4 감지). 쓴다면 루트를 git repo로 둘까(백업), 비-git로 둘까? git repo면 **소유(개인/회사)**도 함께 정한다 — 회사 공유 repo면 라우터·INDEX가 팀 전원에게 커밋되므로 합의가 필요하다.
6. **기록 위치**: docs를 repo별로 둘까(권장) 한곳에 모을까?

---

## J. 보안 (셋업 전 최우선) 🔴
- **deny의 현재 커버리지**: Read/Edit deny 규칙은 파일 도구 + Bash 안의 인식되는 파일 명령(`cat`/`head`/`tail`/`sed` 등)까지 감지·차단한다. Read deny는 같은 경로의 **Edit·Write까지 차단**(편집 v2.1.208+·쓰기 v2.1.228+, 새 파일 생성 포함). **NotebookEdit만 미포함**이라 어떤 도구도 못 바꾸게 하려면 별도 `Edit(...)` deny가 필요하다(`Write(...)`·`NotebookEdit(...)`·`Glob(...)` 경로 규칙 자체는 무효다 — 받아들여지지만 매칭되지 않는다). 심볼릭 링크는 링크·대상 **둘 다** 검사해 하나라도 deny면 차단.
- **남은 구멍 2개**: ① 임의 서브프로세스(python/node 스크립트가 파일을 직접 open) 우회 가능 → OS 수준 차단은 아래 샌드박스. ② `cat`·`ls`·`head`·`grep` 등 읽기전용 내장 명령은 작업 디렉터리 안에서 **기본적으로 프롬프트 없이 실행**되므로, 막으려면 명시적 ask/deny 규칙 필요.
- **샌드박스** 🔴: `/sandbox` 또는 `sandbox.enabled`로 켜는 OS 수준 격리(Bash·PowerShell·Monitor 명령+자식 프로세스의 파일·네트워크 접근을 OS가 강제). **보안 경계는 아니다** — Claude가 샌드박스 밖 재실행을 요청할 수 있고 auto 모드는 묻지 않고 승인할 수 있다. 재실행까지 막으려면 strict 모드(공식 sandbox-setup `#turn-off-the-retry-with-strict-sandbox-mode`), 그 이상은 컨테이너·VM이다. 지원: **macOS(Seatbelt) · Linux · WSL2(bubblewrap+socat)**. **네이티브 Windows는 여전히 미지원** → Windows에선 WSL2에서 돌리거나, allow 좁게 + deny 규칙 기반으로 운용. 샌드박스 안 Bash도 기본은 일반 권한 흐름이다(`sandbox.autoAllowBashIfSandboxed` 기본 `false` — v2.1.324 전엔 `true`).
  - 샌드박스 기본 읽기 정책은 **컴퓨터 전체 읽기 허용**(일부 시스템 경로 제외)이다. **v2.1.341+는 `~/.ssh`·`~/.aws`·`~/.config/gcloud`·`~/.azure`·`~/.gnupg` 등을 기본으로 가린다** — npm·`gh`·git HTTPS·Docker·Kubernetes 자격증명과 환경변수는 여전히 읽히고, Read 도구에는 적용되지 않는다(그쪽은 deny). 그 밖의 것은 **`sandbox.credentials`**(v2.1.187+)로 차단하거나 env 토큰은 `mode: "mask"`로 대체 — 형식은 `credentials.files[]`={path,mode}·`credentials.envVars[]`={name,mode}(mode=`deny`|`mask`)이고, **`mask`는 user/managed 스코프와 `--settings`에서만 유효(repo의 `.claude/settings(.local).json`에선 무시)하며 `network.tlsTerminate`가 필요**하다. 확장 옵션(`extract`·`decode`(JWT)·`maskClaims`·`maskDuplicates`·`onExtractNoMatch`·`injectHosts`·`awsPairs`·`sigv4`·`allowPlaintextInject` 등 — 도입 버전은 필드마다 다르다)이 있다 — 세부 값별 매칭·마스킹 규칙을 더 촘촘히 지정할 때 쓴다. 전 서브프로세스에서 Anthropic·클라우드 자격증명 제거는 `CLAUDE_CODE_SUBPROCESS_ENV_SCRUB`. 파일 격리만 끄고 네트워크 격리는 유지하려면 `sandbox.filesystem.disabled`(v2.1.216+, user/managed·`--settings`에서만 유효 — managed가 `sandbox.filesystem`·credentials deny를 걸면 managed 값만, `CLAUDE_CODE_SUBPROCESS_ENV_SCRUB` 설정 시엔 무시).
- **격리 3단 — 어느 것을 쓰나**: 내장 샌드박스(위, 설치 불요·macOS·Linux·WSL2) → **dev container**(Docker 전제 — `.devcontainer/devcontainer.json` + 이그레스 방화벽 스크립트. **네이티브 Windows에서 격리가 필요할 때의 공식 대안**이다) → 전용 VM. 컨테이너에 `~/.ssh`·클라우드 자격증명을 마운트하면 격리 의미가 사라진다. 절차는 공식 `devcontainer` 문서를 직접 참조 — 이 문서는 선택 기준만 든다.
- **PowerShell 규칙**: `PowerShell(Get-Content *)` deny 하나로 별칭(`gc`·`type`·`cat`)까지 자동 매칭(대소문자 무관, 파이프·`;`로 나뉜 복합 명령은 **모든 하위 명령**이 규칙을 통과해야 허용). Bash 규칙은 별칭 정규화가 없으므로 Git Bash 병용 시 3종 유지(§D-3·§F-3).
- **규칙 우선순위**: deny → ask → allow 순 첫 매치. 넓은 deny는 더 좁은 allow보다 항상 우선(= deny에 예외를 뚫을 수 없음). 스코프 간에도 동일 — 어느 스코프든 deny가 있으면 다른 스코프 allow로 못 뚫는다.
- **파라미터 매칭**: deny/ask 규칙은 `Tool(param:value)` 형식으로 도구의 최상위 입력 파라미터도 매칭 가능(예: `Agent(model:opus)`, 샌드박스 우회 재시도에 프롬프트를 강제하는 `Bash(dangerouslyDisableSandbox:true)` ask). 최상위 스칼라 값만(중첩 불가)·규칙당 파라미터 1개이고, MCP 도구는 `mcp__<서버>__<도구>(param:value)` 형식으로 v2.1.352+부터 settings에서도 된다(그 전 버전은 `--disallowedTools`만).
- **최선**: 진짜 비밀번호·API 키·인증서를 **작업 레포에 두지 않기**(별도 vault·환경변수·`_secure_config` 등).
- **차선**: 불가피하면 `.env` + deny + (macOS·Linux·WSL2면) 샌드박스 + `sandbox.credentials`. 단 완전 차단 아님을 인지(샌드박스 프록시는 기본적으로 TLS 내용을 검사하지 않음 — 넓은 도메인 allow는 유출 경로가 될 수 있음).
- **입력 단계(프롬프트에 붙여넣은 키)**: deny·샌드박스는 파일·명령만 본다. 붙여넣은 키는 `UserPromptSubmit` 훅이 exit 2 또는 `decision: "block"`으로 처리 전에 거부할 수 있다(`suppressOriginalPrompt`로 차단 메시지에서 원문 제외 — 형식은 공식 hooks 문서 UserPromptSubmit 절). 단 **전사·`history.jsonl`엔 남고**(공식: 디스크에서 지키는 수단이 아니다), 기본 30초 타임아웃이면 통과하며(`onFailure: "block"`으로 바꾼다), 백그라운드 서브에이전트 보고·예약 작업(`/loop`) 턴에도 돈다. 붙여넣었으면 **키를 폐기·재발급**하고, 로컬 기록은 `claude purge`(프로젝트 단위 — 전사와 `history.jsonl`의 해당 줄)로 지운다. `cleanupPeriodDays`(기본 30일)는 전사만 줄이고 `history.jsonl`은 남긴다(HIPAA 구성 제외).
- 글로벌 `CLAUDE.md #8`이 "cat .env 금지"를 행동 규칙으로 보완.
- **웹 노출 — 운영 서버에 Claude 파일이 올라가는 경우** 🔴: 저장소 폴더가 **그대로** 운영(외부 공개) 서버의 웹 루트가 되면(폴더째 FTP·압축 업로드, 서버에서 `git pull`) 커밋한 `CLAUDE.md`·`AGENTS.md`·`.claude/`·`.mcp.json`·`docs/`(PROGRESS·DECISIONS·plans, 03 §15 ops-kit의 `docs/status/`)·드롭인 문서 사본이 URL로 읽힌다(대소문자를 가리지 않는 서버면 `/claude.md`로도). 검수·테스트 서버는 대상이 아니다 — 문제는 외부에 열린 운영 서버다. **신호(이 줄이 정본)**: Claude 파일이 놓이는 폴더(보통 저장소 루트)에 웹 진입 파일(`index.php`·`index.html`·`index.jsp`·`default.aspx` 등)이나 웹 서버 설정(`.htaccess`·`web.config`)이 있다 — 빌드 산출물(`dist/`·`build/`)이나 하위 공개 폴더(`public/`·`webroot/`)만 서빙하는 구조면 신호가 아니다. **대응은 셋 중 하나**(설정 변경은 사용자·배포 담당자 결정 — 이 문서는 서버 설정을 만들지 않는다): ⓐ 운영 배포에서 제외(업로드 목록·배포 스크립트의 제외 목록, `git archive`로 묶으면 `.gitattributes`의 `export-ignore`) ⓑ 운영 웹 서버에서 그 경로 접근 차단(방법은 그 서버의 공식 문서) ⓒ 커밋하지 않고 로컬 전용(`.git/info/exclude` — 팀 공유를 포기한다). **확인**: 운영 배포 뒤 `curl -s -o /dev/null -w "%{http_code}" https://<운영 도메인>/CLAUDE.md`(Windows PowerShell은 `curl.exe`)가 `404`·`403`이면 통과 — `200`이면 받은 내용이 그 파일인지 본다(없는 경로에도 첫 화면을 돌려주는 사이트가 있다). `/claude.md`·`/.claude/settings.json`·`/docs/PROGRESS.md`도 같은 방법으로 본다. 이미 열려 있었으면 그 파일에 적힌 내부 정보(경로·계정 이름·결정 기록)를 점검하고 시크릿이 있었으면 교체한다.

### J-1. 권한 모드 운용 — auto mode 🟢
"매번 승인(manual)"과 "전부 스킵(`--dangerously-skip-permissions`)" 사이의 중간지대. **별도 분류기 모델**(기본 Sonnet 5)이 각 액션을 실행 전 심사해 안전한 것은 통과시키고, 요청 범위를 벗어난 행동·미인식 인프라 대상·읽은 콘텐츠(프롬프트 인젝션)에서 유래한 행동을 차단한다.
- **켜기**: **v2.1.283+는 모든 플랜·프로바이더에서 대화형 터미널·VS Code 세션의 기본 시작 모드가 auto다**(`permissions.defaultMode`가 있으면 그 값이 이긴다 — 그 전 버전은 Pro·Max·Team만 기본, 2026-09-30 확인). 설치·업그레이드 직후 첫 세션은 feature flag가 오기 전이라 다른 모드로 시작할 수 있다. 바꾸려면 `Shift+Tab` 순환(auto에서 첫 타는 `default`, 이후 `default`→`acceptEdits`→`plan`, auto를 쓸 수 있으면 다시 `auto`) 또는 `--permission-mode`. 기본 시작 모드 고정은 `defaultMode: "auto"` — 단 **user/managed 스코프만 유효**(프로젝트·로컬 settings에선 적용되지 않는다: repo가 스스로 권한을 올리는 걸 막는 설계).
- **규칙과의 관계**: 명시적 **ask 규칙은 auto mode에서도 프롬프트 강제**, deny는 그대로 차단(분류기가 deny를 뚫지 못함). `rm -rf /`·`~` 같은 critical path 삭제는 분류기가 심사하지 않고 **터미널에선 시간제한 승인 프롬프트, 그 밖에선 거부**다(allow 규칙으로 못 푼다 — 공식 permission-modes). 요청하지 않은 파괴적 git 명령·트랜스크립트 조작은 차단. 단 **설치한 mod가 도구 호출을 승인하면 auto 분류기를 건너뛰고**, managed settings가 없고 Team/Enterprise 로그인도 아니면 ask 규칙·`PreToolUse` 차단·deny까지 넘는다(03 부록 경고). mod가 없는 구성에서만 위 보증이 그대로다.
- **작업 디렉터리 밖 읽기**: auto는 Read·Grep·Glob으로 작업 디렉터리 밖의 파일을 **묻지 않고 읽는다**(네트워크 경로만 예외. v2.1.339 전에는 처음 한 번 물었다). 막으려면 user settings에 `permissions.blockReadsOutsideWorkingDirectories: true`를 직접 넣는다 — 모든 세션·모드에서 파일 도구가 그 밖을 못 읽는다. 다른 repo를 읽는 교차 기록이 갑자기 막히면 이 키를 본다(옛 버전의 물음에서 "No, and block…"을 골랐어도 기록돼 있다). `~/.claude/`도 예외가 아니다 — 스킬·플러그인·rules·에이전트·커맨드·`CLAUDE.md`만 계속 읽히고 `projects/`·`settings.json` 등은 막힌다. 풀려면 `/add-dir` 또는 키 삭제(공식 permission-modes·settings-reference).
- **회사 환경 주의** 🔴: v2.1.283+는 **Enterprise도 auto로 시작한다**. 조직이 manual로 시작하게 하려면 managed settings의 `permissions.defaultMode`(사용자가 auto로 바꿀 수는 있다), 선택 자체를 없애려면 아래 `disableAutoMode`다. 관리자가 managed settings `permissions.disableAutoMode: "disable"`로 조직 전체를 끌 수 있다 — **조직 정책이 항상 우선**이며 이 문서로 우회 구성하지 않는다. 프로바이더는 API·Claude Platform on AWS·Bedrock·Google Cloud·Foundry 모두 기본 제공(v2.1.207+)이고, 모델 하한은 전부 Opus 4.6+·Sonnet 4.6+·Haiku 5.5·Fable 모델이다(Bedrock 등 서드파티는 Opus 4.6·Sonnet 4.6이 v2.1.328+, Haiku 5.5가 v2.1.293+).
- **한계**: 프롬프트를 줄일 뿐 안전 보장이 아니다 — 방향을 신뢰하는 작업에만 쓰고, 민감 작업(배포·시크릿 인접·대량 삭제)은 manual/plan으로 내려서 검토한다. plan mode 중에도 분류기가 셸 명령을 심사한다(`useAutoModeDuringPlan` 기본 on, v2.1.218+ — critical path 삭제는 예외).
- **분류기 비용**(Enterprise·API 키·Claude Platform on AWS·Bedrock·Google Cloud·Foundry — Pro·Max·Ultra·Team은 해당 없음): v2.1.278+는 분류 검사를 **서버가 세션 요청 안에서 무료로** 한다. 사내 LLM 게이트웨이·프록시가 요청을 변형하면 서버 검사가 닿지 않아 **예전처럼 과금되는 자체 분류 요청**으로 돌아가고, 세션에서 한 번 `this session isn't eligible` 알림이 뜬다(auto mode는 그대로 동작). **2027-02-16부터는 그 자체 분류 요청이 없어져** 서버 검사가 닿지 않는 세션은 승인 프롬프트나 거부로 바뀐다 — 그 전에 v2.1.345 이상으로 올리고 게이트웨이가 검사에 필요한 필드를 넘기는지 관리자가 확인한다(공식 auto-mode-classifier-billing). 확인은 `/status`의 `Auto mode server` 행(`Enabled`/`Disabled`) — 게이트웨이 쪽 조치는 관리자 사안이다.

---

## K. 트러블슈팅
| 증상 | 확인 |
| --- | --- |
| `/resume`·`/wrap` 자동완성 안 뜸 | IDE 재시작 / 폴더·파일명 / `SKILL.md`의 `name:` |
| `/` 자동완성에 같은 명령이 2개 | 구형 `commands/<이름>.md`와 `skills/<이름>/`이 함께 있음(실행은 스킬 쪽) — **commands 쪽 삭제**(스킬이 정본, §F-2 주의) |
| IntelliJ에서 Claude 안 열림 | 플러그인 설치 후 **완전 재시작** / `Ctrl+Esc` |
| hooks 안 도는 듯 | 매처 철자가 §D-3 블록과 정확히 같은지(`SessionStart`, `manual` 게이트를 골랐으면 `PreCompact`까지의 `matcher` 값) · `disableAllHooks: true`·`--safe-mode` 켜짐 여부(hook·커스텀 상태줄이 전부 멈춘다) |
| `/resume`가 진행 중 작업 못 찾음 | 미커밋+다른 브랜치라서 — skill이 `git status` 먼저 보는지 / **`/wrap` 후 커밋** 습관화 |
| 같은 PROGRESS Git 충돌 | `.gitattributes` merge=union 있는지 / append 전용인지 |
| A-1인데 일부 repo 못 읽음 | **상위 폴더**에서 `claude` 실행했는지 |
| A-2에서 IDE엔 보이나 Claude가 못 읽음 | `--add-dir` 빠짐(세션 한정) |
| 여러 repo 한 번에 커밋 안 됨 | 정상 — 독립 git. repo별 따로 |
| 커밋은 됐는데 push가 403·권한 없음 | **로컬 커밋 유지 + 권한자 경유**(PR·패치 전달) — 기록은 커밋에 남아 다음 /resume가 발견한다 |
| `.env`를 Claude가 읽으려 함 | deny + CLAUDE.md #8 / **근본은 시크릿 분리** |
| 운영 사이트에서 `/CLAUDE.md`·`/claude.md`가 열림 | 저장소째 운영 서버로 올라간 것 — §J `웹 노출`(운영 배포 제외·서버 차단·로컬 전용 중 하나) · 열려 있던 파일의 내부 정보 점검·시크릿 교체 |
| Windows에서 Bash 없다고 에러 | Claude Code `v2.1.120+`로 업데이트(PowerShell만으로 동작) · Bash 도구를 쓰려면 Git for Windows(§D 서두) — 깔았는데 못 찾으면 `env`의 `CLAUDE_CODE_GIT_BASH_PATH` |
| Windows에서 Claude Code 버전이 오르지 않는다 | WinGet 설치본은 자동 업데이트가 꺼져 있다 — WinGet으로 직접 올리거나 `env`에 `"CLAUDE_CODE_PACKAGE_MANAGER_AUTO_UPDATE": "1"`(세션이 돌고 있으면 exe 잠금으로 업그레이드가 실패할 수 있다 — 세션을 닫고 다시) · 네이티브 설치(`irm https://claude.ai/install.ps1 \| iex`, 관리자 불필요)는 스스로 갱신한다 |
| 셋업이 전반적으로 이상함 | **`/doctor`** — 구성 전체 진단+수정 제안(비대 CLAUDE.md 트림 제안 포함 v2.1.206+, `/checkup` 별칭) |
| 새 모델로 바꾼 뒤 지시가 낡았는지 | **`/doctor prompt-audit [경로]`**(v2.1.283+) — `CLAUDE.md`·`AGENTS.md`·rules·skills·commands·subagents·output styles에서 **구 모델용 지시·없는 파일/명령 참조·서로 상충하는 파일**을 찾아 보고·편집 제안만 한다(적용하라고 할 때까지 파일은 그대로) |
| Claude Code에서 `Credit balance too low · Add funds` | 환경의 `ANTHROPIC_API_KEY`(또는 `apiKeyHelper`)가 **Max·Ultra·Team API 크레딧만 있는 Console 조직** 키라서 — 그 크레딧은 Claude Code를 덮지 않는다. `/status`로 쓰고 있는 인증을 확인하고, 셸 프로필·settings `env`에서 그 키를 빼 구독으로 돌아간다(`-p`는 키가 있으면 무조건 키를 쓴다). 크레딧을 쓰는 경로는 02 §F 팬아웃 주석 |

---

## L. 유지보수 (6개월마다 재검증) ⭐
Claude Code는 매주 바뀐다. 6개월마다 30분:
- `code.claude.com/docs/en/whats-new` 최신 항목 확인.
- ✅(2026-11-02 종결) `CLAUDE.local.md`는 계속 지원된다 — §F-1·§F-5가 개인 파일로 쓴다(memory: *"loads alongside CLAUDE.md"*).
- §D-6 `modelSettings` 예시가 **자리표시자 키**를 유지하는지(실제 모델 ID를 박으면 세대 교체마다 낡는다 — `claude-fable-5` → `claude-fable-5-1`이 실례) · 모델별 **기본 effort**(Opus·Sonnet 5.6·Fable 5.2=`medium` — 모델마다 다르고, 새 모델은 이전 저장값을 물려받지 않는다).
- ✅(2026-09-16 종결) ⓐ `modelSettings`(모델별 저장값)가 `effortLevel`(저장값 없는 모델의 폴백)을 이긴다 — settings 레퍼런스 원문 재확인(이전 재검증 서술 그대로 확정 — 특정 버전 행을 인용하지 않는다. R20 병합되면 근거가 사라진다). ⓒ §J-1 auto 기본 시작 모드 도입 = macOS/Linux/WSL v2.1.228+·네이티브 Windows v2.1.233+, 2026-08-14(이후 v2.1.283에 전 플랜 기본으로 넓어졌다 — 본문은 현행만 적는다).
- ✅(2026-09-30 종결) §E `AGENTS.md` 로드 조건은 **작업 디렉터리와 그 상위**의 `CLAUDE.md`·`.claude/CLAUDE.md`·`CLAUDE.local.md`를 센다(`~/.claude/CLAUDE.md`·managed·`.claude/rules/`는 세지 않는다 — memory `#agents-md`). §E-4 감지에 라우터 고지를 넣었다.
- ✅(2026-09-30 종결) `/init`은 import를 스스로 넣지 않는다. 기본 `/init`의 흡수 대상은 Cursor·Copilot 규칙뿐이고, `AGENTS.md`는 `CLAUDE_CODE_NEW_INIT=1`일 때 흡수, `/import`는 사본을 덧붙인다 — §E에 "복사본과 import 중 하나만"을 넣었다.
- ✅(2026-11-02 종결) ⓑ 스킬 `effort:`의 턴 경계: 공식 skills *"Effort level for the rest of the current turn"* · model-config *"applies until the end of the turn it runs in, or for the forked subagent's run with `context: fork`"*.
- ✅(2026-09-23 종결) 세션 중 새로 만든 `~/.claude/CLAUDE.md`는 **그 세션에 로드되지 않는다** — 공식 memory가 CLAUDE.md를 *"at the start of every session"* 로드하고 확인은 *"in your next session"* 하라고 한다. §검증 ⓐ의 "새 세션에서 재확인" 대기 분기는 필요하다(유지).
- ✅(2026-12-27 종결) `modelSettings` 이전 세대 키는 새 세대에 적용되지 않는다 — changelog v2.1.354 *"a level … you saved for Opus 5.5 or Sonnet 5.5 doesn't carry over"*(§D-6 반영). 🟡(2026-10-08) 스킬 frontmatter `effort:`만 다를 때의 캐시 영향 — prompt-caching은 스킬 `model:`만 다룬다(§D-7).
- ✅(2026-11-02 종결) Haiku 5.5의 effort 지원은 전 단계다(model-config 표) — §D-6 목록에 넣었다.
- 정기 확인(2026-10-08 유효 — 샌드박스 `mask`·`filesystem.disabled`의 `--settings` 스코프·확장 필드별 버전 정정, 테마는 `theme` 키 문서화): deny의 서브프로세스 우회 한계, **샌드박스 네이티브 Windows 미지원**(macOS·Linux·WSL2만 — sandboxing), `sandbox.credentials` 스키마(`files[]`={path,mode}·`envVars[]`={name,mode}, mode=`deny`|`mask` + 확장 필드(도입 버전 필드별 상이) — §J 본문에도 반영), `attribution` 스키마, auto-memory 한도(MEMORY.md 200줄/25KB), mod가 deny를 넘는 조건(managed settings 유무·Team/Enterprise 로그인 여부·`allowModsToOverrideDenyRules` 기본값) 변경 시 §J-1 재확인(출처 `code.claude.com/docs/en/permissions` §Extend permissions with hooks).
- **dev container 격리 경로**(§J 격리 3단) — feature 이미지·이그레스 방화벽 스크립트 구성이 유지되는지, 네이티브 Windows 대안이라는 위치가 바뀌지 않았는지(내장 샌드박스가 Windows를 지원하기 시작하면 이 줄의 근거가 사라진다).
- **§D 서두 멀티세션 구성 권고** — `preferredNotifChannel`의 `terminal_bell` 값·데스크톱 알림 기본 목록(Windows Terminal 미포함)·`--worktree` 이름 재사용(같은 이름이면 기존 워크트리를 연다)이 유지되는지(terminal-config `#get-a-terminal-bell-or-notification`·worktrees `#reuse-a-worktree-name`, 2026-11-07 확인). 링크한 외부 페이지는 내용이 바뀔 수 있어 재검증 때 같은 축(워크트리·doctor 서술)을 다시 읽는다.
- **§D 서두 Git for Windows 권장** — 공식 setup의 권장/선택 표기·없을 때 PowerShell 대체·Monitor 도구 요건·`CLAUDE_CODE_GIT_BASH_PATH`·PowerShell 도구 기본값(계정 종류별)·`Bash` deny가 PowerShell 도구를 끄는 조건이 유지되는지(setup `#install-on-native-windows`·tools-reference `#powershell-tool`, 2026-11-07 확인). 🟡 `claude doctor`가 Git Bash 인식을 보고하는지는 공식 미명시.
- **§D 서두 agent view · §K WinGet 자동 업데이트** — agent view의 research preview 표기·워크트리 격리와 그 예외(`/bg`·`←`·비-git)·셧다운 동작·세션별 쿼터(agent-view), WinGet 자동 업데이트 꺼짐·`CLAUDE_CODE_PACKAGE_MANAGER_AUTO_UPDATE`·exe 잠금(setup)이 유지되는지(2026-11-16 확인). preview가 끝나 명령·동작이 바뀌면 §D 서두 문장을 고친다.
- `/model` 최신 정책(별칭이 가리키는 실제 모델·`best`의 해석), `claude --version`.
- `/effort` 단계 명칭·모델별 지원 범위·`ultracode` 동작, 에이전트·스킬 frontmatter 키 생존 — `effort:`·`arguments:`·`allowed-tools`·`disable-model-invocation`(정본 §F-2. `effort:`는 2026-07-20 확정).
- **§J-1 작업 디렉터리 밖 읽기** — auto가 묻지 않고 읽는 기본값(v2.1.339+)·네트워크 경로 예외·`blockReadsOutsideWorkingDirectories`의 범위가 유지되는지(공식 permission-modes, 2026-12-27 확인).
- **§J-1 분류기 자체 요청 종료(2027-02-16)** — 날짜가 지나면 §J-1 분류기 비용 줄을 현행만 남긴다(공식 auto-mode-classifier-billing).
- **§D-7 캐시 축** — TTL 버킷(5분/1시간)·**idle compaction**(기본값·조건·끄는 키)·`promptCacheTtl`/`subagentPromptCacheTtl` 값 집합·`/usage`의 `Prompt cache` 줄·**effort가 캐시 키**라는 동작·캐시를 깨는/지키는 행동 목록(공식 prompt-caching·costs 문서). **§D-6 컨텍스트 습관의 위임·전처리 권고**(costs의 서브에이전트 위임·훅 전처리 절)가 유지되는지.
- §F-2 **A·B·C 전 템플릿**의 폴백(비-git·`docs/` 부재·단위 없음·단일 repo)·**조건부 안내 어휘**(조치 대기·`게이트 차단`·`소스없음`/`확보 실패` — 새 어휘가 늘 때마다 A·B·C 템플릿 전부도 함께 늘려야 한다)·**미러 대조 판정 기준**(구성 성격 4키·포함 기준 정본·`dropin-applied` 줄 제외·줄바꿈 정규화)이 배포된 글로벌 스킬 실물과 일치하는지 — 문서만 고치고 스킬을 빠뜨리면(또는 그 반대로) 같은 공백이 방향만 바꿔 재발한다. **점검 범위에서 A를 빼지 말 것**: 단일 repo 신규 설치자가 쓰는 것이 A다(도입 경위는 저장소 git 이력 — 버전 표에선 병합 행 안이다).
- **§K `/doctor prompt-audit`** — 하위 명령 이름·감사 대상 파일 종류·"보고·제안만" 동작이 유지되는지(공식 memory·commands).
- **`AGENTS.md` 로드 규칙**(§E 공통) — `CLAUDE.md`·`CLAUDE.local.md`가 있으면 읽지 않는 기본값 · `@AGENTS.md` import 권장 · Windows symlink 제약이 유지되는지(공식 memory `#agents-md`).
- **§F-1 같은 폴더 동시 세션의 예외 조건** — 조건 ⓑ의 판단 도구(03 §12 session-board)가 셸 편집을 못 보는 한계가 유지되는지, Claude Code가 같은 폴더 동시 세션·워크트리에 대한 공식 권고를 새로 냈는지(공식 worktrees·common-workflows — 생기면 조건을 그쪽에 맞춘다).
- **§G 세션 분리 축** — `claude -c`(그 폴더의 가장 최근 대화)·`-n`/`/rename`(세션 이름)·`--resume <이름>`·`--worktree`(worktree 위치·분기·정리) 동작 · `--worktree`의 브랜치 이름(`worktree-<이름>`)·이름 재사용·`EnterWorktree` `path`의 `.claude/worktrees/` 밖 승인(§F-1 고유번호 규칙의 전제)(공식 sessions·worktrees, 2026-09-13 확인 · 고유번호 전제는 2026-10-26 확인). 같은 폴더 동시 세션에 대한 **공식 경고는 없다**(같은 날 확인) — 생기면 §G 줄의 근거를 그쪽으로 바꾼다.
- **§K 크레딧 잔액 오류 행** — Max·Ultra·Team API 크레딧의 대상(Claude Code 제외)·`Credit balance too low` 문구·인증 우선순위(`-p`는 `ANTHROPIC_API_KEY`를 항상 쓰고 대화형은 1회 승인)가 유지되는지(platform `api-credits-for-subscribers`·code.claude.com `authentication`, 2026-10-18 확인).
- ✅(2026-11-22 종결) `~/.claude/`는 `blockReadsOutsideWorkingDirectories`의 통째 예외가 아니다 — 스킬·플러그인·rules·에이전트·커맨드·`CLAUDE.md`만 읽힌다(settings-reference). 글로벌 기록(`~/.claude/CLAUDE.md`) 읽기는 유지되고 `projects/` 열거는 막힌다(§J-1 반영). 🟡 `.claude/worktrees/` 안 세션이 본체 `CLAUDE.md`를 함께 로드하는지 — 2026-12-27 이 저장소의 워크트리 세션에서는 워크트리 것만 로드됐다(관찰 1회). 일반 규칙(작업 디렉터리와 그 위 전부)으로는 로드되나 CLI 세션에 대한 명문은 없다(예외 명시는 서브에이전트 워크트리·데스크톱뿐).
- **§J 입력 단계** — `UserPromptSubmit` 차단 방식(exit 2·`decision: "block"`)·`suppressOriginalPrompt`·디스크 잔존 문구("isn't a way to keep a secret off disk")·기본 타임아웃(30초)과 통과 동작·자동 턴 실행 목록·`claude purge` 범위·`cleanupPeriodDays` 기본값이 유지되는지, 입력 단계 시크릿 감지가 내장되거나 공식 예시가 생겼는지(공식 hooks·claude-directory, 2026-12-14 확인).
- **§J 웹 노출의 Claude 파일 목록** — Claude Code가 프로젝트에 두는 파일(`CLAUDE.md`·`CLAUDE.local.md`·`.claude/`·`.mcp.json`·`AGENTS.md`)이 공식 memory·settings 문서와 맞는지(새 프로젝트 파일이 생기면 §J 목록에 더한다).
- ✅(2026-12-27 종결) §D-6 `ultrathink` 승격 대상에 Fable 5.2가 든다(model-config *"Fable 5.1 or later"*).
- **best-practices 습관 축**(2026-11-29 확인) — "What you can stop doing" 표(강조·재촉 문구·아키텍처 서술)·`be ambitious`·인터뷰 예시·`Esc` 두 번(빈 입력창 조건)·checkpointing의 Bash 미추적이 유지되는지(공식 best-practices·checkpointing·interactive-mode).
- **자기 점검(갱신 의식)** — 재검증·개정은 기억이 아니라 **당일 공식 문서** 조회로 한다(확인 못 한 항목엔 🟡을 단다). 고쳤으면 ① 버전 표에 한 줄(무엇을 왜) ② 헤더·푸터의 버전과 "최종 갱신"·"최근 재검증" 날짜 ③ 저장소 `CLAUDE.md` 구성물 표 ④ 이 체크리스트 ⑤ 기계 검사 통과를 빠짐없이 한다. 버전은 네 곳에 있고 **하나만 빠져도 4축이 어긋난다** — 골격 규칙의 정본은 `docs/DOC_CONTRACT.md`다.
- ✅ 해소된 과거 항목(재확인 불필요): CLAUDE.local.md deprecation 우려 → **계속 지원**(2026-07-20 확인, `.gitignore` 추가 권장 유지).

---

## 핵심 출처 🟢
IDE 통합·`--add-dir`(ide-integrations·large-codebases) / permissions·deny 한계 / hooks / skills / memory·auto-memory — 모두 `code.claude.com/docs` 및 `docs.anthropic.com`.

**문서 정보** — 통합 마스터(범용) **v1.133**. 변경 이력은 최상단 버전 표 참조(유래: 8개 소스 통합 초판 — 최상단 병합 행).
최종 갱신: 2026-12-27 · 최근 재검증: 2026-12-27 / 참조: Claude Code v2.1.358, Opus 5.6·Sonnet 5.6(v2.1.354+) · Haiku 5.5(v2.1.293+) · Fable 5.2(v2.1.321+).
