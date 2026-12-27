# Windows 터미널 구성 설치 — Claude Code가 읽고 진행하는 문서

> 기준일 **2026-11-25**(2026-12-28 되돌리기·단디 진단 정정) · 원본 「Claude Code Windows 터미널 따라하기」(통합본, 기준일 2026-11-24)의 설치·설정 단계를 Claude Code가 실행할 수 있게 옮겼다.
> **단디 통합 설치(00 문서·`/dropin-apply`)에 들어가지 않는 독립 문서다.** 사용자가 이 문서를 가리키며 요청할 때만 진행한다. 소개와 사용법은 사람용 페이지 `pages/terminal.html`(한국어 `pages/terminal.ko.html`)이 맡는다.
> 호출: `https://raw.githubusercontent.com/EleninJayTech/claude/main/terminal-setup.md` 를 읽고 "이 PC에 터미널 구성을 진행해 줘"라고 요청한다. 본문은 **프로젝트 밖 임시 폴더에 바이트 그대로** 받는다(`curl`/`Invoke-WebRequest` — WebFetch는 요약 도구라 쓰지 않는다).

## 0. 규칙 (먼저 읽는다)

1. **순서**: 진단(읽기 전용) → 판정표 보고 → 항목별 승인 → 적용 → 검증 → 보고. 판정표 보고 전에 아무것도 바꾸지 않는다.
2. **읽기 전용 점검 명령만 승인 없이 실행한다.** 설치·설정 변경·파일 수정은 항목마다 사용자에게 한 번 묻고 승인된 것만 한다. 일괄 승인("다 해줘")이 와도 아래 **승인 게이트**(§2)는 항목마다 따로 묻는다.
3. **파일 전체를 덮어쓰지 않는다.** `settings.json`(Claude Code·Windows Terminal 둘 다)과 `$PROFILE`·`~/.tmux.conf`는 **고치기 전에 백업**하고, 기존 내용이 있으면 **필요한 키·블록만 합친다.** JSON은 엄격해서 주석과 끝 쉼표가 있으면 오류가 난다. `.bak-ccguide` 백업이 이미 있으면 **덮어쓰지 않는다**(처음 상태를 지킨다). 있으면 그대로 두고 보고에 적는다. `$PROFILE`·`~/.tmux.conf`를 이 문서가 새로 만들었으면 표식 파일 `.new-ccguide`를 옆에 남기고, 표식이 있는 파일은 백업하지 않는다(원래 없던 파일이다).
4. 설치·설정 명령과 설정 조각은 **원문 그대로** 쓴다. 문서에 없는 명령으로 바꾸지 않는다. 막히면 §6으로 가고, 거기에도 없으면 멈추고 사용자에게 알린다.
5. 각 단계의 **완료 조건**을 실행해 출력을 증거로 보고한다. 기대 출력이 아니면 다음 단계로 가지 않는다.
6. **시크릿은 읽지 않는다**(`.env`·키·인증서). 이 문서의 어떤 단계도 필요로 하지 않는다.
7. 문서가 **미확인**이라고 표시한 항목은 확인된 것처럼 보고하지 않는다. 마지막 보고에 미확인 목록(§8)을 그대로 싣는다.
8. 한 단계가 실패하면 그 뒤 의존 단계를 건너뛰고 사유를 보고한다. 기본 구성(Windows Terminal + PowerShell 7)은 어떤 경우에도 바꾸지 않는다.

## 1. 진단 (읽기 전용 — 승인 불필요)

PowerShell 7 창에서 실행한다. **`pwsh`가 아니면(5.1) 7부터 안내하고 멈춘다.**

```powershell
$PSVersionTable.PSVersion
winget --version
git --version
claude --version
Get-Command psmux,yazi,zoxide,eza,lazygit -ErrorAction SilentlyContinue | Select-Object Name,Source
Test-Path $PROFILE
Test-Path $HOME\.tmux.conf
[Environment]::OSVersion.Version
```

**회사 PC 사전 점검**(개인 PC면 건너뛴다. 모두 읽기 전용):

```powershell
# 1) 관리자 여부
([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

# 2) 스크립트 실행 정책: MachinePolicy 또는 UserPolicy에 값이 있으면 회사가 강제한 것
Get-ExecutionPolicy -List

# 3) 쓸 수 있는 패키지 매니저
Get-Command winget,scoop,choco -ErrorAction SilentlyContinue | Select-Object Name,Source

# 4) GitHub 접근
try { (Invoke-WebRequest https://github.com -Method Head -UseBasicParsing).StatusCode } catch { "GitHub 차단: $($_.Exception.Message)" }

# 5) 프록시
netsh winhttp show proxy
$env:HTTPS_PROXY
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
| 도구별 상태 | psmux·yazi·zoxide·eza·lazygit — 설치됨(버전) / 없음 |
| 설치 경로 | 아래 A·B·C 중 하나 |
| 기존 파일 | `$PROFILE`·`~/.tmux.conf`·`~/.claude/settings.json`·Windows Terminal `settings.json` — 있음 / 없음 |

**설치 경로**(§3 S4에서 쓴다):

| 점검 결과 | 경로 | 뜻 |
| --- | --- | --- |
| 개인 PC이고 winget이 있음 | **winget** | S4의 winget 블록 |
| Scoop 사용이 허용되고, 실행 정책이 MachinePolicy/UserPolicy에서 Restricted·AllSigned로 강제되지 않음 | **A. Scoop** | 사용자 범위 설치. 프로필과 별칭 모두 사용 |
| 실행 정책이 강제됐거나 Scoop 불허, GitHub에서 zip은 받을 수 있음 | **B. zip** | 압축만 풀어 사용자 PATH에 등록. 프로필이 막히면 별칭은 .cmd 파일로 |
| 서명 없는 exe가 실행 차단되거나 GitHub가 막힘 | **C. 최소 구성** | 도구 설치를 건너뛰고 Claude Code 자체 기능만 사용 |

서명 없는 exe가 막히는지는 미리 알기 어렵다. A나 B로 설치한 뒤 S5 테스트에서 실행이 거부되면 C로 내려간다.

판정표를 보고하고, 진행할 단계를 **사용자가 고르게** 한다(S1~S17 중 기본은 S1~S9, 나머지는 선택).

## 2. 승인 게이트 — 항목마다 따로 묻는다

| 게이트 | 이유 |
| --- | --- |
| **회사 PC: 사내 정책 확인** | 설치 전에 사용자에게 소프트웨어 설치·원격 접속 정책을 확인했는지 묻는다. 확인하지 않았으면 진행하지 않는다 |
| `irm … \| iex` 설치(S2 Claude Code, 경로 A의 Scoop) | 받은 스크립트를 바로 실행한다. 서명 확인(S2)을 함께 한다. 보안 솔루션이 막으면 **우회하지 말고** 서명자 확인 절차를 근거로 보안팀에 예외를 요청하도록 안내한다 |
| `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` | 실행 정책 변경. 회사가 강제한 값(MachinePolicy/UserPolicy)은 바꿀 수 없고 바꾸려 하지 않는다 |
| `-ExecutionPolicy Bypass` | S17 f의 바탕화면 바로 가기만 쓰며 선택이다. 그 밖에 필요해 보이면 멈추고 사용자에게 알린다 |
| OpenSSH Server 설치와 `administrators_authorized_keys`(S13) | 원격에서 PC로 들어오는 경로를 연다. 관리자 PowerShell이 필요하다 |
| 보안 SW 예외 추가 | 사용자가 보안 SW에서 직접 한다. Claude는 대신 설정하지 않는다 |
| Remote Control(S13) | **대화가 Anthropic 서버를 거친다.** 회사 PC는 조직 정책이 허용하는지 먼저 확인한다 |
| 사용자 PATH 변경(경로 B) | 환경 변수 영구 변경 |

## 3. 단계

각 단계는 **조건 → 명령 → 완료 조건 → 되돌리기** 순이다. 되돌리기는 §7에 모아 두었고 각 단계에는 요점만 적었다.

### S1. 단디 상태 확인과 settings 백업 (단디 적용 PC)

```powershell
if (-not (Test-Path $HOME\.claude\settings.json.bak-ccguide)) { Copy-Item $HOME\.claude\settings.json $HOME\.claude\settings.json.bak-ccguide }

# 이번 실행 시작 시점 사본 (S14가 비교한다)
$snap = "$HOME\.claude\settings.json.run-ccguide-$(Get-Date -Format yyyyMMdd-HHmmss)"
Copy-Item $HOME\.claude\settings.json $snap
```

- 완료 조건: `Test-Path $HOME\.claude\settings.json.bak-ccguide` 가 `True`이고, `Get-ChildItem $HOME\.claude\settings.json.run-ccguide-*`에 방금 만든 사본이 보인다.
- 이번 실행 사본은 문서를 실행할 때마다 **키를 합치기 전에 한 번만** 만든다. 합친 뒤에 만들면 S14가 바뀐 것을 찾지 못한다.
- 백업이 이미 있었으면 `(Get-Item $HOME\.claude\settings.json.bak-ccguide).LastWriteTime`이 이번 작업 이전인지 사용자에게 알린다.
- 세션 안에서 `/dropin-check`(읽기 전용)로 최신 상태를 본다. 차이가 나오면 이 문서를 진행하기 전에 `/dropin-apply`를 먼저 권한다. 적용했으면 이번 실행 사본을 그 뒤에 다시 만든다(S14는 가장 최근 사본을 읽는다).
- `.bak-ccguide`는 되돌리기(§7)에서 설치 전 값을 찾을 때, 이번 실행 사본은 S14의 대조에 쓴다. 단디 PC가 아니어도 `settings.json`을 고칠 예정이면 둘 다 만든다(파일이 없으면 건너뛴다).

### S2. Claude Code 설치 방식 확인

네이티브 설치본을 쓴다. 관리자 권한이 필요 없고 백그라운드로 자동 업데이트된다. winget 설치본은 자동 업데이트가 꺼져 있고, 세션이 떠 있는 동안에는 업그레이드가 실패할 수 있다. **이미 `claude --version`이 나오면 설치 명령은 건너뛰고 확인만 한다.**

```powershell
irm https://claude.ai/install.ps1 | iex

# 설치 확인
claude --version
Get-AuthenticodeSignature (Get-Command claude).Source   # 서명자: Anthropic, PBC
claude doctor
```

- 회사 PC에서 PowerShell 설치가 막히면 CMD에서 `curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd`.
- 보안 솔루션이 `irm | iex` 패턴을 막으면 서명자 확인 절차를 근거로 보안팀에 예외를 요청한다(§2).
- 사설 인증서로 TLS를 검사하는 회사망이어도 Claude Code는 기본으로 Windows 신뢰 저장소를 읽는다.
- `claude doctor` 출력에서 Remote Control 항목을 적어 둔다(S13에서 쓴다).
- 완료 조건: `claude --version`이 버전을 출력하고, 서명자가 `Anthropic, PBC`.
- 되돌리기: 이 문서는 Claude Code 자체를 지우지 않는다.

### S3. Git Bash 연결 확인 (선택 · Git for Windows)

Git for Windows가 있으면 Claude Code가 명령 실행에 Git Bash(Bash 도구)를 쓰고, 없으면 PowerShell 도구로 대신한다. 모델이 만드는 명령은 대부분 bash 문법이라 Git Bash가 있으면 실패와 재시도가 줄어든다. 사용자가 보는 셸은 그대로 PowerShell 7이다.

Git이 없으면(개인 PC) 먼저 설치한다(회사 PC는 사내 정책 확인 뒤).

```powershell
winget install --id Git.Git -e
```

```powershell
Test-Path 'C:\Program Files\Git\bin\bash.exe'   # True면 설치된 것
```

새 터미널에서 `claude`를 띄워 “Bash 도구로 `echo $BASH_VERSION` 실행해 줘”라고 요청한다. 버전이 나오면 Claude가 Git Bash를 쓰고 있다.

**감지가 안 될 때만: 경로 지정 — 미확인.** Git을 기본 위치가 아닌 곳에 설치했으면 `~/.claude/settings.json`의 `env`에 경로를 합친다. JSON 안의 역슬래시는 두 번 쓴다. 이 환경 변수 이름은 2026-11 초 문서 기준이며 공식 문서에서 다시 확인하지 못했다.

```json
{
  "env": {
    "CLAUDE_CODE_GIT_BASH_PATH": "C:\\Program Files\\Git\\bin\\bash.exe"
  }
}
```

**Git Bash 탭을 따로 쓰고 싶으면(선택)**: Git 설치 마법사에서 “Add a Git Bash Profile to Windows Terminal”에 체크했다면 이미 있다. 없으면 Windows Terminal `settings.json`의 `profiles.list`에 추가한다.

```json
{
  "name": "Git Bash",
  "commandline": "%PROGRAMFILES%\\Git\\bin\\bash.exe -i -l",
  "icon": "%PROGRAMFILES%\\Git\\mingw64\\share\\git\\git-for-windows.ico",
  "startingDirectory": "%USERPROFILE%"
}
```

- Git Bash가 있어도 PowerShell 도구는 함께 켜져 있다. 레지스트리·서비스 같은 Windows 전용 작업은 Claude가 PowerShell로 처리한다.
- 완료 조건: `Test-Path 'C:\Program Files\Git\bin\bash.exe'`가 `True`이고 Bash 도구가 버전을 출력한다.
- 단디 PC: `env`는 단디가 정하지 않는 키다. 그 키 안에 이 항목만 합친다.

### S4. 도구 설치 — psmux · yazi · zoxide · eza · lazygit

§1 판정의 경로에 따라 **하나만** 진행한다. 이미 설치된 도구는 건너뛴다. 설치가 끝나면 터미널을 완전히 닫았다 다시 연다(PATH가 새 창부터 적용된다).

**개인 PC — winget**

```powershell
winget install psmux
winget install --id sxyazi.yazi -e
winget install ajeetdsouza.zoxide
winget install --id eza-community.eza -e
winget install -e --id=JesseDuffield.lazygit
```

**경로 A. Scoop (사용자 범위)**

```powershell
# 실행 정책이 Restricted나 Undefined일 때만 필요
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned

Invoke-RestMethod -Uri https://get.scoop.sh | Invoke-Expression
scoop install git
scoop bucket add psmux https://github.com/psmux/scoop-psmux
scoop install psmux zoxide
scoop bucket add extras
scoop install lazygit
scoop search yazi
scoop search eza
```

yazi와 eza는 검색 결과에 나온 이름으로 `scoop install` 한다. 없으면 그 둘만 경로 B 방식으로 받는다.

**경로 B. zip을 풀어 사용자 PATH에 등록**

```powershell
$dst = "$env:LOCALAPPDATA\Programs\cli"
New-Item -ItemType Directory -Force $dst | Out-Null

function Get-LatestAsset($repo, $pattern) {
  $r = Invoke-RestMethod "https://api.github.com/repos/$repo/releases/latest"
  ($r.assets | Where-Object name -like $pattern | Select-Object -First 1).browser_download_url
}

$tools = @(
  @{ repo = 'psmux/psmux';            pattern = 'psmux-*-windows-x64.zip' },
  @{ repo = 'sxyazi/yazi';            pattern = 'yazi-x86_64-pc-windows-msvc.zip' },
  @{ repo = 'ajeetdsouza/zoxide';     pattern = 'zoxide-*-x86_64-pc-windows-msvc.zip' },
  @{ repo = 'eza-community/eza';      pattern = 'eza.exe_x86_64-pc-windows-gnu.zip' },
  @{ repo = 'jesseduffield/lazygit';  pattern = '*windows_x86_64.zip' }
)
foreach ($t in $tools) {
  $url = Get-LatestAsset $t.repo $t.pattern
  if (-not $url) { Write-Warning "자산을 찾지 못함: $($t.repo)"; continue }
  $zip = Join-Path $env:TEMP (Split-Path $url -Leaf)
  Invoke-WebRequest $url -OutFile $zip
  Expand-Archive $zip $dst -Force
}
# zip 안 하위 폴더의 exe를 한곳으로 모은다
Get-ChildItem $dst -Recurse -Filter *.exe | Where-Object DirectoryName -ne $dst | Move-Item -Destination $dst -Force

# 사용자 PATH에만 덧붙인다 (관리자 불필요)
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
if ($userPath -notlike "*$dst*") {
  [Environment]::SetEnvironmentVariable('Path', "$userPath;$dst", 'User')
}
```

- “자산을 찾지 못함” 경고가 나온 도구는 해당 저장소의 Releases 페이지에서 Windows x64 zip 이름을 확인해 패턴을 고친다. **lazygit 패턴은 확인하지 못한 값이다.**
- ARM64 장비는 `x64`를 `arm64`로, `x86_64`를 `aarch64`로 바꾼다.

**경로 C. 최소 구성**: 이 단계와 S5·S6을 건너뛰고, S8 프로필의 psmux 부분(`tm`)도 쓰지 않는다. 세션 유지는 S11(agent view)이, 화면 분할은 Windows Terminal 패널이 맡는다.

- 완료 조건(새 터미널에서): `psmux -V`, `yazi --version`, `zoxide --version`, `eza --version`, `lazygit --version`이 각각 버전을 출력한다. 경로 B는 `$env:LOCALAPPDATA\Programs\cli`가 사용자 PATH에 있다.
- lazygit은 단디 03 §16(diff 검수 도구)도 설치하는 도구다. §16이 이미 적용돼 있으면 건너뛴다. 이 문서는 lazygit 설정 파일을 만들지 않는다.
- 되돌리기: §7 「도구」.

### S5. psmux 동작 테스트 — 건너뛰지 않는다

psmux는 2025년에 시작한 tmux 복제본이다. 보안 솔루션이 막거나 일부 옵션이 다르게 동작할 수 있어, 설정을 얹기 전에 기본 동작부터 확인한다.

```powershell
psmux -V
psmux new-session -d -s smoke
psmux send-keys -t smoke "echo ok" Enter
Start-Sleep -Seconds 1
psmux capture-pane -p -t smoke
psmux kill-session -t smoke
```

- 완료 조건: `capture-pane` 출력에 `ok`가 보인다. Claude가 다른 페인을 읽고 명령을 보낼 때 쓰는 바로 그 경로다.
- 실행이 거부되거나 출력이 비면 psmux를 포기하고 경로 C로 내려간다(S6·S8의 `tm`·S12·S15·S17 a·b 생략). `psmux kill-session -t smoke`로 테스트 세션을 정리한다.
- 되돌리기: 테스트 세션은 위 마지막 줄이 정리한다.

### S6. `~/.tmux.conf` 만들기

psmux는 `~/.psmux.conf`, `~/.psmuxrc`, `~/.tmux.conf`, `~/.config/psmux/psmux.conf` 순으로 처음 찾은 파일 하나를 읽는다. macOS와 같은 파일을 쓰려고 `~/.tmux.conf`에 둔다. 먼저 아래를 실행한다. 파일이 없으면 빈 파일과 표식을 만들고, 있으면 백업한다.

```powershell
$tc = "$HOME\.tmux.conf"
if (!(Test-Path $tc)) { New-Item -ItemType File $tc | Out-Null; New-Item -ItemType File -Force "$tc.new-ccguide" | Out-Null }
elseif (-not (Test-Path "$tc.bak-ccguide") -and -not (Test-Path "$tc.new-ccguide")) { Copy-Item $tc "$tc.bak-ccguide" }
```

새로 만든 파일이면 이 내용으로 채우고, 기존 내용이 있으면 **아래 줄만 합친다.**

```
# prefix는 기본값 Ctrl+b 유지 (macOS와 동일)
set -g mouse on
set -g history-limit 100000
set -g base-index 1
setw -g pane-base-index 1
set -g renumber-windows on
set -g status-interval 5

# 페인 제목 표시 (Claude 세션 구분용)
set -g pane-border-status top
set -g pane-border-format " #{pane_index}:#{pane_title} "

setw -g mode-keys vi

# 분할: prefix | 와 prefix -
bind | split-window -h -c "#{pane_current_path}"
bind - split-window -v -c "#{pane_current_path}"

# 페인 이동: prefix h j k l
bind h select-pane -L
bind j select-pane -D
bind k select-pane -U
bind l select-pane -R

# 페인 이름 지정: prefix T
bind T command-prompt -p "pane title:" "select-pane -T '%%'"
```

- prefix는 `Ctrl+b`를 유지한다. `Ctrl+Space`·`Alt+hjkl`로 바꾸는 것은 권하지 않는다(PowerShell이 `Ctrl+Space`를 `MenuComplete`로, `Alt+h`를 `ShowParameterHelp`로 쓴다).
- 완료 조건: `psmux new-session -d -s test`로 띄운 뒤 `psmux ls`에 `test`가 보이고, `~/.psmux/config-warnings.log`에 새 경고가 없다. 경고가 난 줄은 주석 처리한다. 확인 뒤 `psmux kill-session -t test`.
- 실행 중인 세션은 설정을 다시 읽지 않는다: `psmux source-file $HOME\.tmux.conf`.
- 되돌리기: §7. `.bak-ccguide`가 있으면 그것으로 돌리고, 표식(`.new-ccguide`)이 있으면 지운다. 둘 다 없으면 그대로 둔다.

### S7. (단디 PC 전용) win-setup 진단

win-setup(03 §17)이 깔려 있으면 Claude 세션에서 `/win-setup 진단만`을 실행한다(플러그인 설치면 `/dandi-win-setup:win-setup 진단만`). 터미널 기본 프로필(PowerShell 7), 사용자 PATH, Git, jq·fd·gh 상태를 판정표로 보여 준다. 문제 항목만 승인해 정비한다.

- win-setup은 `$PROFILE`을 건드리지 않는다. S8과 겹치지 않는다.
- 회사 PC: 관리자 권한이 필요한 정비 항목(UAC 창이 뜨는 것)은 건너뛴다.
- win-setup이 깔려 있지 않으면 이 단계를 건너뛴다. 이 문서는 win-setup을 설치하지 않는다.

### S8. PowerShell 프로필에 별칭과 셸 통합 넣기

```powershell
if (!(Test-Path $PROFILE)) { New-Item -ItemType File -Force $PROFILE | Out-Null; New-Item -ItemType File -Force "$PROFILE.new-ccguide" | Out-Null }
elseif (-not (Test-Path "$PROFILE.bak-ccguide") -and -not (Test-Path "$PROFILE.new-ccguide")) { Copy-Item $PROFILE "$PROFILE.bak-ccguide" }
notepad $PROFILE
```

(Claude가 파일을 직접 편집할 수 있으면 `notepad` 대신 편집한다.) **기존 내용이 있으면 지우지 말고 아래를 끝에 붙인다.** 이미 `prompt` 함수나 oh-my-posh를 쓰고 있다면 맨 아래 「Windows Terminal 셸 통합」 부분은 빼고, Microsoft 셸 통합 문서의 Oh My Posh용 변형을 쓴다.

```powershell
# --- zoxide: z 폴더이름 ---
if (Get-Command zoxide -ErrorAction SilentlyContinue) {
  Invoke-Expression (& { (zoxide init powershell | Out-String) })
}

# --- eza: macOS와 같은 별칭 ---
if (Get-Command eza -ErrorAction SilentlyContinue) {
  Remove-Item Alias:ls -ErrorAction SilentlyContinue
  function ls { eza --group-directories-first @args }
  function ll { eza -l --git --group-directories-first @args }
  function la { eza -la --git --group-directories-first @args }
}
if (Get-Command lazygit -ErrorAction SilentlyContinue) { Set-Alias lg lazygit }
function y  { yazi @args }
function cc { claude --continue @args }
function ca { claude agents @args }

# --- psmux: 세션이 있으면 붙고 없으면 만든다 ---
function tm {
  param($n = 'main')
  psmux attach -t $n
  if ($LASTEXITCODE -ne 0) { psmux new-session -s $n }
}

# --- Windows Terminal 셸 통합 (OSC 133) ---
$Global:__LastHistoryId = -1
function Global:__Terminal-Get-LastExitCode {
  if ($? -eq $True) { return 0 }
  $LastHistoryEntry = $(Get-History -Count 1)
  $IsPowerShellError = $Error[0].InvocationInfo.HistoryId -eq $LastHistoryEntry.Id
  if ($IsPowerShellError) { return -1 }
  return $LastExitCode
}
function prompt {
  $gle = $(__Terminal-Get-LastExitCode)
  $LastHistoryEntry = $(Get-History -Count 1)
  $out = ""
  if ($Global:__LastHistoryId -ne -1) {
    if ($LastHistoryEntry.Id -eq $Global:__LastHistoryId) { $out += "`e]133;D`a" }
    else { $out += "`e]133;D;$gle`a" }
  }
  $loc = $($executionContext.SessionState.Path.CurrentLocation)
  $out += "`e]133;A$([char]07)"
  $out += "`e]9;9;`"$loc`"$([char]07)"
  $out += "PS $loc$('>' * ($nestedPromptLevel + 1)) "
  $out += "`e]133;B$([char]07)"
  $Global:__LastHistoryId = $LastHistoryEntry.Id
  return $out
}
```

**단디 PC**: 이 문서가 붙이는 블록 **바로 앞**에 `if ($env:CLAUDECODE) { return }` 한 줄을 둔다(프로필 맨 위에 두면 사용자가 원래 잡아 둔 PATH·프록시 설정까지 건너뛴다). Claude Code가 띄운 셸에는 `CLAUDECODE=1`이 있어서, 훅(단디 `/compact` 게이트는 PowerShell로 돈다)이나 Claude의 셸이 프로필을 불러와도 `ls` 재정의·`prompt`·zoxide 초기화가 끼지 않는다. **훅이 프로필을 불러오는지는 확인하지 못했다(미확인).** 불러오지 않는다면 이 줄은 아무 영향이 없다.

**프로필이 실행되지 않는 회사 PC(실행 정책 강제)**: 프로필 대신 별칭을 .cmd 파일로 만들어 PATH에 둔다. zoxide의 `z`는 셸 함수가 필요해 이 방식으로는 쓸 수 없다. (경로 B는 `$dst`가 이미 PATH에 있다. 다른 경로면 그 폴더를 `$dst`로 바꾸고 PATH에 있는지 확인한다.)

```powershell
$dst = "$env:LOCALAPPDATA\Programs\cli"
'@eza -l --git --group-directories-first %*'  | Set-Content "$dst\ll.cmd" -Encoding ascii
'@eza -la --git --group-directories-first %*' | Set-Content "$dst\la.cmd" -Encoding ascii
'@lazygit %*'                                 | Set-Content "$dst\lg.cmd" -Encoding ascii
'@yazi %*'                                    | Set-Content "$dst\y.cmd"  -Encoding ascii
'@claude --continue %*'                       | Set-Content "$dst\cc.cmd" -Encoding ascii
'@claude agents %*'                           | Set-Content "$dst\ca.cmd" -Encoding ascii
"@echo off`r`npsmux attach -t main || psmux new-session -s main" | Set-Content "$dst\tm.cmd" -Encoding ascii
```

- 완료 조건: **새 PowerShell 7 탭**에서 `ll`, `z`, `lg`, `tm`이 동작한다(.cmd 방식은 `z` 제외). `(Get-Command ll).CommandType`이 `Function`.
- 되돌리기: §7 「프로필」.

### S9. Windows Terminal 설정

먼저 백업한다. 설정 화면(`Ctrl+,`) 왼쪽 아래 **JSON 파일 열기**로 `settings.json`을 열 수 있다. **파일 전체를 바꾸지 않고** 아래 키를 기존 내용에 합친다. `actions`와 `keybindings` 배열이 이미 있으면 그 안에 항목만 추가한다.

```powershell
$wt = "$env:LOCALAPPDATA\Packages\Microsoft.WindowsTerminal_8wekyb3d8bbwe\LocalState"
if (-not (Test-Path "$wt\settings.json.bak-ccguide")) { Copy-Item "$wt\settings.json" "$wt\settings.json.bak-ccguide" }
```

```json
{
  "firstWindowPreference": "persistedWindowLayout",
  "startOnUserLogin": true,
  "profiles": {
    "defaults": {
      "autoMarkPrompts": true,
      "showMarksOnScrollbar": true
    }
  },
  "actions": [
    { "command": { "action": "scrollToMark", "direction": "previous" }, "id": "User.PrevMark" },
    { "command": { "action": "scrollToMark", "direction": "next" }, "id": "User.NextMark" },
    { "command": { "action": "selectOutput", "direction": "prev" }, "id": "User.SelectOutputPrev" },
    { "command": "quakeMode", "id": "Terminal.QuakeMode" }
  ],
  "keybindings": [
    { "keys": "ctrl+up", "id": "User.PrevMark" },
    { "keys": "ctrl+down", "id": "User.NextMark" },
    { "keys": "ctrl+shift+up", "id": "User.SelectOutputPrev" },
    { "keys": "win+`", "id": "Terminal.QuakeMode" }
  ]
}
```

| 설정 | 얻는 것 |
| --- | --- |
| `persistedWindowLayout` | 터미널을 다시 열면 창·탭·분할 배치가 돌아온다. 프로세스는 복원되지 않는다. 스크롤백까지 원하면 `persistedLayoutAndContent`(1.25 이상) |
| 마크 두 줄 + `Ctrl+↑/↓` | 명령 단위로 스크롤 이동. 스크롤바에 명령 위치와 성공·실패 표시 |
| `Ctrl+Shift+↑` | 직전 명령의 출력만 선택 |
| quakeMode | 전역 단축키로 여닫는 드롭다운 터미널. 터미널이 떠 있어야 하므로 `startOnUserLogin`과 같이 쓴다 |

- 키 문자열 ``win+` ``는 문서로 확인하지 못했다(**미확인**). 저장 후 경고가 뜨면 그 줄을 지우고 설정 화면의 **동작**에서 quakeMode에 키를 직접 지정한다.
- psmux로 바로 들어가는 프로필을 원하면 `profiles.list`에 추가한다: `{ "name": "psmux", "commandline": "psmux new -A -s main", "startingDirectory": "%USERPROFILE%" }`. `-A`는 `main` 세션이 있으면 붙고 없으면 만든다. 탭을 닫아도 detach만 된다.
- 회사 정책으로 시작 프로그램이 막혀 있으면 `startOnUserLogin`은 효과가 없다.
- Windows Terminal이 실행 중에 `settings.json`을 다시 쓰는 경우가 있다. 저장한 뒤 파일을 다시 열어 반영을 확인한다.
- 완료 조건: 저장 뒤 Windows Terminal이 경고 없이 열리고, 새 탭에서 명령을 몇 번 실행한 뒤 `Ctrl+↑`로 이전 명령으로 이동한다(출력이 화면 한 장을 넘어야 동작한다 — `1..200`).
- 되돌리기: §7 「Windows Terminal」.

### S10. 끝나면 알림 받기 (선택)

Claude Code의 데스크톱 알림은 Ghostty·Kitty·iTerm2에서만 바로 동작하고 Windows Terminal은 목록에 없다. 그래서 공식 문서가 안내하는 벨 방식을 쓴다.

1. Claude Code가 벨을 울리게 — `~/.claude/settings.json`에 합칠 키(실행 중인 세션은 다시 시작해야 반영된다):

   ```json
   {
     "preferredNotifChannel": "terminal_bell"
   }
   ```

2. Windows Terminal이 벨을 깜빡임으로 — `settings.json` → `profiles.defaults`에 합친다(소리도 원하면 `"audible"` 추가). 설정 화면에서는 프로필 → 기본값 → 고급 → **벨 알림 스타일**.

   ```
   "bellStyle": ["window", "taskbar"]
   ```

3. 확인:

   ```powershell
   Write-Host "`a"   # 탭과 작업 표시줄이 깜빡이면 성공
   ```

- **소리까지 받는 Notification 훅(비프)은 단디 PC에서 넣지 않는다.** `hooks`는 단디가 관리하는 키라 S14 대조에서 `same=False`가 된다. 단디가 없는 PC에서만 선택으로 합친다:

  ```json
  "hooks": {
    "Notification": [
      { "hooks": [ { "type": "command", "command": "powershell -NoProfile -Command [console]::Beep(880,180)" } ] }
    ]
  }
  ```

- `preferredNotifChannel`은 단디가 정하지 않는 키라 합쳐도 된다.
- 완료 조건: 위 3번의 `Write-Host "`a"`로 탭 또는 작업 표시줄이 깜빡인다.
- 되돌리기: 합친 키만 지운다.

### S11. Claude Code 설정과 agent view

설정 파일은 `%USERPROFILE%\.claude\settings.json`이다. 기존 파일이 있으면 키만 합친다.

```json
{
  "autoUpdatesChannel": "stable"
}
```

**`autoUpdatesChannel`이 이미 있으면 위 줄은 넣지 않고 지금 값을 둔다.** 값을 말없이 바꾸는 것은 사용자 결정이 아니다(단디는 이 키를 정하지 않는다).

agent view는 세션 7~10개를 터미널 창과 분리해 돌리는 기능이다. 연구 프리뷰 단계라 화면과 단축키가 바뀔 수 있다. 사용법을 사용자에게 안내한다(실행하지 않는다):

```powershell
claude --bg "결제 모듈 테스트 실패 원인 조사"   # 백그라운드로 바로 시작
claude agents                                   # 세션 목록 (별칭 ca)
claude attach <id>                              # 붙기
claude logs <id>                                # 최근 출력만 보기
claude stop <id>                                # 중지
```

- 대화 중인 세션은 `/bg`로 백그라운드로 보낸다. 붙어 있는 세션에서는 빈 입력 상태의 `←`로 빠져나온다.
- 목록에서 `Enter` 붙기, `Space` 미리보기, `Ctrl+T` 고정.
- 붙어 있지 않은 세션은 한 시간쯤 쉬면 프로세스가 멈춘다. 대화는 남아 있고 붙거나 답하면 다시 뜬다. 계속 돌려야 하면 고정한다.
- 백그라운드 세션은 파일을 고치기 전에 저장소의 `.claude/worktrees/` 아래 git worktree로 옮겨 가 서로 충돌하지 않는다.
- PC를 끄면 실행 중이던 세션은 멈춘다. 다시 켠 뒤 목록에서 붙으면 이어진다.
- 세션마다 구독 사용량을 따로 쓴다.

**단디 PC**
- `claude --bg` 세션은 이름이 자동으로 붙는 워크트리에서 돈다. 단디의 `/resume NNN`으로는 찾지 못하니 `claude agents`로 찾는다. 며칠 이어 갈 작업은 단디 규칙대로 `NNN-<요약>` 워크트리에서 연다.
- `/bg`나 `←`로 보낸 세션은 같은 폴더에서 돈다. 단디의 같은 폴더 규칙을 따르고, `/session-board`(플러그인: `/dandi-session-board:session-board`)로 다른 세션이 고친 파일을 본다.
- agent-guard는 이 PC의 모든 세션을 합쳐 세고, 세션의 첫 서브에이전트는 PC 전체 수가 상한을 한 칸 넘기 전까지 허용한다. 백그라운드 세션을 많이 띄우면 그 첫 스폰들이 거부될 수 있다. 세션 수는 시작 줄의 N에 맞춘다(`/agent-guard`로 상태·이 PC 세션 수 확인).
- 세션마다 작업을 마칠 때 그 워크트리에서 `/wrap`을 실행한다.

- 완료 조건: `claude agents`가 목록(비어 있어도)을 오류 없이 연다.
- 되돌리기: 합친 키만 지운다.

### S12. agent teams 팀원을 psmux 페인으로 (선택 · psmux가 동작할 때만)

psmux 페인 안에서 `claude`를 실행하면 agent teams의 팀원이 각각 새 페인으로 뜬다. WSL2가 필요 없다. psmux가 페인마다 `TMUX`, `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`을 넣고, `claude`를 `--teammate-mode tmux`를 붙여 주는 래퍼 함수로 감싼다(psmux `claude-code-fix-tty` 옵션, 기본 켜짐). **사용자가 psmux 페인 안에서 직접 확인**한다(Claude의 일반 셸에서는 나오지 않는다).

```powershell
$env:CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS   # 1
$env:PSMUX_CLAUDE_TEAMMATE_MODE             # tmux
(Get-Command claude).CommandType            # Function (psmux 래퍼)
```

agent view(`←`)를 열면 Claude Code가 자신을 다시 실행하면서 래퍼가 붙인 플래그가 빠지고, 그 뒤 팀원은 다시 안 보이는 in-process로 돈다. 설정 파일에 두면 유지된다. `~/.claude/settings.json`에 합칠 키:

```json
{
  "teammateMode": "tmux"
}
```

사용: `tm`으로 psmux에 들어가 `claude`를 실행하고 “팀을 꾸려서 프론트·백엔드·테스트를 나눠 맡겨 줘”처럼 팀을 요청한다. 팀원마다 페인이 생긴다. 페인은 `Ctrl+b` `q`로 번호를 보고, `Ctrl+b` `z`로 하나만 크게 본다.

- **02 로스터나 03 §22 역할 에이전트를 쓰는 PC에는 이 단계를 제시하지 않는다** — §5 「02 로스터」 행.
- `-p`(print) 모드에서는 페인이 생기지 않는다. 대화형 실행에서만 된다.
- 모델이 팀원 대신 **worktree 에이전트**를 고르면 페인 없이 안 보이게 돈다.
- 팀원마다 Claude 세션이 하나씩 늘어 구독 사용량도 그만큼 쓴다.
- 마우스 휠은 Windows 11 빌드 22523 이상에서 Claude Code 페인에 전달된다. 그보다 낮은 빌드에서는 휠이 Claude 화면에 닿지 않는다.
- **단디 PC**: `teammateMode`는 단디가 정하지 않는 키다. 이 키 하나만 합친다. 팀원 페인도 같은 PC의 Claude라 단디 훅과 스킬이 적용된다. **팀원을 agent-guard가 서브에이전트로 세는지는 확인하지 못했다(미확인)** — 팀 규모는 시작 줄의 N 이하로 둔다. psmux 래퍼는 프로필이 `claude` 함수를 이미 정의했으면 끼지 않는다. S8의 `if ($env:CLAUDECODE) { return }`와는 충돌하지 않는다.
- 완료 조건: `settings.json`에서 `teammateMode`가 `tmux`로 읽힌다(`(Get-Content $HOME\.claude\settings.json -Raw | ConvertFrom-Json).teammateMode`).
- 되돌리기: 합친 키만 지운다.

### S13. 원격에서 이어 작업하기 (선택 · 게이트 대상)

> **게이트**: Remote Control은 대화가 Anthropic 서버를 거친다. OpenSSH Server는 외부에서 들어오는 경로를 연다. 항목마다 사용자 승인을 받는다. 회사 PC는 사내 정책부터 확인한다.

**개인 PC**

*방법 1. Remote Control (휴대폰, 다른 PC 브라우저).* Pro·Max 구독 로그인이면 바로 쓴다. 세션 안에서 `/rc`를 치면 claude.ai/code와 Claude 앱의 세션 목록에 나타난다. 모든 세션에 자동으로 켜려면 설정에 한 줄 추가한다(이미 있는 `autoUpdatesChannel` 값은 바꾸지 않는다):

```json
{
  "remoteControlAtStartup": true
}
```

상시 켜 두는 PC라면 psmux 창 하나에 서버 모드를 띄워 둔다. 원격에서 새 세션을 필요할 때마다 만들 수 있다(프로젝트 폴더에서):

```powershell
claude remote-control --spawn worktree --name "home-main"
```

- API 키, Bedrock·Vertex·Foundry, 게이트웨이 주소(`ANTHROPIC_BASE_URL`)를 쓰면 동작하지 않는다.
- 서버 모드는 네트워크가 10분쯤 끊기면 종료된다. 같은 폴더에서 다시 실행하면 4시간 안에는 이전 세션이 돌아온다.

*방법 1-1. 여러 프로젝트를 골라서 대기시키기 (선택 구성 · Windows + PowerShell 7 + Windows Terminal 전용 · PC 1대에서 2026-12-03 확인, 선택 메뉴는 2026-12-06).* 프로젝트 폴더마다 대기 서버를 하나씩 띄워 두면 앱의 새 세션 목록에서 프로젝트를 골라 세션을 만들 수 있다. 대기 서버는 대화를 하지 않고 요청만 기다리며, 터미널에서 `claude`를 직접 실행하는 방식과 함께 쓸 수 있다. 아래 스크립트는 인수 없이 실행하면 번호 메뉴에서 고른 폴더만 띄우고, 같은 이름의 서버가 이미 떠 있으면 건너뛴다.

**먼저 본다(읽기 전용)** — 예전 구성이 있는지:

```powershell
Test-Path $HOME\.claude\rc-servers.ps1
$sh = New-Object -ComObject WScript.Shell
Get-ChildItem ([Environment]::GetFolderPath('Startup')), ([Environment]::GetFolderPath('Desktop')) -Filter *.lnk |
  ForEach-Object { $l = $sh.CreateShortcut($_.FullName); if ($l.Arguments -match 'rc-servers\.ps1') { "$($_.FullName) :: $($l.Arguments)" } }
```

파일도 바로 가기도 없으면 새로 만든다. 하나라도 있으면 아래 「예전 구성에서 옮길 때」를 먼저 따른다.

**표에 넣을 값은 사용자에게 묻는다**(폴더를 추측해 넣지 않는다):

| 칸 | 뜻 | 정하는 법 |
| --- | --- | --- |
| `Name` | 앱 세션 목록에 보이는 머리말 | 공백 없이(한글 가능), 표 안에서 겹치지 않게 |
| `Dir` | 폴더 절대 경로 | 사용자가 준 경로 그대로. `Test-Path`로 확인한다 |
| `Spawn` | 세션을 여는 방식 | `git -C <Dir> rev-parse --is-inside-work-tree`가 `true`면 `worktree`, 아니면 `same-dir`를 권한다(`worktree`는 git 저장소가 있어야 한다) |
| `Cap` | 그 서버가 동시에 여는 세션 수 | `worktree`는 2, `same-dir`는 4를 기본으로 제시하고 사용자가 정한다 |

**아래 블록이 정본이다.** `$servers` 표의 행만 사용자의 값으로 바꾸고 나머지는 그대로 `~/.claude/rc-servers.ps1`로 저장한다(UTF-8):

```powershell
# 폴더마다 Remote Control 대기 서버를 Windows Terminal 창 "rc"의 탭으로 띄운다.
# Windows + PowerShell 7 전용(추가 모듈 없음 — 선택은 번호 입력).
# 사용: pwsh -File ~/.claude/rc-servers.ps1                (선택 메뉴)
#       pwsh -File ~/.claude/rc-servers.ps1 -All           (전부)
#       pwsh -File ~/.claude/rc-servers.ps1 -Only app,hub  (지정한 것만)
#       -DelaySeconds 30 (로그온 자동 실행용 대기) · -Capacity 3 (표의 Cap 덮어쓰기) · -DryRun (띄우지 않고 출력만)
# 메뉴는 -All·-Only·-DelaySeconds·-Capacity가 하나도 없을 때만 뜬다. 그중 하나라도 있고 -Only가 없으면 전부 띄운다.
param([string[]]$Only, [switch]$All, [int]$Capacity = 0, [int]$DelaySeconds = 0, [switch]$DryRun)

# 이 표의 행만 고친다. Name = 앱 목록에 보이는 머리말(공백 없이) · Spawn = worktree(git 저장소) | same-dir(git이 아닌 폴더)
# Cap = 그 서버가 동시에 여는 세션 수
$servers = @(
  @{ Name = 'app';  Dir = 'D:\work\my-app';  Spawn = 'worktree'; Cap = 2 }
  @{ Name = 'docs'; Dir = 'D:\work\my-docs'; Spawn = 'worktree'; Cap = 2 }
  @{ Name = 'hub';  Dir = 'D:\work';         Spawn = 'same-dir'; Cap = 4 }
)

# 이미 떠 있는 서버의 이름 (같은 이름을 둘 띄우지 않는다)
function Get-RunningNames {
  @(Get-CimInstance Win32_Process -Filter "Name='claude.exe'" |
    Where-Object { $_.CommandLine -match 'remote-control --spawn' } |
    ForEach-Object { ($_.CommandLine -replace '^.*-prefix\s+', '').Trim() })
}

# 한글은 콘솔에서 두 칸을 차지한다 — 표시 폭 기준으로 맞춘다.
function Get-Width([string]$s) { ($s.ToCharArray() | ForEach-Object { if ([int]$_ -ge 0x1100) { 2 } else { 1 } } | Measure-Object -Sum).Sum }
function Format-Pad([string]$s, [int]$w) { $s + (' ' * [math]::Max(1, $w - (Get-Width $s))) }

# pwsh -File은 "a,b,c"를 문자열 하나로 넘긴다 — 쉼표로 나눈다.
$Only = @($Only | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })

$menu = -not ($All -or $Only -or $PSBoundParameters.ContainsKey('DelaySeconds') -or $PSBoundParameters.ContainsKey('Capacity'))
if ($menu) {
  $running = Get-RunningNames
  $wn = ($servers | ForEach-Object { Get-Width $_.Name } | Measure-Object -Maximum).Maximum + 2
  $wd = ($servers | ForEach-Object { Get-Width $_.Dir } | Measure-Object -Maximum).Maximum + 2
  Write-Host 'Claude RC 서버 선택'
  for ($i = 0; $i -lt $servers.Count; $i++) {
    $s = $servers[$i]
    $tag = if ($s.Name -in $running) { '[실행 중]' } elseif ($s.Spawn -eq 'same-dir') { '(same-dir)' } else { '' }
    Write-Host ('  {0,2}. {1}{2}{3}' -f ($i + 1), (Format-Pad $s.Name $wn), (Format-Pad $s.Dir $wd), $tag)
  }
  $ans = "$(Read-Host '번호(여러 개는 1,3 / 전부는 a / 취소는 Enter)')".Trim()
  if (-not $ans) { return }
  if ($ans -eq 'a') { $All = $true }
  else {
    $Only = @($ans -split '[,\s]+' | Where-Object { $_ } | ForEach-Object {
      $n = 0
      if ([int]::TryParse($_, [ref]$n) -and $n -ge 1 -and $n -le $servers.Count) { $servers[$n - 1].Name }
      else { Write-Warning "잘못된 번호: $_" }
    })
    if (-not $Only) { Start-Sleep -Seconds 3; return }
  }
} elseif (-not $Only) { $All = $true }

$Only | Where-Object { $_ -notin $servers.Name } | ForEach-Object { Write-Warning "표에 없는 이름: $_" }
if ($DelaySeconds -and -not $DryRun) { Start-Sleep -Seconds $DelaySeconds }   # 로그온 직후 네트워크 대기
$running = Get-RunningNames

foreach ($s in $servers) {
  if (-not $All -and $s.Name -notin $Only) { continue }
  if ($s.Name -in $running) { Write-Host "$($s.Name) 이미 실행 중 — 건너뜀"; continue }
  if (-not (Test-Path $s.Dir)) { Write-Warning "$($s.Name) 폴더 없음: $($s.Dir)"; continue }
  $cap = if ($Capacity) { $Capacity } else { $s.Cap }
  $cmd = "claude remote-control --spawn $($s.Spawn) --capacity $cap --remote-control-session-name-prefix $($s.Name)"
  if ($DryRun) { Write-Host "$($s.Name) 시작 예정: $cmd"; continue }
  wt -w rc new-tab -d $s.Dir --title $s.Name pwsh -NoExit -c $cmd
  Write-Host "$($s.Name) 시작"
  Start-Sleep -Milliseconds 800
}
if (-not $DryRun) { Start-Sleep -Seconds 2 }   # 바로 가기 창이 닫히기 전에 결과를 잠깐 보인다
```

- 처음 한 번은 폴더마다 사용자가 직접 `claude remote-control`을 실행해 확인 질문(Remote Control 사용, 폴더 신뢰)에 답해 둔다.
- **실행** — 인수 없이 실행하면 메뉴가 뜬다: `1,3`처럼 번호 여러 개, `a`는 전부, Enter는 취소. 이미 떠 있는 서버는 `[실행 중]`으로 보이고 골라도 건너뛴다. `-All`은 전부, `-Only 이름,이름`은 지정한 것만 메뉴 없이 띄운다. `-DryRun`을 붙이면 띄우지 않고 무엇을 띄울지만 출력한다. **메뉴는 `-All`·`-Only`·`-DelaySeconds`·`-Capacity`가 하나도 없을 때만 뜬다** — 그중 하나라도 있으면 묻지 않고, `-Only`가 없으면 전부 띄운다.
- `--spawn worktree`는 세션마다 `.claude/worktrees/` 아래 워크트리와 브랜치를 새로 만든다. 예약 작업 등으로 기본 브랜치를 직접 고치는 무인 실행이 있어도 작업 트리가 섞이지 않는다. 세션을 보관하면 변경이 없는 워크트리와 브랜치는 함께 지워지고, 커밋하지 않은 변경이나 커밋이 있으면 남는다(2026-12-03 실측). 남은 것은 병합 뒤 사용자가 정리한다. `same-dir`는 워크트리를 만들지 않고 그 폴더에서 바로 세션을 연다. 세션들이 파일 한 벌을 함께 써 수정이 부딪힐 수 있으므로(공식 문서) git이 아닌 폴더나 여러 저장소를 거느린 상위 폴더에 쓰고, 세션마다 다른 저장소를 맡긴다.
- `--capacity`는 서버 하나가 동시에 여는 세션 수다(표의 `Cap`. 주지 않으면 공식 기본값은 32다 — 2026-12-06 확인). `-Capacity N`을 주면 그 실행에서만 표의 값을 덮는다. 메모리는 대기 서버 하나 약 180MB, 세션 하나 약 250~300MB였다(RAM 14GB PC 실측).
- 바탕화면에서 골라 띄우려면(선택) 바로 가기를 둔다. 메뉴가 보여야 하므로 창을 숨기지 않는다:

  ```powershell
  $lnk = (New-Object -ComObject WScript.Shell).CreateShortcut("$([Environment]::GetFolderPath('Desktop'))\Claude RC 선택.lnk")
  $lnk.TargetPath = (Get-Command pwsh).Source
  $lnk.Arguments = "-NoProfile -File `"$HOME\.claude\rc-servers.ps1`""
  $lnk.Save()
  ```

- 로그온 때 자동으로 띄우려면(선택) 시작프로그램에 바로가기를 둔다. 일부만 띄우려면 `-All` 대신 `-Only 이름,이름`을 쓴다. **인수 없이 숨김 실행하면 보이지 않는 메뉴에서 멈추므로 `-All`이나 `-Only`를 반드시 넣는다**:

  ```powershell
  $lnk = (New-Object -ComObject WScript.Shell).CreateShortcut("$([Environment]::GetFolderPath('Startup'))\Claude RC 서버.lnk")
  $lnk.TargetPath = (Get-Command pwsh).Source
  $lnk.Arguments = "-NoProfile -WindowStyle Hidden -File `"$HOME\.claude\rc-servers.ps1`" -All -DelaySeconds 30"
  $lnk.Save()
  ```

- **예전 구성에서 옮길 때**(이 문서의 2026-12-03판 — 인수 없이 실행하면 전부 띄우던 스크립트) — ① 덮어쓰기 전에 백업한다: `Copy-Item $HOME\.claude\rc-servers.ps1 "$HOME\.claude\rc-servers.ps1.bak-$(Get-Date -Format yyyyMMdd)"`. 고칠 바로 가기는 `$HOME\.claude\rc-lnk-backup\`에 복사해 둔다. ② 예전 표의 `'이름' = '폴더'` 줄을 새 표의 행으로 옮기고(`Spawn`은 위 표의 판별대로, `Cap`은 2) 사용자에게 보여 확인받는다. ③ 「먼저 본다」에서 나온 바로 가기를 인수로 가른다. 스크립트 인수(`-All`·`-Only`·`-DelaySeconds`·`-Capacity`)가 하나라도 있으면 고치지 않아도 예전처럼 메뉴 없이 동작한다. 하나도 없는데 `-WindowStyle Hidden`이면 보이지 않는 메뉴에서 멈추므로 `-All`을 넣거나 숨김을 뺀다(어느 쪽인지 사용자에게 묻는다). 하나도 없고 숨김도 없으면 이제 메뉴가 뜬다고 알린다. ④ 바로 가기마다 그 인수 뒤에 `-DryRun`을 붙여 직접 실행해, 메뉴 없이 `시작 예정`·`이미 실행 중` 줄만 나오는지 본다. 예약 작업처럼 바로 가기가 아닌 호출이 있는지는 사용자에게 묻는다.

- **세션을 닫을 때** — 앱에서 세션을 `보관`하면 이 PC의 그 세션 프로세스가 내려가 메모리가 반환된다. 대기 서버와 대화 기록 파일(`~/.claude/projects/`)은 남고, 워크트리는 위 불릿대로다. 앱에서 `보관 해제`만 해서는 세션이 다시 뜨지 않고(`Remote Control 연결 끊김`), 대기 서버가 떠 있는 폴더에서는 `claude remote-control --session-id <ID>`도 "already being served by another instance" 오류로 거부된다. **이어 갈 세션은 보관하지 않고 열어 두고, 끝난 세션만 보관한다.** 보관한 세션을 앱에서 되살리려면 그 폴더의 대기 서버를 끄고 `claude remote-control --session-id <ID>`로 띄운 뒤, 다 쓰면 대기 서버를 다시 띄운다(2026-12-03 실측). 이렇게 되살린 세션은 작업 폴더가 워크트리가 아니라 명령을 실행한 폴더(본체)가 된다 — 기본 브랜치를 직접 고치는 무인 실행이 있으면 그 세션에서 작업하지 말고 확인용으로만 쓴다. 대기 서버를 끄는 동안 같은 서버의 다른 세션은 끊기고, 대기 서버를 다시 띄우면 대화를 기억한 채 돌아온다. 터미널에서는 `claude --resume <로컬 세션 ID>`로 이어진다(워크트리가 지워진 세션은 본체 폴더에서, 남은 세션은 그 워크트리 폴더에서 실행, 2026-12-03 실측). 로컬 세션 ID는 대화 기록 파일 이름이다.
- **같이 쓰는 것과의 관계** — 대기 서버는 서브에이전트 수에 들어가지 않는다. 다만 동시 세션이 늘면 PC 단위 상한(단디 agent-guard)을 세션들이 나눠 쓰고, 남은 메모리가 줄면 그 상한이 내려갈 수 있다. "다른 세션이 활동 중이면 쉰다"는 조건을 둔 예약 실행이 있으면 원격 세션을 열어 둔 동안 그 실행도 쉰다.
- 완료 조건: ① 구문 오류 0 — `$t = $null; $e = $null; $null = [System.Management.Automation.Language.Parser]::ParseFile("$HOME\.claude\rc-servers.ps1", [ref]$t, [ref]$e); $e.Count`가 `0`. ② `pwsh -NoProfile -File $HOME\.claude\rc-servers.ps1 -All -DryRun`이 표의 행마다 `시작 예정` 또는 `이미 실행 중` 한 줄을 내고 `폴더 없음` 경고가 없다. ③ 사용자가 고른 것을 띄운 뒤 `Get-CimInstance Win32_Process -Filter "Name='claude.exe'" | Where-Object { $_.CommandLine -match 'remote-control --spawn' }`가 띄운 폴더 수만큼 나오고, 앱의 새 세션 목록에 각 이름이 보인다(사용자 확인).

*방법 2. SSH로 들어와 psmux에 붙기 — 관리자 PowerShell.*

```powershell
Get-WindowsCapability -Online | Where-Object Name -like 'OpenSSH*'
Add-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0
Start-Service sshd
Set-Service -Name sshd -StartupType Automatic
Get-NetFirewallRule -Name OpenSSH-Server-In-TCP

# SSH 접속 시 기본 셸을 PowerShell 7로 (앞 줄이 내는 원래 값을 적어 둔다 — 되돌릴 때 쓴다. 비어 있으면 없던 것)
(Get-ItemProperty -Path "HKLM:\SOFTWARE\OpenSSH" -Name DefaultShell -ErrorAction SilentlyContinue).DefaultShell
New-ItemProperty -Path "HKLM:\SOFTWARE\OpenSSH" -Name DefaultShell -Value "C:\Program Files\PowerShell\7\pwsh.exe" -PropertyType String -Force
```

- 다른 장비에서 `ssh 사용자@호스트` 후 `psmux attach -t main`.
- 관리자 그룹 계정의 공개 키는 `~\.ssh\authorized_keys`가 아니라 `C:\ProgramData\ssh\administrators_authorized_keys`에 넣는다. 이 파일은 Administrators와 SYSTEM만 접근하도록 권한을 좁혀야 한다. 키 내용은 사용자가 직접 넣는다.
- **이 명령들은 널리 쓰이는 것이지만 Microsoft 문서 본문과 한 줄씩 대조하지 못했다(미확인).** 집 밖에서 접속하려면 공유기 포트를 여는 대신 VPN을 쓴다.

**회사 PC** — 관리자 권한이 없으면 SSH 서버를 설치할 수 없다. 남는 수단은 Remote Control과 RDP다.

1. `claude doctor`에서 Remote Control이 가능한지 본다. 아래 중 하나라도 해당하면 쓸 수 없다.
   - API 키, Bedrock·Vertex·Foundry, 사내 게이트웨이(`ANTHROPIC_BASE_URL`)로 연결
   - Team·Enterprise에서 Owner가 Remote Control 토글을 켜지 않음
   - `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` 또는 `DISABLE_GROWTHBOOK` 설정
   - 조직이 Zero Data Retention 또는 HIPAA 구성, 또는 관리 설정으로 차단
2. 가능하면 사용자가 프로젝트 폴더에서 한 번 직접 실행해 확인 질문 두 개(Remote Control 사용, 폴더 신뢰)에 답한다.

   ```powershell
   claude remote-control --spawn worktree --name "$env:COMPUTERNAME-work"
   ```

3. 퇴근 전에는 아래 래퍼로 띄워 둔다. 네트워크가 10분쯤 끊기면 서버가 종료되므로 다시 띄우는 반복문이다. 파일 이름은 `rc-keepalive.cmd`.

   ```bat
   @echo off
   rem 신뢰해 둔 프로젝트 폴더에서 실행
   :loop
   claude remote-control --spawn worktree --name "%COMPUTERNAME%-work"
   timeout /t 30 /nobreak >nul
   goto loop
   ```

- psmux가 동작하면 이 래퍼를 psmux 창에서 돌린다. 터미널을 닫아도 유지된다.
- git 저장소가 아닌 폴더에서는 `--spawn same-dir`를 쓴다.
- PC가 절전에 들어가면 끊긴다. 서버가 멈춘 뒤 4시간이 지나면 이전 세션은 복구되지 않는다.
- Remote Control이 안 되면 RDP가 허용되는지 확인한다. 둘 다 안 되면 이 PC에서는 원격 이어 작업을 할 수 없다.

**단디 PC**: Remote Control 세션도 이 PC에서 돌아 단디 훅·스킬이 그대로 적용된다. `--spawn worktree`의 워크트리도 이름이 자동이라 `/resume NNN` 대신 세션 목록에서 찾는다.

- 완료 조건: Remote Control은 `/rc`로 세션이 claude.ai/code 목록에 보인다(사용자 확인). SSH는 다른 장비에서 접속해 `psmux attach -t main`이 된다(사용자 확인).
- 되돌리기: §7 「원격」.

### S14. 단디 구성이 그대로인지 확인 (단디 PC)

S1에서 만든 이번 실행 사본과 지금 설정을 비교해, 단디가 쓰는 키가 바뀌지 않았는지 본다. 처음 백업(`.bak-ccguide`)과는 비교하지 않는다. 그 뒤에 더한 권한·훅까지 차이로 나온다.

```powershell
$snap = Get-ChildItem $HOME\.claude\settings.json.run-ccguide-* | Sort-Object Name | Select-Object -Last 1
"비교 기준: $($snap.Name)"   # 이번 실행에서 만든 시각인지 확인
$a = Get-Content $snap.FullName -Raw | ConvertFrom-Json
$b = Get-Content $HOME\.claude\settings.json -Raw | ConvertFrom-Json
foreach ($k in 'permissions','hooks','attribution','autoMemoryEnabled') {
  "{0} same={1}" -f $k, (($a.$k | ConvertTo-Json -Depth 20 -Compress) -eq ($b.$k | ConvertTo-Json -Depth 20 -Compress))
}
```

- 완료 조건: 비교 기준이 이번 실행에서 만든 사본이고, 네 줄이 모두 `same=True`.
- 하나라도 `False`면 두 파일의 그 키를 사용자에게 보여 준다. 이번 작업이 바꾼 것이면 승인받아 **그 키만** 사본의 값으로 되돌린다(사본에 없던 키면 지운다). 그 사이 사용자나 다른 세션이 바꾼 것이면 그대로 둔다. 파일 전체를 사본이나 백업으로 덮지 않는다.
- 새 터미널 탭에서 `claude`를 띄워 `[agent-guard]` 줄이 다시 보이는지, `/dropin-check` 결과가 이전과 같은지 본다.

### S15. (선택) 재부팅 대비

Windows를 끄면 psmux 세션도 사라진다. 페인 배치와 작업 폴더는 플러그인으로 되살린다. `~/.tmux.conf` 끝에 추가한다:

```
set -g @plugin 'psmux-plugins/psmux-resurrect'
set -g @plugin 'psmux-plugins/psmux-continuum'
```

- 플러그인 설치 절차는 [psmux-plugins 저장소](https://github.com/psmux/psmux-plugins)의 안내를 따른다. **TPM(tmux 플러그인 관리자) 호환은 미확인이다.**
- Claude 대화는 플러그인과 무관하게 남는다. 각 페인에서 `cc`(`claude --continue`)로 이어 가거나 `ca` 목록에서 붙는다.
- 되돌리기: 추가한 두 줄을 지운다.

### S16. (선택) WSL2로 옮길지 판단

**샌드박스가 필요할 때만** 진행한다. 아니면 여기서 끝이다. 네이티브 Windows에서는 명령이 샌드박스 없이 실행된다. Claude Code 샌드박스는 WSL2 안에서만 켤 수 있다. agent teams 분할 화면은 WSL2 사유가 아니다(S12).

```powershell
wsl --install
# 재부팅 후
wsl -l -v      # VERSION이 2인지 확인
```

```bash
sudo apt update && sudo apt install -y tmux git curl
curl -fsSL https://claude.ai/install.sh | bash
tmux new-session -A -s main
```

- 앞에서 만든 `~/.tmux.conf`를 WSL 홈에 그대로 복사한다. 별칭도 `~/.bashrc`에 같은 이름으로 만든다.
- agent teams는 기본으로 꺼져 있다. WSL 쪽 `~/.claude/settings.json`에 `"teammateMode": "auto"`와 `"env": { "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1" }`을 넣는다.
- Java·Gradle 프로젝트를 Windows 쪽 드라이브에 둔 채 WSL에서 빌드하면 파일 입출력이 느려질 수 있다. 저장소를 WSL 파일 시스템 안에 두는 편이 낫다.
- **단디 PC**: WSL 안의 `~/.claude`는 Windows 쪽과 별개라 단디가 없다. WSL 안 프로젝트에 `00_통합-설치.md`를 넣고 “00_통합-설치.md 를 학습해서 이 프로젝트에 적용해줘”라고 해서 다시 적용한다. agent-guard 훅은 node 18 이상이 필요하다.
- 회사 PC는 관리자 권한이 필요해 보통 진행하지 않는다.

### S17. 활용 요령의 설정 조각 (선택 · 항목별로 고른다)

사람용 페이지 `pages/terminal.ko.html`의 「설치 후」 표시 요령이 쓰는 설정이다. 하나씩 묻고, 고른 것만 진행한다. 각 항목은 앞 단계가 끝난 PC에서만 의미가 있다.

**a. yazi를 옆 칸에 바로 열기** (psmux 필요) — `~/.tmux.conf` 끝에 한 줄을 추가하고 다시 읽는다. 이후 `Ctrl+b` → `Tab`이 지금 폴더의 yazi를 오른쪽 칸에 연다. `Tab`은 psmux 기본 바인딩에 없는 키다.

```
bind Tab split-window -h -c "#{pane_current_path}" yazi
```

```powershell
psmux source-file $HOME\.tmux.conf
```

- 완료 조건: psmux 안에서 `Ctrl+b` → `Tab`으로 오른쪽 칸에 yazi가 열리고 `q`로 닫으면 칸도 닫힌다(사용자 확인).
- 되돌리기: 그 한 줄을 지우고 `source-file`.

**b. 프로젝트 화면을 스크립트 한 번에** (psmux 필요) — 예시 `dev.ps1`. 프로젝트 폴더에서 실행하면 세션이 있을 때는 붙기만 한다. **서버 명령(`gradlew bootRun`)은 프로젝트에 맞게 사용자에게 묻고 바꾼다.** 만들 위치도 사용자에게 묻는다.

```powershell
$n = Split-Path -Leaf (Get-Location)
psmux has-session -t $n 2>$null
if ($LASTEXITCODE -ne 0) {
  psmux new-session -d -s $n -n main -c (Get-Location).Path
  psmux split-window -h -p 40 -t $n -c (Get-Location).Path   # 오른쪽 40%
  psmux split-window -v -t $n -c (Get-Location).Path         # 오른쪽 위/아래
  psmux send-keys -t $n 'lazygit' Enter                      # 오른쪽 아래: git
  psmux select-pane -t $n -U
  psmux send-keys -t $n 'gradlew bootRun' Enter              # 오른쪽 위: 서버
  psmux select-pane -t $n -L
  psmux send-keys -t $n 'claude --continue' Enter            # 왼쪽: Claude
}
psmux attach -t $n
```

- 완료 조건: 프로젝트 폴더에서 실행하면 세 칸이 뜨고, 다시 실행하면 붙기만 한다(사용자 확인).
- 되돌리기: 만든 스크립트와 `psmux kill-session -t <폴더 이름>`.

**c. yazi를 닫으면 그 폴더로 이동** — 프로필(S8)의 `function y { yazi @args }` 줄을 아래 함수로 **바꾼다**(프로필 백업 후 — S8과 같이 백업이나 표식이 이미 있으면 만들지 않는다). `q`로 나오면 셸이 마지막에 보던 폴더로 옮겨 간다. 옮기지 않고 나갈 때는 `Q`.

```powershell
function y {
  $tmp = (New-TemporaryFile).FullName
  yazi $args --cwd-file="$tmp"
  $cwd = Get-Content -Path $tmp -Encoding UTF8
  if (-not [String]::IsNullOrEmpty($cwd) -and $cwd -ne $PWD.Path) {
    Set-Location -LiteralPath (Resolve-Path -LiteralPath $cwd).Path
  }
  Remove-Item -Path $tmp
}
```

- 완료 조건: 새 탭에서 `y` → 폴더 이동 → `q` 하면 `Get-Location`이 마지막 폴더다.
- 되돌리기: `$PROFILE.bak-ccguide`로 되돌리거나 원래 한 줄로 바꾼다.

**d. fzf·ripgrep 추가** — `zi`(후보를 골라 폴더 이동), yazi의 `z`(파일 점프), yazi의 `S`(파일 내용 검색)가 살아난다. 개인 PC는 winget, 회사 PC는 S4와 같은 경로 규칙을 따른다.

```powershell
winget install --id junegunn.fzf -e
winget install --id BurntSushi.ripgrep.MSVC -e
```

- 완료 조건: 새 터미널에서 `fzf --version`, `rg --version`이 버전을 출력한다.
- 되돌리기: `winget uninstall --id junegunn.fzf -e`, `winget uninstall --id BurntSushi.ripgrep.MSVC -e`.

**e. Windows Terminal 패널 확대 키** — 패널 확대에는 기본 키가 없다. Windows Terminal `settings.json`의 `actions`에 추가한다(S9 백업이 있으면 그대로 쓴다). 명령 팔레트(`Ctrl+Shift+P` → “Toggle pane zoom”)로도 된다.

```json
{ "command": "togglePaneZoom", "keys": "alt+shift+z" }
```

- 완료 조건: 패널을 나눈 탭에서 `Alt+Shift+Z`로 지금 패널이 확대·복원된다(사용자 확인).
- 되돌리기: 그 항목을 지운다.

**f. psmux 없이 쓰기 — 레이아웃 스크립트 (경로 C 대안)** — psmux를 쓸 수 없는 PC에서 Windows Terminal 패널로 Claude 세션 여러 개를 나란히 띄운다. psmux가 되면 필요 없다. 이 방식은 창을 닫으면 세션도 끝나므로 세션 유지는 agent view(S11)가 맡는다. 같은 폴더에서 세션 둘이 돌면 작업 트리와 git 인덱스를 공유해 미커밋 변경이 섞이므로 `claude --worktree 이름`으로 따로 연다(`.claude/worktrees/이름/`에 `worktree-이름` 브랜치). 단디 PC는 이 자동 이름이 `/resume NNN`으로 찾아지지 않는 점을 알린다(S11).

`%USERPROFILE%\claude-layout.ps1` — **프로젝트 목록(`$Projects`)은 사용자에게 묻고 바꾼다.**

```powershell
# 프로젝트 목록만 고칩니다. Panes: 1, 2, 4. Color: 탭 색(#RRGGBB)
$Projects = @(
  @{ Name = "api-server"; Path = "D:\work\api-server"; Panes = 4; Color = "#2D7FF9" },
  @{ Name = "web-app";    Path = "D:\work\web-app";    Panes = 2; Color = "#E0A030" }
)
$AutoStart = $true   # $false면 claude 없이 PowerShell만

function PaneCmd($proj, $n) {
  if (-not $AutoStart) { return "pwsh" }
  if ($n -le 1) { return "pwsh -NoExit -Command claude" }
  return "pwsh -NoExit -Command claude --worktree $($proj.Name)-$n"
}

$parts = @(); $first = $true
foreach ($p in $Projects) {
  if (-not (Test-Path $p.Path)) { Write-Warning "경로 없음, 건너뜀: $($p.Path)"; continue }
  $d = "-d `"$($p.Path)`""
  $tab = if ($first) { "" } else { "new-tab " }; $first = $false
  $parts += "$tab--tabColor $($p.Color) $d $(PaneCmd $p 1)"
  if ($p.Panes -ge 2) { $parts += "split-pane -V $d $(PaneCmd $p 2)" }
  if ($p.Panes -ge 4) {
    $parts += "split-pane -H $d $(PaneCmd $p 3)"
    $parts += "move-focus left"
    $parts += "split-pane -H $d $(PaneCmd $p 4)"
  }
}
if ($parts.Count -eq 0) { Write-Error "실행할 프로젝트가 없습니다."; exit 1 }
Start-Process wt -ArgumentList ($parts -join " ; ")
```

실행은 터미널에서 `& "$env:USERPROFILE\claude-layout.ps1"`이 기본이다. **바탕화면 바로 가기**를 원하면 새로 만들기 → 바로 가기의 대상에 아래를 넣는다. 이 방식은 `-ExecutionPolicy Bypass`를 쓰므로 §2 게이트 대상이고, 회사 PC에서는 보안 정책에 걸릴 수 있어 권하지 않는다(막히면 위 터미널 실행을 쓴다).

```
pwsh -NoProfile -ExecutionPolicy Bypass -File "%USERPROFILE%\claude-layout.ps1"
```

- 어제 대화를 잇는 법: 첫 패널은 `claude --continue`, 워크트리 패널은 `claude --worktree 이름 --resume`.
- 탭 제목은 Claude가 작업 상태로 덮어쓴다. 프로젝트 구분은 `--tabColor` 색 띠가 안정적이다.
- Windows Terminal 패널 ↔ psmux 대응: 탭=창(`Ctrl+b` `c`) · `Alt+Shift+＋`/`−`=`Ctrl+b` `|`/`-` · `Alt+방향키`=`Ctrl+b` `h j k l` · `Alt+Shift+Z`=`Ctrl+b` `z` · `claude-layout.ps1`=위 b의 `dev.ps1` · 창을 닫으면 끝=창을 닫아도 세션 유지.
- 완료 조건: 스크립트를 실행하면 Windows Terminal이 지정한 탭과 패널로 열리고 경로가 없는 프로젝트는 경고만 남기고 건너뛴다(사용자 확인).
- 되돌리기: 스크립트와 바로 가기를 지운다. 만든 워크트리는 사용자가 결정한다.

**g. (참고) Linux 서버의 tmux 안에서 Claude Code** — psmux가 아니라 Linux 서버의 tmux에서 돌릴 때만 해당한다. Claude Code 공식 문서가 서버의 `~/.tmux.conf`에 아래 네 줄을 권한다. 이 PC의 설정이 아니므로 사용자가 원할 때만 안내한다.

```
set -g allow-passthrough on
set -g focus-events on
set -s extended-keys on
set -as terminal-features 'xterm*:extkeys'
```

## 4. 끝낸 뒤 사용자에게 알린다

설치 뒤 쓰는 법은 사람용 페이지가 담당한다: `https://eleninjaytech.github.io/claude/pages/terminal.ko.html`(영어 `terminal.html`). 새 터미널 탭을 열어 `tm`으로 시작하고, 첫 시도는 소개 페이지의 「사용 요령」을 따라 한다.

## 5. 단디와의 경계 — 겹치거나 어긋나는 곳

| 대상 | 겹침 | 이 문서의 처리 |
| --- | --- | --- |
| `~/.claude/settings.json` 단디 관리 키 `permissions`·`hooks`·`attribution`·`autoMemoryEnabled` | S10·S11·S12·S13이 같은 파일에 키를 합친다 | 이 네 키는 **건드리지 않는다.** 고치기 전 백업(S1), 고친 뒤 S14로 대조. 소리 훅(S10 비프)은 단디 PC에서 넣지 않는다 |
| 이 문서가 합치는 키 | `autoUpdatesChannel`·`preferredNotifChannel`·`teammateMode`·`remoteControlAtStartup`·`env`(Git Bash 경로) — 단디는 이 키들을 정하지 않는다 | 키 단위로만 합친다. 이미 있는 값은 바꾸지 않는다 |
| win-setup(03 §17) | Windows Terminal 기본 프로필·PATH·Git 점검과 같은 영역 | 겹치면 win-setup 진단을 먼저 쓴다(S7). 이 문서는 `$PROFILE`·Windows Terminal 키 바인딩만 다룬다. win-setup은 `$PROFILE`을 건드리지 않는다 |
| lazygit(03 §16 diff 검수 도구) | 같은 도구를 설치한다(S4) | §16이 적용돼 있으면 건너뛴다. 이 문서는 lazygit 설정 파일을 만들지 않는다 |
| browser-check(03 §5) | 겹침 없음 — 브라우저 관찰 규칙이고 터미널과 무관 | 처리 없음 |
| agent-guard(03 §19) | agent view 세션·agent teams 팀원이 동시 에이전트 수를 늘린다. 팀원을 세는지는 미확인 | S11·S12에 N 이하로 두라고 안내. `/agent-guard`로 상태 확인 |
| 02 로스터·03 §22 역할 에이전트 | psmux가 페인마다 `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`을 넣어(S12를 고르지 않아도) agent teams가 켜진다. 02는 켜지 않는다 — 이름 붙은 서브에이전트가 팀원으로 떠 결과가 돌아오지 않는다 | 로스터를 쓰는 작업은 psmux 밖 터미널에서 열라고 안내한다. psmux 쪽에서 끄는 옵션은 미확인(§8) |
| session-board(03 §12) | 백그라운드 세션이 같은 폴더에서 돈다 | S11에서 `/session-board` 안내 |
| 워크트리 번호 규칙(단디 §F-1) | agent view·`--spawn worktree`가 붙이는 자동 이름은 번호가 없다 | `/resume NNN`으로 못 찾는다고 안내(S11·S13) |
| 단디 PreCompact 훅(PowerShell) | `$PROFILE`을 불러오는지 미확인 | 이 문서 블록 앞의 `if ($env:CLAUDECODE) { return }`(S8) |
| 세션 유지 수단 | 단디 01 §D는 멀티플렉서보다 agent view를 먼저 권한 | psmux는 그 위에 얹는 선택으로 둔다. S5 실패 시 경로 C |
| herdr(다른 멀티플렉서) | prefix가 psmux와 같은 `Ctrl+b`다 | 겹쳐 쓰지 않는다. herdr는 별도 문서 `herdr-setup.md`가 맡는 선택지다 |
| 통합 설치(00·`/dropin-apply`) | 이 문서는 기록(`dropin-applied`)을 남기지 않는다 | 독립 문서다. 적용 여부는 사용자가 이 요청으로 판단한다 |

## 6. 막혔을 때

| 이럴 때 | 까닭 | 이렇게 한다 |
| --- | --- | --- |
| `ll`, `z`, `tm`이 없다고 나옴 | 설치 전에 연 탭이거나 PowerShell 7이 아닌 탭(5.1·cmd·VS Code 확장 콘솔) | 새 PowerShell 7 탭을 연다. `$PSVersionTable.PSVersion.Major`가 7인지 본다 |
| `psmux`, `eza` 명령을 못 찾음 | 설치 전에 연 창이라 PATH가 아직 반영 안 됨 | 터미널을 완전히 닫고 다시 연다 |
| psmux 키가 안 먹음 | `Ctrl+b`와 다음 키를 함께 눌렀거나 한글 입력 상태 | `Ctrl+b`를 뗀 뒤 상태 줄 왼쪽에 빨간 PREFIX가 보이면 다음 키를 누른다. `한/영`으로 영문으로 바꾼다 |
| 창을 닫았더니 작업이 사라진 것 같음 | 사라지지 않았음. 창을 닫으면 detach로 처리됨 | 새 터미널에서 `psmux ls` → `psmux attach -t 이름` |
| psmux 안에서 `psmux`를 쳤더니 경고만 나옴 | psmux는 자기 안에 중첩 실행되지 않게 막음(tmux와 같음) | 새 세션은 `Ctrl+b` → `:` 다음 `new-session` |
| `.tmux.conf`를 고쳤는데 그대로임 | 이미 떠 있는 세션은 설정을 다시 읽지 않음 | `psmux source-file $HOME\.tmux.conf` |
| 칸 크기 조절 키(`Ctrl+b` → `Ctrl+↑↓`)가 안 먹음 | Windows Terminal이 `Ctrl+↑↓`를 명령 이동으로 먼저 가져감 | 경계선을 마우스로 끌거나 `Ctrl+b` → `Alt+방향키`(5칸씩) |
| 복사 모드에서 `v`를 눌러도 선택이 안 됨 | psmux(tmux)의 `v`는 사각형 선택 전환 | 선택 시작은 `Space`, 줄 선택은 `V` |
| vim에서 `Ctrl+V`가 안 먹음 | Windows Terminal이 먼저 붙여넣기로 가로챔 | Windows Terminal 설정에서 `Ctrl+V` 붙여넣기를 지운다. 붙여넣기는 `Ctrl+Shift+V`나 오른쪽 클릭으로 |
| 전체 화면 프로그램 안에서 휠이 안 먹음 | 프로그램이 마우스를 요청하지 않으면 휠을 보내지 않음(tmux와 같음) | 프로그램 쪽 마우스 설정을 켠다. 예: vim `:set mouse=a` |
| 명령이 끝나면 칸이 바로 닫혀 오류를 못 봄 | 기본 동작 | `set -g remain-on-exit on`. 다시 실행은 `respawn-pane -k` |
| `display-message -p`, `list-*` 결과가 비거나 멈춤 | localhost 트래픽을 걸러 내는 보안·광고 차단 프로그램이 응답을 막음 | 해당 프로그램에서 `psmux.exe`를 예외로 두도록 사용자에게 안내한다(§2: Claude가 대신 설정하지 않는다) |
| psmux가 갑자기 실행 거부됨 | 보안 프로그램 정책이 바뀜 | psmux는 접고 agent view(`ca`)와 Windows Terminal 패널로 쓴다(경로 C) |
| 원인을 모르는 psmux 오류·충돌 | — | `%USERPROFILE%\.psmux\`의 `server-startup.log`, `config-warnings.log`, `crash.log`를 본다 |
| 팀원(agent teams)이 칸으로 안 뜨고 안 보이게 돎 | agent view(`←`)를 다녀와 플래그가 빠졌거나, 모델(주로 Opus)이 worktree 방식을 고름. `-p` 모드에서는 칸이 생기지 않음 | `~/.claude/settings.json`에 `"teammateMode": "tmux"`. “팀원으로 나눠 줘”라고 다시 말한다 |
| `Ctrl+↑`로 명령 이동이 안 됨 | 출력이 화면 한 장 안에 다 들어가 스크롤할 곳이 없음. 또는 PowerShell 7 탭이 아니거나 다른 도구(oh-my-posh 등)가 prompt를 덮어씀 | `1..200`으로 출력을 길게 만든 뒤 다시 해 본다. 그래도 안 되면 프로필 끝에서 prompt를 덮는 줄이 있는지 본다 |
| Windows Terminal 설정 값이 바뀌거나 사라짐 | Windows Terminal이 실행 중에 `settings.json`을 다시 씀 | 저장한 뒤 파일을 다시 열어 확인한다. 가능하면 설정 화면(`Ctrl+,`)에서 바꾼다 |
| 로그인해도 터미널이 안 뜨고 ``Win+` `` 가 안 됨 | Windows 시작 앱에서 터미널이 꺼져 있음 | 작업 관리자 → 시작 앱에서 터미널을 “사용”으로 바꾼다. 회사 정책으로 막혔으면 터미널을 먼저 직접 연다 |
| yazi 미리보기·열기가 이상함 | 파일 형식을 판별하는 `file` 명령이 PATH에 없음(추정, **미확인**) | 사용자 환경 변수 `YAZI_FILE_ONE`을 `C:\Program Files\Git\usr\bin\file.exe`로 지정한다 |

**회사 PC에서 안 되는 것**

| 기능 | 이유 | 대신 쓰는 것 |
| --- | --- | --- |
| SSH 접속 대상 | OpenSSH Server 설치에 관리자 권한 필요 | Remote Control, RDP |
| Claude Code 샌드박스 | WSL2에서만 동작 | 권한 모드를 기본값으로 두고 승인하며 사용 |
| 프로필 기반 별칭, `z` | 실행 정책이 강제된 경우 | .cmd 파일 별칭. `z`는 포기 |
| Bash 도구, Monitor 도구 | Git for Windows를 설치할 수 없는 경우 | PowerShell 도구만 사용 |

## 7. 되돌리기

적용 전 상태로 돌린다. **지우기 전에 파일 내용을 사용자에게 보여 주고 승인받는다.** 프로필과 `.tmux.conf`는 백업 `.bak-ccguide`가 있으면 그것으로 되돌리고, 이 문서가 새로 만들었다는 표식 `.new-ccguide`가 있을 때만 지운다. 둘 다 없으면 건드리지 않는다. 되돌리거나 지우기 전의 파일은 `.before-restore`로 남는다. 표식을 남기기 전 판(2026-12-23 이전)으로 설치했다면 이 문서가 만든 파일도 표식이 없어 남으므로, 내용을 보여 주고 지울지 묻는다.

```powershell
# Windows Terminal 설정 (S9에서 만든 백업)
$wt = "$env:LOCALAPPDATA\Packages\Microsoft.WindowsTerminal_8wekyb3d8bbwe\LocalState"
if (Test-Path "$wt\settings.json.bak-ccguide") {
  Copy-Item "$wt\settings.json" "$wt\settings.json.before-restore"   # S9 뒤에 더한 프로필·색상은 이 사본에서 옮긴다
  Copy-Item "$wt\settings.json.bak-ccguide" "$wt\settings.json" -Force
}

# PowerShell 프로필과 psmux 설정 (백업이 있으면 복원, 이 문서가 만든 표식이 있으면 삭제, 둘 다 없으면 그대로)
foreach ($f in $PROFILE, "$HOME\.tmux.conf") {
  if (-not (Test-Path $f)) { continue }
  if (Test-Path "$f.bak-ccguide") { Copy-Item $f "$f.before-restore"; Copy-Item "$f.bak-ccguide" $f -Force }
  elseif (Test-Path "$f.new-ccguide") { Copy-Item $f "$f.before-restore"; Remove-Item $f, "$f.new-ccguide" }
  else { "그대로 둠(이 문서가 만든 기록 없음): $f" }
}

# winget으로 설치한 도구
winget uninstall --id marlocarlo.psmux -e
winget uninstall --id sxyazi.yazi -e
winget uninstall --id ajeetdsouza.zoxide -e
winget uninstall --id eza-community.eza -e
winget uninstall --id JesseDuffield.lazygit -e   # 원래 쓰던 것이면 빼고
```

- **도구**: Scoop(경로 A)으로 설치했으면 `scoop uninstall psmux yazi zoxide eza lazygit`, zip(경로 B)이면 `%LOCALAPPDATA%\Programs\cli`에서 이 문서가 넣은 실행 파일과 .cmd 별칭만 지우고, 폴더가 비었을 때만 폴더와 사용자 PATH의 그 경로를 뺀다. 설치 전부터 있던 도구는 지우지 않는다.
- **프로필**: S8에서 `if ($env:CLAUDECODE) { return }`를 넣었다면 그 줄도 함께 지운다.
- **`~/.claude/settings.json`**(단디 PC든 아니든 같다): **파일 전체를 백업으로 덮지 않는다.** 백업 뒤에 바뀐 권한·훅·플러그인 설정이 사라진다. `Copy-Item $HOME\.claude\settings.json $HOME\.claude\settings.json.before-restore`로 지금 파일의 사본을 남긴 뒤, 이 문서에서 더한 키(`autoUpdatesChannel`, `remoteControlAtStartup`, `teammateMode`, `preferredNotifChannel`, `env`의 Git Bash 경로, 단디 없는 PC에서 넣은 Notification 비프 훅)만 다룬다.
  - `.bak-ccguide`에 없던 키는 지운다. 있던 키는 `.bak-ccguide`의 값으로 되돌린다.
  - 지금 값이 이 문서가 넣은 값과 다르면 나중에 사용자가 바꾼 것이므로 그대로 두고 알린다.
  - 끝나면 이번 실행 사본(`settings.json.run-ccguide-*`)은 사용자에게 알리고 지운다.
- **원격**(S13): Remote Control은 `/rc`를 끄고 `remoteControlAtStartup` 키를 지운다. 방법 1-1을 썼다면 Windows Terminal 창 `rc`의 탭을 각각 Ctrl+C로 끝내고, 시작프로그램 폴더(`shell:startup`)의 `Claude RC 서버.lnk`, 바탕화면의 `Claude RC 선택.lnk`, `~/.claude/rc-servers.ps1`을 지운 뒤(예전 구성으로 돌아가려면 지우는 대신 백업 `rc-servers.ps1.bak-<날짜>`와 `~/.claude/rc-lnk-backup/`의 바로 가기를 되돌린다), 각 폴더에 남아 있는 `.claude/worktrees/` 워크트리·브랜치는 병합 여부를 확인하고 사용자가 정리한다. OpenSSH Server를 깔았다면 관리자 PowerShell에서 `Stop-Service sshd; Set-Service -Name sshd -StartupType Disabled`로 멈추고, 기본 셸을 S13에서 적어 둔 값으로 되돌리며(없던 것이면 `Remove-ItemProperty -Path "HKLM:\SOFTWARE\OpenSSH" -Name DefaultShell`), `administrators_authorized_keys`에 넣은 키를 사용자가 지운다. 서버를 제거하려면 `Remove-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0`(이 되돌리기 명령은 문서 본문과 대조하지 못했다 — 미확인).
- **Claude Code·Git·WSL**: 이 문서는 지우지 않는다.

## 8. 미확인 목록 — 마지막 보고에 그대로 싣는다

- RDP 연결 끊기·로그아웃 때 psmux 세션이 유지되는지
- TPM(tmux 플러그인 관리자) 호환
- agent-guard가 agent teams 팀원을 서브에이전트로 세는지
- psmux가 `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`을 넣지 않게 하는 옵션
- quakeMode 키 문자열 ``win+` ``
- 경로 B의 lazygit zip 패턴
- 단디 훅이 PowerShell 프로필을 불러오는지
- S13 SSH 명령의 Microsoft 문서 대조(되돌리기 명령 포함)
- S13 방법 1-1: 앱에서 세션을 `삭제`한 뒤의 복구 여부, 4시간 조건이 보관한 세션에도 적용되는지, `--session-id`를 워크트리 폴더에서 실행하면 되살린 세션이 그 워크트리에서 열리는지(동작 확인은 PC 1대·Claude Code 2.1.335, 2026-12-03 · 선택 메뉴와 `same-dir` 항목은 같은 PC·Claude Code 2.1.337, 2026-12-06 — 메뉴·인수 경로는 `-DryRun`으로, 실제로 띄우는 경로는 개정 전 스크립트로 확인했다)
- psmux 안에서 `Ctrl+↑` 명령 이동
- `CLAUDE_CODE_GIT_BASH_PATH` 환경 변수 이름
- yazi의 `YAZI_FILE_ONE` 필요 여부
- 원본 문서의 사실(psmux·agent teams 동작)은 2026-11-24 기준이며 이 문서를 만들면서 다시 대조하지 않았다

## 9. 근거

- psmux 공식 문서: [저장소](https://github.com/psmux/psmux) · [keybindings](https://github.com/psmux/psmux/blob/master/docs/keybindings.md) · [configuration](https://github.com/psmux/psmux/blob/master/docs/configuration.md) · [claude-code](https://github.com/psmux/psmux/blob/master/docs/claude-code.md) · [mouse-ssh](https://github.com/psmux/psmux/blob/master/docs/mouse-ssh.md) · [faq](https://github.com/psmux/psmux/blob/master/docs/faq.md) · [plugins](https://github.com/psmux/psmux/blob/master/docs/plugins.md)
- Claude Code 공식 문서: [Configure your terminal](https://code.claude.com/docs/en/terminal-config) · [Agent teams](https://code.claude.com/docs/en/agent-teams) · [Worktrees](https://code.claude.com/docs/en/worktrees) · [Remote Control](https://code.claude.com/docs/en/remote-control) · [Hooks](https://code.claude.com/docs/en/hooks) · [Advanced setup](https://code.claude.com/docs/en/setup)
- Windows Terminal 문서: [Command line arguments](https://learn.microsoft.com/windows/terminal/command-line-arguments) · [Advanced profile settings](https://learn.microsoft.com/windows/terminal/customize-settings/profile-advanced)
