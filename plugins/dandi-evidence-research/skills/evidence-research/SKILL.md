---
name: evidence-research
description: 주제와 무관하게 여러 후보를 필터로 판정하는 근거 기반 조사를 처음부터 끝까지 진행한다 — 스무고개식 질문으로 목표·제약·후보 필터를 정리하고(intake), 조사 규칙·근거 장부·단계 지시문·검증 지시문을 갖춘 조사 폴더를 만들고(scaffold), 단계·묶음마다 조사·검증·수정을 서로 다른 서브에이전트로 돌리고(run·verify), 인계 문서와 결과 페이지를 만든다(report). 근거 기반 조사, 후보 비교 조사, 조사 프로젝트 만들기, 근거 장부, 조사 검증, 후보 채점, 조사 인계를 말할 때 쓴다. 여러 출처를 모아 서술형 보고서 한 편을 쓰는 조사는 deep-research 몫이다.
argument-hint: "[intake | scaffold | run <단계|묶음> | verify <결과 문서> | report]"
disable-model-invocation: true
---

# evidence-research — 근거 기반 후보 조사

여러 후보를 정리본의 **필터로 판정**하고, 모든 수치에 근거 ID를 붙이며, 조사한 에이전트와 다른 에이전트가 URL을 다시 열어 검증하는 조사를 진행한다. 여러 출처를 모아 서술형 보고서 한 편을 쓰는 일은 이 스킬이 아니라 deep-research 몫이다.

| 인수 | 하는 일 | 쓰는 파일 |
|---|---|---|
| (없음) | 현재 폴더 상태를 읽고 다음 모드를 제안한다. 아무것도 쓰지 않는다 | — |
| `intake` | 메모 정리 → 시작 질문(수집 방식 포함) → 스무고개 4문항 라운드(라운드마다 모순·위험 지적) → 핵심 변수 예상 → 정리본 → 조사 목록 → 외부 후보 목록 검토·묶음 | `docs/00_brief.md`, `data/candidates.md` |
| `scaffold` | 정리본으로 조사 폴더의 나머지를 만든다 | `CLAUDE.md`, `README.md`, `prompts/*`, `results/FINAL_HANDOFF.md`, 빈 `evidence/` |
| `run <단계\|묶음>` | 조사·검증·수정을 서로 다른 서브에이전트로 돌린다 | `evidence/*`, `results/*` |
| `verify <결과 문서>` | 결과 문서 하나를 검증 에이전트로 다시 검증한다(수정은 승인 뒤) | `results/verify_*.md` |
| `report` | 인계 문서를 마무리하고 결과 페이지를 만든다 | `results/FINAL_HANDOFF.md`, 결과 페이지 |

## 지키는 것
- 메인 세션에서만 돈다. AskUserQuestion은 서브에이전트에서 쓸 수 없다.
- 파일을 쓰기 전에 쓸 파일 목록을 보이고 승인받는다.
- 조사 폴더 밖 파일을 고치지 않는다. 예외는 사용자 할일 기록 규칙(`references/run.md` 10절)이 정한 파일뿐이다.
- 가입·결제·게시·메시지 발송처럼 밖에 영향을 주는 행동을 하지 않는다. 비용이 드는 행동은 "승인 필요"로 적는다.
- 수집 방식(curl 원문·PDF 텍스트 추출) 인정 여부를 사용자 대신 정하지 않는다.
- 법·세무를 단정하지 않는다.
- 커밋하지 않는다.
- 산출물 언어: 대상 `CLAUDE.md` 맨 아래 드롭인 적용 기록에 산출물 언어가 적혀 있으면 그것을, 없으면 사용자와 대화하는 언어를 쓴다(템플릿은 한국어 — 다른 언어면 쓰면서 옮긴다).

## 상태 판정 (인수 없음)
현재 폴더를 읽고 아래 표에서 처음 맞는 행의 명령을 한 줄로 제안한다. 판정 근거(어느 파일을 봤는지)를 함께 적는다.

| 상태 | 다음 |
|---|---|
| `docs/00_brief.md` 없음 | `/dandi-evidence-research:evidence-research intake` |
| brief 있고 `prompts/verify.md` 없음 | `/dandi-evidence-research:evidence-research scaffold` |
| `results/FINAL_HANDOFF.md` §1 상태 표에 `대기`·`진행 중` 단계가 있음 | `/dandi-evidence-research:evidence-research run <그 단계>` |
| 모든 단계 `완료`이고 handoff 머리의 결과 페이지 칸이 `(report에서 채움`으로 시작하거나 비었음 | `/dandi-evidence-research:evidence-research report` |
| 그 밖 | 조사가 끝났다고 알리고 handoff §7을 보인다 |

## intake
`references/intake.md`를 읽고 그대로 한다.

## scaffold
전제: `docs/00_brief.md`가 있고 §5 수집 방식·§7 단계 표·§8 필터·§9 판정 규칙이 채워져 있다. 비었으면 멈추고 `intake`를 안내한다.

| 템플릿(이 스킬 폴더 `templates/`) | 만들 곳(조사 폴더) |
|---|---|
| `claude-md.md` | `CLAUDE.md` |
| `README.md` | `README.md` |
| `candidates.md` | `data/candidates.md` — intake가 이미 만들었으면 건너뛴다 |
| `stage.md` | `prompts/stage<N>_<slug>.md` — brief §7 단계 표의 단계마다 하나(`score` 행 제외) |
| `score.md` | `prompts/stage<N>_score.md` — brief §7의 마지막 행 |
| `verify.md` | `prompts/verify.md` |
| `handoff.md` | `results/FINAL_HANDOFF.md` — §1 상태 표를 brief §7 단계마다 `대기`로 채운다 |
| (없음) | 빈 `evidence/` 폴더 |

1. 만들 파일 목록을 보이고 승인받는다. 이미 있는 파일은 덮지 않는다 — 파일마다 `건너뛰기`/`덮어쓰기`를 묻는다.
2. 템플릿의 자리표시는 세 가지다. `<…>`(실행 때 정하는 대상·접두어)와 `(run에서 채움)`·`(report에서 채움)`은 **그대로 둔다**. `{{…}}`만 지금 brief에서 채운다. brief에 값이 없으면 지어내지 말고 `미정 — brief §12에 추가`로 적고, brief §12에 그 항목을 더한 뒤 사용자에게 알린다.
3. **판정 규칙 사본**: brief §9의 표와 그 아래 공통 규칙 줄을 `<!-- 판정 규칙 사본: docs/00_brief.md §9 — 고치면 brief부터 -->`와 `<!-- /판정 규칙 사본 -->` 사이에 **글자 그대로** 넣는다. 대상은 모든 `prompts/stage*.md`와 `prompts/verify.md`다.
4. 끝나면 만든 파일에서 `{{`를 찾아 0건인지 확인하고, 만든 파일 목록과 다음 명령(`/dandi-evidence-research:evidence-research run`)을 보고한다.

## run · verify
`references/run.md`를 읽고 그대로 한다.

## report
`references/report.md`를 읽고 그대로 한다.

## 연동 (있으면 쓰고, 없으면 건너뛴다)
- `kr-ui-guide` — 결과 페이지의 색·대비·터치 영역·폰트(`references/report.md` 4절).
- agent-guard — 세션 시작 때 알려 준 동시 서브에이전트 상한(`references/run.md` 0절).
- 사용자 할일 기록 규칙 — 날짜가 걸린 발견을 기록(`references/run.md` 10절).
- `/wrap` — 조사 폴더가 `docs/PROGRESS.md` 기록 체계를 쓰면 마감 때 안내한다.
