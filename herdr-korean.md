# herdr 한국어 환경 안내 (Windows)

> herdr 0.9.5 · Windows 11 + Windows Terminal + PowerShell 7 · 한국어 입력기 사용자 대상 · 공식 문서와 대조한 날 2026-12-11
> herdr 설치는 [`herdr-setup.md`](herdr-setup.md)를 Claude Code에 읽혀 진행한다. 이 안내서는 설치한 뒤 화면과 키를 한국어 환경에 맞추는 추천 구성을 설명한다. 단디 통합 설치에 들어가지 않는 참고 문서다.
> **실제 PC에 적용해 보지는 않았다.** 설정 이름과 값은 공식 문서로 확인했지만, 화면이 어떻게 보이는지는 적용한 뒤 직접 확인해야 한다.

## 왜 따로 맞추나

- **한글은 한 글자가 두 칸이다.** 사이드바처럼 폭이 정해진 곳에서 워크스페이스 이름이 영어보다 빨리 잘린다.
- **한글 입력 상태에서는 단축키가 빗나간다.** `Ctrl+b` 다음에 누른 `h`가 `ㅗ`로 들어가 칸 이동이 되지 않는다.
- **원격 데스크톱에서는 색 대비가 줄어든다.** 칸과 칸의 경계가 잘 보이지 않을 수 있다.

아래 값은 이 세 가지에서 나왔다. 「한국 사용자가 선호하는 색」 같은 근거는 없다 — 테마와 색은 취향이니 바꿔도 된다.

## 추천 구성 한눈에

| 항목 | 설정 | 기본값 | 바꾸는 이유 | 적용 단계 |
| --- | --- | --- | --- | --- |
| 테마 | `theme.name = "tokyo-night"` | `catppuccin` | 취향. 어두운 배경에서 사이드바와 칸이 잘 갈리는 쪽을 골랐다 | H8 |
| 사이드바 색 | `theme.custom`의 `sidebar_bg`·`active_row_bg`·`selection_bg` | 테마 색 | 사이드바 바탕, 지금 쓰는 줄, 고르는 중인 줄을 서로 구분한다 | H8 |
| 사이드바 폭 | `ui.sidebar_width = 28` | `26` | 한글 이름이 두 칸씩 차지해 두 칸 넓혔다 | H8 |
| 칸 경계선 | `ui.pane_borders = "always"` | `auto`(칸을 나눴을 때만) | 원격 데스크톱에서도 칸이 구분되게 | H8 |
| 칸 이동 키 | `Ctrl+b` → `h/j/k/l`에 더해 `Ctrl+Alt+h/j/k/l` | `Ctrl+b` → `h/j/k/l`만 | prefix 없이 바로 옮긴다. 원래 키도 그대로 쓴다 | H8 |
| prefix 동안 영문 입력 | `experimental.switch_ascii_input_source_in_prefix = true` | `false` | `Ctrl+b`를 누르는 동안만 입력기를 영문으로 돌렸다가 되돌린다. Windows에서는 한국어 입력기에서만 동작하는 실험 기능이다 | H4 |
| 조합창 위치 | `ui.host_cursor = "native"` | `auto` | 한글 조합 글자가 입력 위치에 뜨게 한다. 커서가 튀면 `"drawn"`으로 바꿔 비교한다 | H4 |
| 상태 표시 | `ui.status_indicators = "symbols"` | `dots` | 세션 상태를 색뿐 아니라 모양으로도 구분한다 | H4 |

「적용 단계」는 `herdr-setup.md`의 단계 이름이다. H4(기본 설정)는 설치 때 기본으로 고르는 단계이고, H8(한국어 화면 구성)은 따로 골라야 하는 선택 단계다.

## 적용하는 법

**Claude Code에 맡길 때** — 아래 한 문장을 그대로 붙여 넣는다. Claude가 기존 설정을 백업하고, 이미 다른 값을 넣어 둔 항목은 바꾸지 않고 알려 준다.

```text
https://raw.githubusercontent.com/EleninJayTech/claude/main/herdr-setup.md 를 읽고 herdr 한국어 화면 구성(H8)을 적용해 줘
```

**직접 넣을 때**

1. `%APPDATA%\herdr\config.toml`을 복사해 백업한다. 파일이 없으면 `herdr --default-config`의 출력을 그 경로에 저장해 시작한다.
2. 아래 조각을 합친다. **같은 절(`[ui]` 등)이 이미 있으면 절 제목을 다시 쓰지 말고 그 절 아래에 줄만 넣는다.** 같은 절이나 같은 항목이 두 번 나오면 설정을 읽지 못한다.
3. `herdr server reload-config`를 실행하거나 herdr 안에서 `Ctrl+b` → `Shift+r`을 누른다.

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
host_cursor = "native"
status_indicators = "symbols"

[keys]
focus_pane_left = ["prefix+h", "ctrl+alt+h"]
focus_pane_down = ["prefix+j", "ctrl+alt+j"]
focus_pane_up = ["prefix+k", "ctrl+alt+k"]
focus_pane_right = ["prefix+l", "ctrl+alt+l"]

[experimental]
switch_ascii_input_source_in_prefix = true
```

## 넣지 않은 설정

- `experimental.reveal_hidden_cursor_for_cjk_ime` — 공식 문서가 macOS 입력기 기준으로 설명한다. Windows에서는 넣지 않았다.
- 기본값과 같은 값(`ui.sidebar_max_width = 36`, `ui.accent = "cyan"` 등)은 적지 않았다.

## 더 바꿔 볼 수 있는 것

| 설정 | 고를 수 있는 값 | 기본값 |
| --- | --- | --- |
| `ui.tab_bar_position` | `top`, `bottom` | `top` |
| `ui.pane_gaps` | `true`, `false` | `true` |
| `ui.pane_scrollbars` | `true`, `false` | `true` |
| `ui.sidebar_collapsed_mode` | `compact`, `hidden` | `compact` |
| `theme.auto_switch` + `theme.dark_name` / `theme.light_name` | 터미널의 밝은·어두운 모드에 맞춰 테마를 바꾼다 | `false` |

테마 이름 중 공식 문서에 나오는 것은 `catppuccin`, `catppuccin-latte`, `tokyo-night`, `tokyo-night-day`, `gruvbox`, `gruvbox-light`, `terminal`(Windows Terminal 색을 그대로 따름)이다. 전체 목록은 herdr 설정 화면에서 본다.

## Windows Terminal 글꼴 (안내만)

herdr 테마는 herdr 화면의 색만 바꾼다. 칸 안 글자 모양과 한글 폭은 Windows Terminal 글꼴이 정한다. 줄이 어긋나지 않게 하려면 코딩용으로 만든 한글 고정폭 글꼴을 쓴다. 예: **D2Coding**(네이버 · SIL Open Font License 1.1 — 무료, 업무용 사용 가능, 글꼴 파일만 따로 파는 것은 금지).

이 안내서와 `herdr-setup.md`는 글꼴을 설치하지 않는다. [공식 저장소 릴리스](https://github.com/naver/d2-coding-font/releases)에서 받아 직접 설치한 뒤, Windows Terminal 설정 → 해당 프로필 → 모양 → 글꼴에서 고른다. `settings.json`으로 넣는다면 그 프로필에:

```json
"font": { "face": "D2Coding", "size": 12, "features": { "cv01": 1 } }
```

`cv01`은 숫자 0 가운데에 점을 넣어 영문 O와 구분한다(D2Coding 1.4.0부터). 줄 간격 설정은 Microsoft 문서에서 이름을 확인하지 못해 넣지 않았다.

## 알려진 문제 (2026-12-11 기준 모두 미해결)

| 이슈 | 증상 | 해 볼 것 |
| --- | --- | --- |
| [#5917](https://github.com/herdrdev/herdr/issues/5917) | 한글을 조합하는 중에 다른 칸을 클릭하면 조합 중인 글자가 그 칸에 들어간다 | 조합을 끝낸 뒤(스페이스·Enter) 칸을 옮긴다 |
| [#6087](https://github.com/herdrdev/herdr/issues/6087) | 관리자가 아닌 계정에서 herdr 서버가 뜨지 않는다 | 해결을 기다린다. 이 PC에서 막히면 psmux를 쓴다 |
| [#5975](https://github.com/herdrdev/herdr/issues/5975) | Claude Code 칸에서 이미지를 `Ctrl+V`로 붙여 넣을 수 없다 | 이미지를 파일로 저장하고 경로를 붙여 넣는다 |
| [#5999](https://github.com/herdrdev/herdr/issues/5999) | 칸을 두 번 나누면 첫 칸의 화면이 잘려 보인다 | 창 크기를 한 번 바꾸면 다시 그려지는지 본다 |
| [#5967](https://github.com/herdrdev/herdr/issues/5967) | 셸 프롬프트에 깨진 글자가 섞인다(Ghostty Windows판에서 보고) | Windows Terminal에서 쓴다 |
| [#6330](https://github.com/herdrdev/herdr/issues/6330) | herdr를 닫은 뒤 PowerShell 프롬프트에 마우스 입력이 글자로 찍힌다 | 그 탭을 닫고 새 탭을 연다 |

지금 상태는 각 이슈 링크에서 확인한다. 「해 볼 것」은 공식 해결책이 아니라 임시 방편이다.

## 적용한 뒤 확인할 것

- [ ] 한글 입력 상태에서 `Ctrl+b` → `h/j/k/l`로 칸이 옮겨지는가
- [ ] `Ctrl+Alt+h/j/k/l`로 칸이 옮겨지는가 — 안 되면 Windows Terminal이 그 조합을 먼저 가져간 것이다. Windows Terminal 쪽 키를 풀거나, 설정에서 `"ctrl+alt+…"` 쪽을 지우고 `Ctrl+b` 키만 쓴다
- [ ] 한글 이름 폴더를 워크스페이스로 열었을 때 사이드바 테두리가 밀리거나 글자가 겹치지 않는가 — 잘리면 `ui.sidebar_width`를 더 올린다(최대 `ui.sidebar_max_width`, 기본 36)
- [ ] 원격 데스크톱으로 접속한 화면에서 사이드바와 칸 경계가 보이는가

## 되돌리기

- Claude Code로 적용했다면 `%APPDATA%\herdr\config.toml.bak-herdr-ko` 백업이 있다. 이 파일로 `config.toml`을 덮고 `herdr server reload-config`를 실행한다.
- 직접 넣었다면 넣은 줄을 지우거나 처음에 만든 백업으로 되돌린다.

## 참고한 곳 (2026-12-11 확인)

- herdr 공식 문서: [Configuration](https://herdr.dev/tui/docs/configuration/) · [Config reference](https://herdr.dev/tui/docs/config-reference/) · [Windows 이슈 목록](https://github.com/herdrdev/herdr/labels/windows)
- Windows Terminal: [프로필 모양 설정](https://learn.microsoft.com/windows/terminal/customize-settings/profile-appearance)
- D2Coding: [저장소](https://github.com/naver/d2-coding-font) · [라이선스(OFL 1.1)](https://github.com/naver/d2-coding-font/blob/master/OFL.txt)

---

단디(Dandi) · herdr 한국어 환경 안내 · 2026-12-11 · 설치 항목이 아닌 참고 문서다. 설치는 `herdr-setup.md`가 맡는다.
