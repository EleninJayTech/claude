# role-agents — 역할별 기본값 · 합본 · 02 로스터 겹침

- 생성기(`scripts/role-agents.mjs`)가 이 파일의 세 표를 읽는다. 표 머리와 열 순서를 바꾸지 않는다. 언어 공용이다(값이 코드라서).
- 기본값은 agent-tune `references/criteria.md` §4와 같은 축이다(판단=opus/high, 실행·문서=sonnet/medium). 값을 바꾸면 그 축에 비춰 근거를 적는다.
- `프로필=절약`이면 생성기가 opus를 sonnet으로 내린다. effort는 그대로 둔다(effort는 프로필로 갈리지 않는다).
- `preload`의 스킬은 대상 PC에 그 스킬이 설치돼 있고 자동 호출이 허용될 때만 `skills:`에 들어간다.

## 역할 기본값

| ID | kind | model | effort | color | code | preload |
| --- | --- | --- | --- | --- | --- | --- |
| MGT-EXEC | 판단 | opus | high | purple | no | — |
| MGT-BIZ | 판단 | opus | high | purple | no | — |
| PLN-STR | 판단 | opus | high | orange | no | — |
| PLN-OPS | 문서 | sonnet | medium | orange | no | browser-check |
| PLN-PM | 판단 | opus | high | orange | no | — |
| DSN-UX | 판단 | opus | high | pink | no | browser-check, kr-ui-guide |
| DSN-UI | 문서 | sonnet | medium | pink | no | browser-check, kr-ui-guide |
| DSN-BX | 문서 | sonnet | medium | pink | no | — |
| DEV-FE | 실행 | sonnet | medium | blue | yes | browser-check, kr-ui-guide |
| DEV-BE | 실행 | sonnet | medium | blue | yes | — |
| DEV-MOB | 실행 | sonnet | medium | blue | yes | browser-check |
| DEV-INF | 실행 | sonnet | medium | blue | yes | — |
| DEV-DATA | 실행 | sonnet | medium | blue | yes | — |
| DEV-AI | 실행 | sonnet | medium | blue | yes | — |
| DEV-SEC | 판단 | opus | high | blue | no | — |
| QA-FUNC | 문서 | sonnet | medium | green | no | browser-check |
| QA-INT | 판단 | opus | high | green | no | browser-check |
| QA-AUTO | 실행 | sonnet | medium | green | yes | — |
| OPS-SVC | 문서 | sonnet | medium | yellow | no | — |
| OPS-CS | 문서 | sonnet | medium | yellow | no | — |
| GRW-MKT | 문서 | sonnet | medium | cyan | no | — |
| GRW-SALES | 문서 | sonnet | medium | cyan | no | — |
| GRW-DA | 문서 | sonnet | medium | cyan | no | — |
| SUP-HR | 문서 | sonnet | medium | red | no | — |
| SUP-FIN | 문서 | sonnet | medium | red | no | — |
| SUP-LEGAL | 문서 | sonnet | medium | red | no | — |
| SUP-GA | 문서 | sonnet | medium | red | no | — |

## 규모별 합본 (소규모만)

선택한 소분류 중 같은 줄에 2개 이상 들어간 것만 합친다. 합본의 model·effort는 구성원 중 가장 높은 값, code는 하나라도 yes면 yes다.

| 합본 이름 | 구성 ID | 표시 이름(ko) | 표시 이름(en) | 근거 |
| --- | --- | --- | --- | --- |
| pln | PLN-STR, PLN-OPS, PLN-PM | 기획 | Planning | 분류 체계 §6 — 기획 = PM 1명 |
| dsn-product | DSN-UX, DSN-UI | 프로덕트 디자인 | Product design | 분류 체계 §6 — 디자인 1명(UX+UI) |
| dev-fullstack | DEV-FE, DEV-BE, DEV-INF | 풀스택 개발 | Full-stack development | 분류 체계 §6 — 풀스택 위주, 인프라는 백엔드 겸임 |
| qa | QA-FUNC, QA-INT, QA-AUTO | QA | QA | 분류 체계 §6 — QA는 겸임(역할은 한 에이전트로 남긴다) |

## 02 로스터 겹침

02 로스터 에이전트가 대상에 있으면 미리 보기에서 알린다(막지 않는다).

| 02 에이전트 | 겹치는 ID | 구분 |
| --- | --- | --- |
| spec-writer | PLN-STR | spec-writer는 구현 스펙 확정, PLN-STR은 신규 기능 기획서(PRD) |
| implementer | DEV-FE, DEV-BE, DEV-MOB | implementer는 스펙이 있는 정형 구현, DEV-*는 영역별 구현 |
| parity-tester | QA-FUNC, QA-AUTO | parity-tester는 원본과 결과 대조, QA는 명세 대비 기능 확인 |
| reviewer | DEV-SEC, QA-INT | reviewer는 변경 리뷰, DEV-SEC은 보안 점검, QA-INT는 출시 판정 |
| triage | PLN-PM | triage는 작업 난이도 분류, PLN-PM은 백로그·일정 우선순위 |
