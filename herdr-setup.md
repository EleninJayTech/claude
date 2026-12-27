# herdr 설치 — Claude Code가 읽고 진행하는 문서

> 기준일 **2026-12-09** · herdr TUI **v0.9.5**(안정판) · Windows 11 + Windows Terminal + PowerShell 7 · PC 1대에서 설치·연동·복구·제거를 실측했다(Claude Code 2.1.337). 2026-12-28 되돌리기 정정(삭제 범위를 좁힌 뒤 재실측하지 않았다). H8(한국어 화면 구성)은 2026-12-11 공식 설정 문서(0.9.5)와 대조만 했다(실기 미확인).
> **단디 통합 설치(00 문서·`/dropin-apply`)에 들어가지 않는 독립 문서다. 권장 구성이 아니라 선택지다** — 단디는 세션 유지에 agent view를 먼저 권하고(01 §D), 멀티플렉서의 기본은 psmux(`terminal-setup.md`)다. herdr는 여러 Claude 세션 중 누가 응답을 기다리는지 한눈에 봐야 할 때 psmux 자리에 대신 쓴다. 소개는 사람용 페이지 `pages/terminal.html#alt-herdr`(한국어 `pages/terminal.ko.html#alt-herdr`), 사용법 해설은 [herdr Windows 가이드](https://claude.ai/artifact/BDYyPv4ktpaqZwbwHEhs1g)(사람용 보조 문서 — 열리지 않으면 이 문서와 공식 문서를 따른다). 한국어 입력기 사용자를 위한 화면·키 추천 구성과 알려진 문제는 사람용 안내서 [herdr 한국어 환경 안내](https://github.com/EleninJayTech/claude/blob/main/herdr-korean.md)(raw `https://raw.githubusercontent.com/EleninJayTech/claude/main/herdr-korean.md`)가 설명하고, 적용은 H8이 한다.
> 호출: `https://raw.githubusercontent.com/EleninJayTech/claude/main/herdr-setup.md` 를 읽고 "이 PC에 herdr를 설치해 줘"라고 요청한다. 본문은 **프로젝트 밖 임시 폴더에 바이트 그대로** 받는다(`curl`/`Invoke-WebRequest` — WebFetch는 요약 도구라 쓰지 않는다).
> 대상은 herdr TUI(`herdr` 명령)다. Herdr Desktop App(`herdr-core`·`hc` 명령)은 별개 프로그램이고 이 문서가 다루지 않는다.

## 0. 규칙 (먼저 읽는다)

1. **순서**: 진단(읽기 전용) → 판정표 보고 → 항목별 승인 → 적용 → 검증 → 보고. 판정표 보고 전에 아무것도 바꾸지 않는다.
2. **읽기 전용 점검 명령만 승인 없이 실행한다.** 설치·설정 변경·파일 수정은 항목마다 사용자에게 한 번 묻고 승인된 것만 한다. 일괄 승인("다 해줘")이 와도 아래 **승인 게이트**(§2)는 항목마다 따로 묻는다.
3. **파일 전체를 덮어쓰지 않는다.** `~/.claude/settings.json`과 `%APPDATA%\herdr\config.toml`은 **고치기 전에 백업**(접미사 `.bak-herdr` — H8만 `.bak-herdr-ko`)하고, 필요한 키만 합친다.
4. 설치·설정 명령은 **원문 그대로** 쓴다. 문서에 없는 명령으로 바꾸지 않는다. 막히면 §6으로 가고, 거기에도 없으면 멈추고 사용자에게 알린다.
5. 각 단계의 **완료 조건**을 실행해 출력을 증거로 보고한다. 기대 출력이 아니면 다음 단계로 가지 않는다.
6. **시크릿은 읽지 않는다**(`.env`·키·인증서). 이 문서의 어떤 단계도 필요로 하지 않는다.
7. 문서가 **미확인**이라고 표시한 항목은 확인된 것처럼 보고하지 않는다. 마지막 보고에 미확인 목록(§8)을 그대로 싣는다.
8. 한 단계가 실패하면 그 뒤 의존 단계를 건너뛰고 사유를 보고한다. 기본 구성(Windows Terminal + PowerShell 7)은 어떤 경우에도 바꾸지 않는다.
9. **스마트 앱 컨트롤·보안 프로그램을 끄거나 우회하지 않는다.** 서명 없는 실행 파일이 막히면 멈추고 알린다(스마트 앱 컨트롤은 한 번 끄면 Windows를 다시 설치해야 켤 수 있다).

## 1. 진단 (읽기 전용 — 승인 불필요)

PowerShell 7 창에서 실행한다. **`pwsh`가 아니면(5.1) 7부터 안내하고 멈춘다.**

```powershell
$PSVersionTable.PSVersion
claude --version
Get-Command herdr,psmux -ErrorAction SilentlyContinue | Select-Object Name,Source
(Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\CI\Policy' -ErrorAction SilentlyContinue).VerifiedAndReputablePolicyState
Test-Path $HOME\.herdr, $env:LOCALAPPDATA\Programs\Herdr, $env:APPDATA\herdr, $env:APPDATA\herdr\config.toml
[Environment]::OSVersion.Version
```

**단디 적용 여부**(프로젝트 폴더에서):

```powershell
Select-String -Path .\CLAUDE.md, $HOME\.claude\CLAUDE.md -Pattern '^<!-- dropin-applied' -ErrorAction SilentlyContinue
```

줄이 하나라도 나오면 **단디 적용 PC**다. §5의 경계 규칙을 따른다.

### 판정표 — 진단 결과를 이렇게 대입해 보고한다

| 항목 | 판정 |
| --- | --- |
| PC 유형 | **개인 / 회사** — 사용자에게 묻는다(회사 PC면 §2 첫 줄의 사내 정책 확인이 먼저) |
| 단디 | 적용됨 / 없음 |
| herdr | 없음 / 설치됨(`herdr --version`) |
| psmux | 없음 / 있음 — 있으면 §5 「psmux」 행을 사용자에게 먼저 알린다 |
| 스마트 앱 컨트롤 | 값 `1`(켜짐)이면 **설치하지 않고 멈춘다**(서명 없는 `herdr.exe`가 막힌다). `0`(꺼짐)·`2`(평가 모드)·값 없음이면 진행 |
| 기존 `config.toml` | 있음 / 없음 |
| 한국어 입력기 | 사용 / 안 씀 — 사용자에게 묻는다. 「사용」이면 H8을 제시한다 |

판정표를 보고하고, 진행할 단계를 **사용자가 고르게** 한다(H1~H8 중 기본은 H1~H4·H7, H5·H6·H8은 선택. 판정표에 「한국어 입력기 사용」이 보이면 H8을 안내서 링크와 함께 제시한다).

## 2. 승인 게이트 — 항목마다 따로 묻는다

| 게이트 | 이유 |
| --- | --- |
| **회사 PC: 사내 정책 확인** | 설치 전에 사용자에게 소프트웨어 설치 정책을 확인했는지 묻는다. 확인하지 않았으면 진행하지 않는다 |
| **서명 없는 실행 파일 설치**(H2) | `herdr.exe`는 서명이 없다 — Windows가 게시자를 확인해 주지 않는다. 릴리스 해시 대조·Defender 검사 결과를 보여 주고 묻는다 |
| 설치 스크립트 실행(H2) | 받은 스크립트를 실행한다. 실행 전에 파일로 받아 읽는다. 보안 솔루션이 막으면 **우회하지 말고** 멈춘다 |
| 사용자 PATH 변경(H2) | 설치 스크립트가 사용자 PATH 맨 앞에 릴리스 폴더를 넣는다(환경 변수 영구 변경) |
| Claude Code 연동(H5) | `~/.claude/settings.json`의 `hooks`에 항목을 더한다 |
| `herdr server stop` | **모든 pane의 프로세스가 종료된다.** 실행 중인 Claude 세션이 있으면 사용자 확인 없이 실행하지 않는다 |

## 3. 단계

각 단계는 **조건 → 명령 → 완료 조건 → 되돌리기** 순이다. 되돌리기는 §7에 모아 두었고 각 단계에는 요점만 적었다. 이미 열린 셸은 설치 뒤 PATH가 옛 값이라 `herdr`가 안 잡힌다 — Claude의 셸에서는 명령 앞에 아래 한 줄을 붙인다.

```powershell
$env:Path = [Environment]::GetEnvironmentVariable('Path','User') + ';' + [Environment]::GetEnvironmentVariable('Path','Machine')
```

### H1. 단디 상태 확인과 settings 백업 (단디 적용 PC)

- 조건: 판정표의 단디가 「적용됨」.
- 명령:

```powershell
(Get-FileHash $HOME\.claude\settings.json).Hash
if (-not (Test-Path $HOME\.claude\settings.json.bak-herdr)) { Copy-Item $HOME\.claude\settings.json $HOME\.claude\settings.json.bak-herdr }
```

- 완료 조건: 해시 출력 · 백업 파일 존재. 해시는 H7 대조에 쓴다.
- 되돌리기: 백업 파일만 남는다(§7 마지막에서 지운다).

### H2. 설치 (게이트 셋)

- 조건: 판정표에서 스마트 앱 컨트롤이 켜져 있지 않다 · §2 게이트 승인.
- 명령 ① **사전 검증**(읽기·임시 폴더 — 실행하지 않는다):

```powershell
$t = "$env:TEMP\herdr-install"; New-Item -ItemType Directory -Force "$t\x" | Out-Null
$m = curl.exe -fsSL https://herdr.dev/latest.json | ConvertFrom-Json
$m.version; $m.assets.'windows-x86_64'; $m.sha256.'windows-x86_64'
curl.exe -fsSLo "$t\herdr.zip" $m.assets.'windows-x86_64'
(Get-FileHash "$t\herdr.zip" -Algorithm SHA256).Hash.ToLower() -eq $m.sha256.'windows-x86_64'
Expand-Archive "$t\herdr.zip" "$t\x" -Force
Get-ChildItem "$t\x" -Recurse -Include *.exe,*.dll | ForEach-Object { '{0} {1}' -f $_.Name, (Get-AuthenticodeSignature $_.FullName).Status }
Start-MpScan -ScanType CustomScan -ScanPath "$t\x"
Invoke-WebRequest https://herdr.dev/install.ps1 -OutFile "$t\install.ps1"
```

  - 기대(2026-12-09 실측): 해시 대조 `True` · `herdr.exe NotSigned` · `conpty.dll`·`OpenConsole.exe` 둘 `Valid`(Microsoft) · Defender 탐지 없음.
  - `install.ps1`을 Read로 읽어 사용자에게 요약한다: 매니페스트에서 zip·SHA-256을 받아 대조 → `%USERPROFILE%\.herdr\packages\standalone\releases\<버전>-x86_64-pc-windows-msvc\`에 풀기 → 정션 두 개(`…\standalone\current`, `%LOCALAPPDATA%\Programs\Herdr\bin`) → 사용자 PATH 맨 앞에 릴리스 폴더. 관리자 권한·서비스·예약 작업 없음. **안정 채널에 Windows 빌드가 없으면 프리뷰로 넘어가는 분기가 있다** — `$m.assets.'windows-x86_64'`가 비어 있으면 멈추고 알린다.
  - 해시 불일치·Defender 탐지·스크립트가 위 요약과 다르면 **설치하지 않고 멈춘다.**
- 명령 ② **설치**(게이트 승인 뒤):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "$env:TEMP\herdr-install\install.ps1"
```

  - 공식 한 줄 `powershell -ExecutionPolicy Bypass -c "irm https://herdr.dev/install.ps1 | iex"`와 같은 스크립트다. 파일로 실행하는 쪽은 실행 전에 읽을 수 있다.
- 완료 조건(PATH를 다시 읽은 셸에서): 출력 끝 `Herdr <버전> installed successfully.` · `herdr --version`이 ①의 `$m.version`과 같다(작성 때 0.9.5) · `herdr channel show` → `stable` · `(Get-FileHash (Get-Command herdr).Source).Hash`가 ①에서 푼 `herdr.exe`의 해시와 같다 · `Get-ScheduledTask | Where-Object TaskName -match herdr`·`Get-Service *herdr*` 없음.
- 되돌리기: §7 「본체」.

### H3. 동작 테스트 — 건너뛰지 않는다

- 조건: H2 완료. 시험 폴더는 프로젝트가 아닌 빈 폴더를 쓴다.
- 명령: 사용자가 Windows Terminal의 **새** PowerShell 7 탭에서 시험 폴더로 가 `herdr`를 실행한다(처음엔 안내창 — Enter). Claude는 자기 셸에서:

```powershell
herdr status
herdr workspace list
herdr pane list --workspace w1
```

- 완료 조건: `server: status: running` · `workspace list`가 JSON으로 워크스페이스 하나 이상(herdr CLI는 pane 밖에서도 서버에 붙는다 — 실측). 이어서 사용자가 칸에서 `claude`를 띄우고 질문 하나를 보내면 사이드바 `agents`에 나타나고 상태가 바뀐다(처음 여는 폴더는 Claude Code의 폴더 신뢰 확인 창 때문에 `blocked` — 사람이 승인한다).
- 실행이 거부되면(보안 정책) H4 이후를 건너뛰고 §7로 지운 뒤 보고한다.
- 되돌리기: 시험 세션은 사용자가 `Ctrl+b` → `q`로 떼어 둔다. 끝낼 때만 `herdr server stop`(§2 게이트).

### H4. 설정 (`%APPDATA%\herdr\config.toml`)

- 조건: 사용자가 고른 경우. 없어도 herdr는 동작한다.
- 명령: 파일이 있으면 `if (-not (Test-Path "$env:APPDATA\herdr\config.toml.bak-herdr")) { Copy-Item "$env:APPDATA\herdr\config.toml" "$env:APPDATA\herdr\config.toml.bak-herdr" }`로 백업한 뒤 키만 합치고, 없으면 기본값 전체로 만든 뒤 아래 줄만 고친다.

```powershell
New-Item -ItemType Directory -Force "$env:APPDATA\herdr" | Out-Null
if (-not (Test-Path "$env:APPDATA\herdr\config.toml")) { herdr --default-config | Out-File -Encoding utf8 "$env:APPDATA\herdr\config.toml" }
```

  넣을 값(**이 블록이 정본이다** — 키는 0.9.5 기본 설정 파일에 같은 절·같은 이름으로 있음을 확인했다):

```toml
[keys]
next_agent = "prefix+i"
previous_agent = "prefix+u"

[ui]
host_cursor = "native"
status_indicators = "symbols"

[ui.toast]
delivery = "system"

[experimental]
switch_ascii_input_source_in_prefix = true
```

  - 각 줄의 뜻: 에이전트 순회 키(기본은 키 없음) · 한글 조합창 위치(커서가 튀면 `"drawn"`) · 상태를 모양으로도 구분 · OS 알림 · prefix 동안 영문 입력(Windows는 한국어 IME만, 실험 기능). `pane_history`는 켜지 않는다(화면 출력의 비밀값이 평문 저장될 수 있다).
  - 기본 설정 파일은 `# key = value` 주석으로 기본값을 보여 준다. 같은 절의 주석 줄 아래에 값을 넣고, 같은 키가 두 번 생기지 않게 한다.
- 완료 조건: `herdr server reload-config` 출력 오류 없음. 한글 입력이 실제로 편한지는 **미확인**(§8) — 사용자에게 Claude 입력창에서 한글을 쳐 보게 하고 결과를 그대로 보고한다.
- 되돌리기: 백업 복원 또는 파일 삭제. 키가 꼬이면 `herdr config reset-keys`(백업 후 기본값).

### H5. (선택 · 게이트) Claude Code 연동 — 재시작 뒤 대화 복구

- 조건: 사용자가 「서버를 재시작해도 대화를 이어 가기」를 원한다. H1 백업이 있다(단디 없는 PC도 백업은 만든다).
- 명령:

```powershell
herdr integration install claude
herdr integration status
```

- 완료 조건: `claude: current (v<번호>)` · H7 대조에서 `hooks.SessionStart`에 항목 하나(`herdr-agent-state.ps1` 실행, matcher `^(startup|resume|clear|compact|fork)$`)만 늘고 다른 키는 그대로다. **herdr는 자체 백업을 만들지 않는다**(실측) — H1 백업이 유일한 백업이다.
- 알릴 것: 복구는 **연동 설치 뒤 시작한 Claude 세션만** 된다(그 전에 띄운 칸은 빈 셸로 복원 — 실측). 계정별로 `CLAUDE_CONFIG_DIR`을 나눠 쓰면 폴더마다 따로 설치해야 하고, 다른 계정으로 복구될 수 있다(미확인 §8). herdr를 업데이트한 뒤에는 `herdr integration status`로 훅 버전을 확인한다.
- 되돌리기: `herdr integration uninstall claude` — 실측에서 훅 파일이 지워지고 `settings.json`이 설치 전과 바이트까지 같았다. 항목이 남아 있으면 `hooks.SessionStart`에서 `herdr-agent-state.ps1`을 부르는 항목만 지운다(H1 백업으로 파일 전체를 덮지 않는다 — 설치 뒤의 권한·훅이 사라진다).

### H6. (선택) herdr 스킬 — Claude가 herdr를 조작하게

- 조건: 사용자가 Claude에게 옆 칸 띄우기·다른 에이전트 기다리기를 시키고 싶다.
- 명령: `herdr --skill`의 출력(`---` frontmatter로 시작하는 `name: herdr` SKILL.md)을 `~/.claude/skills/herdr/SKILL.md`로 UTF-8 저장한다. 그 파일이 이미 있으면 차이를 보이고 덮을지 묻는다(덮으면 `SKILL.md.bak-herdr`로 남긴다).

```powershell
New-Item -ItemType Directory -Force "$HOME\.claude\skills\herdr" | Out-Null
herdr --skill | Out-File -Encoding utf8 "$HOME\.claude\skills\herdr\SKILL.md"
```

- 완료 조건: 파일 첫 줄 `---`, `name: herdr` 줄 존재. 스킬은 `HERDR_ENV=1`(herdr pane 안)일 때만 herdr 명령을 쓰게 한다. 저장한 스킬을 Claude가 실제로 부르는지는 **미확인**(§8).
- 되돌리기: 이 단계가 만든 폴더면 삭제, 원래 있던 스킬이면 `SKILL.md.bak-herdr`로 되돌린다.

### H7. 단디 구성이 그대로인지 확인 (단디 PC)

```powershell
$a = Get-Content $HOME\.claude\settings.json.bak-herdr -Raw | ConvertFrom-Json
$b = Get-Content $HOME\.claude\settings.json -Raw | ConvertFrom-Json
foreach ($k in 'permissions','attribution','autoMemoryEnabled') { "$k same: " + (($a.$k | ConvertTo-Json -Depth 20 -Compress) -eq ($b.$k | ConvertTo-Json -Depth 20 -Compress)) }
foreach ($ev in @($a.hooks.PSObject.Properties.Name) + @($b.hooks.PSObject.Properties.Name) | Select-Object -Unique) { if (($a.hooks.$ev | ConvertTo-Json -Depth 20 -Compress) -ne ($b.hooks.$ev | ConvertTo-Json -Depth 20 -Compress)) { "hooks.$ev changed" } }
```

- 완료 조건: 세 키 모두 `True`. H5를 하지 않았으면 `hooks` 변화 0, 했으면 `hooks.SessionStart changed` 한 줄뿐.

### H8. (선택) 한국어 화면 구성 — 테마·사이드바·칸 경계·바로 이동 키

- 조건: 사용자가 고른 경우 · H4 완료(`config.toml` 있음). 고르기 전에 사람용 안내서 링크(헤더)를 보인다 — 무엇이 왜 바뀌는지는 그 안내서가 설명한다. H4에 이미 있는 `switch_ascii_input_source_in_prefix`·`host_cursor`·`status_indicators`는 여기서 다시 넣지 않는다.
- 명령 ① 키 대조(읽기 전용):

```powershell
herdr --version
$d = herdr --default-config
foreach ($k in 'sidebar_width','pane_borders','focus_pane_left','focus_pane_down','focus_pane_up','focus_pane_right','sidebar_bg','active_row_bg','selection_bg') { "$k " + [bool]($d | Select-String -SimpleMatch $k) }
```

  - `herdr 0.9.5`가 아니거나 `False`가 나온 키는 **넣지 않고** 사용자에게 보고한다(2026-12-11 공식 레퍼런스 0.9.5에는 모두 있다 — 사용자가 그래도 원하면 그 키만 넣는다). 키를 추측해 만들지 않는다.
- 명령 ② 백업(게이트 아님 — H4와 같은 파일):

```powershell
if (-not (Test-Path "$env:APPDATA\herdr\config.toml.bak-herdr-ko")) { Copy-Item "$env:APPDATA\herdr\config.toml" "$env:APPDATA\herdr\config.toml.bak-herdr-ko" }
```

  넣을 값(**이 블록이 정본이다**):

```toml
[theme]
name = "tokyo-night"

[theme.custom]
sidebar_bg = "#16161e"
active_row_bg = "#24283b"
selection_bg = "#364a82"

[ui]
sidebar_width = 28
pane_borders = "always"

[keys]
focus_pane_left = ["prefix+h", "ctrl+alt+h"]
focus_pane_down = ["prefix+j", "ctrl+alt+j"]
focus_pane_up = ["prefix+k", "ctrl+alt+k"]
focus_pane_right = ["prefix+l", "ctrl+alt+l"]
```

  - 병합 규칙은 H4와 같다(같은 절의 주석 줄 아래 · 같은 절·키 두 번 금지 · `[keys]`·`[ui]`는 H4가 넣은 절에 합친다). **사용자가 이미 다른 값을 넣어 둔 키는 바꾸지 않고 차이만 보고한다.**
  - 각 줄의 뜻: 테마(취향 — 사용자가 바꿔도 된다) · 색 세 줄(사이드바 바탕·활성 행·Navigate 커서 행 — 취향) · 사이드바 폭 26→28(한글 2칸 폭) · 칸 경계 `always`(기본 `auto`는 나눈 칸에서만 — 원격 데스크톱) · 이동 키(원래 `prefix` 키 유지 + `ctrl+alt` 직접 키).
- 완료 조건: `herdr server reload-config` 출력 오류 없음. 이어서 사용자에게 안내서 「적용한 뒤 확인할 것」 네 항목(한글 상태 prefix 이동 · `Ctrl+Alt+h/j/k/l` · 한글 이름 사이드바 · 원격 데스크톱 경계)을 해 보게 하고 결과를 그대로 보고한다 — **실기 미확인**(§8).
- 되돌리기: `Copy-Item "$env:APPDATA\herdr\config.toml.bak-herdr-ko" "$env:APPDATA\herdr\config.toml" -Force` 뒤 `herdr server reload-config`. `Ctrl+Alt` 키만 문제면 각 배열에서 `"ctrl+alt+…"`만 지운다.

## 4. 설치 뒤

쓰는 법은 사람용 페이지와 보조 문서가 맡는다: `https://eleninjaytech.github.io/claude/pages/terminal.ko.html#alt-herdr`(영어 `terminal.html#alt-herdr`) · [herdr Windows 가이드](https://claude.ai/artifact/BDYyPv4ktpaqZwbwHEhs1g)(단축키 치트시트·설정·레시피·제거). 첫 시도는 프로젝트 폴더에서 `herdr` → 칸에서 `claude`.

**herdr pane 안의 Claude가 지킬 규칙**

1. herdr 명령은 `$env:HERDR_ENV`가 `1`일 때만 칸 조작에 쓴다. 아니면 "herdr pane 안이 아니다"라고 보고하고 멈춘다(조회 명령은 밖에서도 동작한다).
2. pane·워크스페이스 ID는 추측하지 말고 명령의 JSON 출력에서 읽는다(`| ConvertFrom-Json` 뒤 `.result…`).
3. `wait` 계열에는 항상 `--timeout`을 붙인다. 기본 타임아웃이 없다.
4. 타임아웃 뒤 재시도 전에 `herdr agent read`로 상태를 확인한다. 프롬프트가 두 번 들어갈 수 있다.
5. 설정 키를 쓰기 전에 `herdr --default-config` 출력과 대조한다.
6. 다른 에이전트의 `blocked`(승인 대기)를 대신 승인하지 않는다. 사람에게 보고한다.
7. `herdr server stop`은 모든 pane의 프로세스를 종료한다. 사용자 확인 없이 실행하지 않는다.
8. 예시는 PowerShell 7 문법으로 쓴다. `jq`·`$(...)` 같은 bash 예시는 그대로 쓰지 않는다.

**상태**: `working`(실행 중) · `blocked`(입력·승인 필요 — 알려진 프롬프트와 화면이 일치할 때만, 처음 보는 창은 `idle`로 보일 수 있다) · `done`(끝났고 아직 안 봄) · `idle`(끝났거나 대기 중이고 봄) · `unknown`. 화면 판독으로 정하며 연동 훅과 무관하다.

**무엇이 유지되나**

| 상황 | 프로세스 | 배치 | Claude 대화 |
| --- | --- | --- | --- |
| `Ctrl+b` → `q` · 창 닫기 | 유지(실측) | 유지 | 유지(실측) |
| `herdr server stop` · 재부팅 | 종료(실측) | 복원(실측) | H5 뒤 시작한 세션만 `claude --resume`으로 복귀(서버 정지는 실측, 재부팅은 미확인) |
| `herdr update` | 유지(서버는 재시작 전까지 구버전 — Windows는 live handoff 미지원) | 유지 | 유지 |

**자주 쓰는 CLI**

```powershell
herdr agent list
$split = herdr pane split w1:p1 --direction right --no-focus | ConvertFrom-Json
$p2 = $split.result.pane.pane_id
herdr agent start reviewer --kind claude --pane $p2 --timeout 60000
herdr agent prompt reviewer "현재 diff를 리뷰해 줘" --wait --timeout 120000
herdr agent read reviewer --source recent-unwrapped --lines 120
herdr pane run $p2 "npm test"
herdr pane wait-output $p2 --regex "passed|failed" --timeout 120000
```

전체 키·설정·CLI는 `herdr --help`, 칸 안 `Ctrl+b` → `?`, 공식 문서(§9)를 본다. prefix를 두 번(`Ctrl+b` `Ctrl+b`) 누르면 그 키가 칸 안 프로그램으로 간다 — Claude Code의 `Ctrl+B`(백그라운드 전환)는 이렇게 입력한다(공식 변경 기록, 실기 미확인).

## 5. 단디와의 경계 — 겹치거나 어긋나는 곳

| 대상 | 겹침 | 이 문서의 처리 |
| --- | --- | --- |
| `~/.claude/settings.json` 단디 관리 키 `permissions`·`hooks`·`attribution`·`autoMemoryEnabled` | H5가 `hooks.SessionStart`에 항목 하나를 더한다 | H5만 `hooks`를 건드린다(선택·게이트). 나머지 키는 건드리지 않는다. H1 백업 → H7 대조, 되돌리기는 `uninstall`(실측 바이트 원복) |
| psmux(`terminal-setup.md`) | 둘 다 prefix `Ctrl+b`인 멀티플렉서다 | **겹쳐 쓰지 않는다**(psmux 안에서 herdr를 띄우거나 그 반대). 둘 중 하나를 고른다 |
| 세션 유지 수단 | 단디 01 §D는 멀티플렉서보다 agent view를 먼저 권한다 | herdr는 그 위에 얹는 선택이다. agent view(`--bg`) 세션은 터미널 칸이 아니라 herdr 사이드바에 나타나지 않는다(2026-11-30 조사 근거, 실기 미확인) |
| session-board(03 §12)·agent-guard(03 §19) | herdr 칸마다 Claude 세션이 하나씩 생긴다 | 실측: 칸 안 Claude에서 둘 다 평소처럼 동작했고 agent-guard는 herdr 칸 세션도 함께 셌다. 같은 폴더에 칸을 늘리면 같은 폴더 동시 세션이 되므로 단디 워크트리 규칙(프로젝트 `CLAUDE.md`)을 따른다 |
| 워크트리 번호 규칙(단디 §F-1) | `herdr worktree create`는 `NNN-` 번호를 붙이지 않는다(기본 위치 `~/.herdr/worktrees`) | 단디 저장소에서는 단디 방식으로 워크트리를 만들고 herdr에서는 그 폴더를 워크스페이스로 연다(`herdr workspace create --cwd <워크트리>`) |
| win-setup(03 §17) | 겹침 없음 — herdr는 Windows Terminal·PATH 설정을 바꾸지 않는다(PATH에 항목 하나 추가만) | 처리 없음 |
| herdr 플러그인 | 사용자 권한으로 임의 명령을 실행한다 · Windows는 미리보기 | 이 문서는 다루지 않는다 |
| 서브 AI CLI(`agy`·`codex`) 통합 | herdr는 다른 에이전트 CLI도 사이드바에 보인다 | 이 문서는 Claude 통합(H5)만 한다. 서브 AI 통합은 `multi-ai-setup.md` M12가 맡는다 |
| 통합 설치(00·`/dropin-apply`) | 이 문서는 기록(`dropin-applied`)을 남기지 않는다 | 독립 문서다 |

## 6. 막혔을 때

| 이럴 때 | 까닭 | 이렇게 한다 |
| --- | --- | --- |
| `herdr` 명령을 못 찾음 | 설치 전에 연 창이라 PATH가 옛 값 | 새 PowerShell 7 탭을 연다. Claude 셸은 §3 머리의 PATH 줄을 붙인다 |
| 실행이 거부됨 | 서명 없는 실행 파일을 막는 정책(스마트 앱 컨트롤·회사 보안 프로그램) | 멈춘다. 끄거나 우회하지 않는다(§0 9). psmux 또는 agent view를 쓴다 |
| `agent start`가 `agent_not_ready`로 끝남 | 처음 여는 폴더에서 Claude Code 폴더 신뢰 확인 창이 떠 `blocked` | `herdr agent read <이름>`으로 화면을 보이고 사람이 승인한다 |
| 설치 스크립트가 프리뷰를 설치함 | 안정 매니페스트에 Windows 빌드가 없을 때의 분기 | 멈추고 알린다. 사용자가 원하면 `herdr channel set stable` |
| 한글 조합창 위치 이상·커서 깜빡임 | 부분 지원 | `ui.host_cursor`를 `"native"` ↔ `"drawn"`으로 바꿔 비교 |
| 한글 상태에서 prefix 뒤 키가 안 먹음 | 한글 입력 상태 | `experimental.switch_ascii_input_source_in_prefix = true` 또는 `한/영` |
| 단축키 무반응 | 바깥 터미널·OS가 먼저 가져간 조합 | Windows Terminal 쪽 키를 풀거나 herdr 키를 바꾼다 |
| 업데이트했는데 그대로 | 실행 중인 서버는 구버전 | `herdr server stop`(§2 게이트) 뒤 `herdr` |
| 상태가 틀림 | 화면 판독 | `herdr agent explain <대상>` · `herdr pane read <pane> --source recent --lines 50` |
| 래퍼로 띄운 Claude가 감지 안 됨 | 프로세스 이름이 다름 | 래퍼 실행 시 `HERDR_AGENT=claude` |
| `claude` 시작이 매번 10초 | SessionStart 훅 timeout(이슈 #3111) | 실측(PC 1대)에선 약 5초. 재발하면 H5를 되돌리고 보고 |
| 새 환경 변수·CLI가 칸에서 안 보임 | 칸은 서버가 시작될 때의 환경을 물려받는다(2차 자료) | 서버 재시작(§2 게이트) |
| 한글 조합 중 다른 칸을 클릭하면 글자가 그 칸에 들어감 | 알려진 문제 #5917(2026-12-11 미해결) | 조합을 끝낸 뒤(스페이스·Enter) 칸을 옮긴다 |
| `Ctrl+Alt+h/j/k/l`이 안 먹음(H8) | Windows Terminal·OS가 그 조합을 먼저 가져감 | Windows Terminal 쪽 키를 풀거나 H8 배열에서 `"ctrl+alt+…"`를 지우고 prefix 키를 쓴다 |
| 한글 이름이 사이드바에서 잘림·밀림 | 한글은 2칸 폭 | `ui.sidebar_width`를 올린다(상한 `ui.sidebar_max_width`, 기본 36) |
| 관리자가 아닌 계정에서 서버가 안 뜸 | 알려진 문제 #6087(미해결) | 멈추고 보고한다. 관리자 실행 같은 우회를 권하지 않는다 |
| Claude 칸에서 이미지 `Ctrl+V`가 안 됨 | 알려진 문제 #5975(미해결) | 이미지를 파일로 저장해 경로를 붙인다 |
| herdr를 닫은 뒤 PowerShell 프롬프트에 마우스 입력이 글자로 찍힘 | 알려진 문제 #6330(미해결) | 그 탭을 닫고 새 탭을 연다 |
| 원인 불명 | — | `HERDR_LOG=herdr=debug`로 실행 뒤 `%APPDATA%\herdr\herdr-server.log`·`herdr-client.log`(위치 실측) |

## 7. 되돌리기

적용 전 상태로 돌린다. **지우기 전에 대상 목록을 사용자에게 보여 주고 승인받는다.** 공식 제거 명령은 없다 — 아래 순서는 2026-12-09 PC 1대에서 실측해 PATH·폴더·`settings.json` 해시까지 설치 전과 같아진 절차다.

```powershell
# 1) 연동(H5를 했다면)
herdr integration uninstall claude
# 2) 서버 종료 (모든 pane 프로세스 종료 — §2 게이트)
herdr server stop
# 3) 정션은 링크만 지운다
[IO.Directory]::Delete("$env:LOCALAPPDATA\Programs\Herdr\bin", $false)
[IO.Directory]::Delete("$HOME\.herdr\packages\standalone\current", $false)
# 4) 폴더 (Programs\Herdr 안에 다른 파일이 없는지 먼저 본다)
$cfg = "$env:APPDATA\herdr"
if (Test-Path "$cfg\config.toml.bak-herdr") { Copy-Item "$cfg\config.toml.bak-herdr" "$HOME\herdr-config.toml.restore" }   # 원래 있던 설정은 폴더 밖으로 옮긴다
Remove-Item "$env:LOCALAPPDATA\Programs\Herdr", "$HOME\.herdr\packages", $cfg -Recurse -Force
if (Test-Path "$HOME\.herdr\worktrees\*") { "워크트리가 남아 있어 ~/.herdr를 지우지 않았다 — 미커밋 작업을 확인하고 사용자가 정리한다" }
elseif (Test-Path "$HOME\.herdr") { Remove-Item "$HOME\.herdr" -Recurse -Force }
# 5) 사용자 PATH에서 herdr 릴리스 폴더 항목만 뺀다 (종류·%변수% 표기를 보존)
$k = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey('Environment', $true)
$raw = $k.GetValue('Path', $null, 'DoNotExpandEnvironmentNames'); $kind = $k.GetValueKind('Path')
$k.SetValue('Path', (($raw.Split(';') | Where-Object { $_ -and $_ -notlike '*\.herdr\packages\standalone\*' }) -join ';'), $kind); $k.Close()
```

- **확인**: 새 셸에서 `Get-Command herdr` 없음 · `Test-Path $HOME\.herdr, $env:LOCALAPPDATA\Programs\Herdr, $env:APPDATA\herdr` 모두 False(워크트리가 남았으면 `~/.herdr`만 True) · `Get-Process herdr` 없음 · `settings.json`에 `herdr-agent-state.ps1` 항목이 없음(설치 뒤 다른 설정을 바꾸지 않았다면 해시도 H1 값과 같다) · `Test-Path $HOME\.claude\hooks\herdr-agent-state.ps1` False. 이미 열린 터미널은 옛 PATH를 들고 있을 수 있다(폴더가 없어 실행은 안 된다 — 새로 열면 정리된다).
- `%APPDATA%\herdr`에는 세션 기록(`session.json`·`session-snapshots\`)과 로그가 있다. 남길 것이 있으면 4) 전에 옮긴다.
- **설정**(H4): 이 문서로 처음 만든 `config.toml`은 4)에서 함께 지워진다. 원래 있던 파일이면 4)가 옮겨 둔 `~/herdr-config.toml.restore`를 `%APPDATA%\herdr\config.toml`로 되돌린다.
- **스킬**(H6): H6이 만든 폴더면 `Remove-Item $HOME\.claude\skills\herdr -Recurse`, 원래 있던 스킬이면 `SKILL.md.bak-herdr`로 되돌린다.
- **백업**: 확인이 끝나면 `settings.json.bak-herdr`·`~/herdr-config.toml.restore`를 사용자 승인 뒤 지운다. 임시 폴더 `$env:TEMP\herdr-install`도 지운다.
- **Claude Code·Windows Terminal·psmux**: 이 문서는 지우지 않는다.

## 8. 미확인 목록 — 마지막 보고에 그대로 싣는다

- 한글 IME — 조합창 위치(`host_cursor`)와 prefix 중 영문 전환이 실제로 편한지(PC 1대 실측 때 키보드 입력을 보낼 수 없어 시험하지 못했다)
- Claude Code 입력창에서 `Shift+Enter` 줄바꿈, `Ctrl+b` 두 번으로 `Ctrl+B` 전달(변경 기록상 수정됨, 실기 미확인)
- 재부팅 뒤 대화 복구(서버 정지 뒤 복구만 실측)
- `CLAUDE_CONFIG_DIR`로 나눈 계정의 대화가 올바른 계정으로 복구되는지(토론 #3228)
- SessionStart 훅 10초 지연(이슈 #3111)이 다른 PC에서 재발하는지
- agent view 백그라운드 세션이 herdr 사이드바에 보이지 않는지(2026-11-30 조사 근거)
- H6 스킬을 Claude가 실제로 부르는지
- 수동 zip 설치(GitHub 릴리스 폴더째)·`install.cmd` 경로 — 실측은 공식 `install.ps1` 파일 실행뿐
- 에이전트 목록 priority 정렬의 TOML 키 이름
- herdr 플러그인의 Windows 동작
- 0.9.5 이후 릴리스의 변경 사항(2026-12-05 프리뷰 빌드는 있음, 안정판은 2026-10-14 이후 없음)
- H8 한국어 화면 구성 전체 — 2026-12-11 공식 설정 레퍼런스(0.9.5)와 대조만 했다. 색·`Ctrl+Alt` 전달·한글 사이드바 폭·원격 데스크톱 경계는 실기 미확인
- §6의 알려진 문제(#5917·#6087·#5975·#6330) 상태 — 2026-12-11 기준. 보고 전에 `gh issue view <번호> --repo herdrdev/herdr`로 다시 본다

## 9. 근거

- herdr 공식 문서(0.9.3판): [Install](https://herdr.dev/tui/docs/0.9.3/install/) · [Windows support](https://herdr.dev/tui/docs/0.9.3/windows-beta/) · [Agents](https://herdr.dev/tui/docs/0.9.3/agents/) · [Session state](https://herdr.dev/tui/docs/0.9.3/session-state/) · [Configuration](https://herdr.dev/tui/docs/0.9.3/configuration/) · [Config reference](https://herdr.dev/tui/docs/0.9.3/config-reference/) · [CLI reference](https://herdr.dev/tui/docs/0.9.3/cli-reference/) · [Integrations](https://herdr.dev/tui/docs/0.9.3/integrations/) · [Troubleshooting](https://herdr.dev/tui/docs/0.9.3/troubleshooting/)
- herdr 공식 문서(0.9.5, H8 대조 2026-12-11): [Configuration](https://herdr.dev/tui/docs/configuration/) · [Config reference](https://herdr.dev/tui/docs/config-reference/) · 이슈 [#5917](https://github.com/herdrdev/herdr/issues/5917) · [#6087](https://github.com/herdrdev/herdr/issues/6087) · [#5975](https://github.com/herdrdev/herdr/issues/5975) · [#6330](https://github.com/herdrdev/herdr/issues/6330) · 사람용 안내서 `herdr-korean.md`
- herdr 저장소: [GitHub](https://github.com/herdrdev/herdr) · [CHANGELOG](https://github.com/herdrdev/herdr/blob/master/CHANGELOG.md) · [이슈 #5253](https://github.com/herdrdev/herdr/issues/5253) · [이슈 #3111](https://github.com/herdrdev/herdr/issues/3111) · [토론 #3228](https://github.com/herdrdev/herdr/discussions/3228) · [토론 #862](https://github.com/herdrdev/herdr/discussions/862) · 매니페스트 `https://herdr.dev/latest.json` · 설치 스크립트 `https://herdr.dev/install.ps1`
- Claude Code 공식 문서: [Interactive mode](https://code.claude.com/docs/en/interactive-mode) · [Hooks](https://code.claude.com/docs/en/hooks) · [Agent view](https://code.claude.com/docs/en/agent-view)
- 이 PC 1대 실측: 2026-12-09, herdr 0.9.5, Claude Code 2.1.337, Windows 11 · Windows Terminal · PowerShell 7.6 — 사전 검증·설치·상태 표시·창 닫기 유지·메모리(서버+화면 약 43MB)·session-board/agent-guard·연동·서버 재시작 복구·연동 제거(바이트 원복)·본체 제거
