---
name: feature-doc-guard
description: 기능 코드를 고쳤는데 docs/features/ 의 해당 기능 문서를 함께 갱신하지 않은 커밋을 막는 가드를 현재 프로젝트에 설치·제거·점검한다. git pre-commit 훅과 Claude Code PreToolUse 훅 두 가지를 설치하며, 스테이징된 소스 파일을 00_inventory.md 의 담당 코드 위치와 기능 문서의 코드 참조로 역추적해 문서 파일이 같이 스테이징됐는지 확인한다. 사용자가 문서 누락 방지, 커밋 가드, 문서 강제, pre-commit 훅, 문서 안 고치고 커밋 막기를 언급하면 이 스킬을 쓴다.
argument-hint: "install | uninstall | check"
allowed-tools: Bash(python *) Bash(python3 *) Bash(git diff *) Bash(git rev-parse *)
---

# feature-doc-guard

`$0` 가 install / uninstall / check 중 하나다. 없으면 세 가지를 설명하고 고르게 한다.
`docs/features/00_inventory.md` 가 없으면 "먼저 `/dandi-feature-docs:feature-docs init`" 을 안내하고 중단한다.

## install

1. `${CLAUDE_SKILL_DIR}/scripts/check_docs_sync.py` 를 프로젝트의
   `.claude/hooks/check_docs_sync.py` 로 복사한다 (프로젝트 안에 두고 커밋해야 팀원의 Claude Code 훅에서도 동작).
2. **git pre-commit 훅**: `git rev-parse --git-path hooks/pre-commit` 이 가리키는 파일이 없으면 만들고, 있으면 끝에 추가한다
   (이미 `# feature-doc-guard` 블록이 있으면 더하지 않고 아래 내용으로 바꾼다. 워크트리에서는 `.git` 이 파일이라 `.git/hooks` 를 직접 쓰지 않는다. `core.hooksPath` 가 설정돼 있으면 쓰기 전에 묻는다).
   이 훅은 커밋되지 않으므로 클론마다 `install` 을 따로 실행해야 한다.
   Windows 에서도 git 이 sh 로 실행하므로 sh 문법으로 쓴다.
   ```sh
   #!/bin/sh
   # feature-doc-guard
   if [ -f .claude/hooks/check_docs_sync.py ]; then
     python .claude/hooks/check_docs_sync.py --staged || exit 1
   fi
   ```
   파일 존재를 먼저 보는 이유: 훅은 클론 전체가 공유하는데 스크립트는 브랜치마다 다르다 — 없는 브랜치의 커밋까지 막지 않는다.
   `python` 이 없고 `python3` 만 있는 환경이면 그에 맞춘다. 실행 권한을 준다.
3. **Claude Code 훅**: 프로젝트 `.claude/settings.json` 의 `hooks.PreToolUse` 에 아래를 추가한다
   (기존 훅은 보존, 같은 항목이 이미 있으면 더하지 않는다). 이러면 Claude 가 `git commit` 을 실행하기 직전에도 검사하고, 누락이면 그 호출을 막는다.
   ```json
   {
     "matcher": "Bash|PowerShell",
     "hooks": [{
       "type": "command",
       "command": "python \"${CLAUDE_PROJECT_DIR}/.claude/hooks/check_docs_sync.py\" --staged --only-on-commit"
     }]
   }
   ```
   `--only-on-commit` 은 stdin 으로 들어오는 도구 입력에 `git commit` 이 포함될 때만 검사한다.
   경로를 `${CLAUDE_PROJECT_DIR}` 로 적는 이유: 훅은 세션의 현재 폴더에서 돌아, 하위 폴더로 `cd` 한 뒤에는 상대 경로의 스크립트를 찾지 못하고
   python 이 종료 코드 2 를 내 모든 셸 호출이 막힌다. 옛 형태(`Bash` 매처·상대 경로)가 이미 있으면 이 항목으로 바꾼다.
   실행 직전에 이미 스테이징된 것만 본다 — `git add … && git commit` 묶음과 `git commit -a` 는 통과하므로 pre-commit 이 최종 방어다.
4. `.claude/hooks/` 와 settings.json 을 커밋 대상에 포함하라고 안내한다. 팀에 공유되는 것은 Claude 경유 커밋 검사뿐이고,
   `install` 을 하지 않은 클론의 터미널·IDE 커밋은 막지 않는다고 알린다.
5. 설치 후 `check` 를 한 번 실행해 동작을 보여준다.

## uninstall
pre-commit 에서 `# feature-doc-guard` 블록을, settings.json 에서 해당 훅 항목을 제거한다.
pre-commit 은 커밋되지 않으므로 `install` 한 클론마다 걷어야 한다고 알린다.
`.claude/hooks/check_docs_sync.py` 는 사용자에게 물은 뒤 삭제한다.

## check
`python .claude/hooks/check_docs_sync.py --staged` 를 실행해 결과를 보여준다.
설치 전이면 `${CLAUDE_SKILL_DIR}/scripts/check_docs_sync.py` 로 실행한다.

## 동작 규칙 (스크립트)
- 스테이징된 파일 중 docs/, 테스트, 설정, 잠금 파일을 제외한 소스 파일을 대상으로 한다.
- 각 파일을 00_inventory.md 의 "담당 코드 위치" 열과 각 F-xxx 문서의 "코드 참조" 절에서
  찾아 영향 기능을 구한다. 접두 일치(디렉터리)도 인정한다.
  경로 일부만 같은 파일명(접미사)은 일치로 보지 않는다 — 구분자 `/` 경계에서만.
  인벤토리 경로의 `[ ] ( ) + @ $ ~` 는 이름의 일부로 읽는다(`app/(shop)/[slug]/page.tsx`). 경로를 감싼 설명용 괄호와 마크다운 링크는 벗긴다.
- 영향 기능의 F-xxx 파일이 스테이징에 없으면 목록을 출력하고 커밋을 막는다 (pre-commit 은 종료 코드 1, Claude Code 훅은 stderr + 종료 코드 2).
- 어느 기능에도 매핑되지 않는 소스 파일은 "새 기능 후보" 로, 인벤토리에만 있고 문서 파일이 없는 기능은 이름만 경고하고 막지 않는다.
- 우회: `FEATURE_DOC_GUARD=0` 환경변수. 커밋 명령의 `[skip-doc]` 은 Claude Code 훅에만 통한다
  (pre-commit 은 메시지를 읽을 수 없어 그대로 막는다).
