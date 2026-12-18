# Maestro 변환 규칙

## 구성
- `appId` 는 플로우 머리에 `appId: ${APP_ID}` 로만 쓴다. 값(PROJECT.md 의 패키지명 / 번들 ID)은
  플로우·`config.yaml` 에 적지 않고 실행 때 넘긴다 (워크스페이스 `config.yaml` 에는 `appId` 키가 없다).
- 로그인 등 공통 전제는 `tests/maestro/flows/login.yaml` 로 두고 `runFlow` 로 호출한다.
- 계정은 `${TEST_USER_ID}`·`${TEST_USER_PW}` 처럼 환경변수 참조. 플로우가 쓰는 변수는 모두 `-e` 로 주입한다:
  `maestro test -e APP_ID=... -e TEST_USER_ID=... -e TEST_USER_PW=... <경로>`.
  값은 PROJECT.md 의 "위치" 에서 환경변수로 가져온다. 명령·문서에 값을 적지 않는다.

## 단계 → 명령 매핑
| 문서 단계 | Maestro |
|---|---|
| 앱 실행 / 화면 이동 | `launchApp` / `tapOn` 으로 메뉴 이동 |
| `id` 에 `값` 입력 | `tapOn: { id: "x" }` 후 `inputText: "값"` |
| `id` 클릭 | `tapOn: { id: "x" }` |
| 기대: 텍스트 표시 | `assertVisible: "텍스트"` 또는 `assertVisible: { id: "x" }` |
| 기대: 화면 전환 | 전환 후 화면 고유 요소에 `assertVisible` |
| 기대: 요소 없음 | `assertNotVisible` |
| 정리 | 끝에서 되돌리는 tap 시퀀스, 또는 `clearState` 후 재실행 |

## 형식
```yaml
# TC-F003-01 정상 로그인 (F-003)
appId: ${APP_ID}
---
- launchApp:
    clearState: true
# 전제: 없음
- tapOn:
    id: "login_id"
- inputText: ${TEST_USER_ID}
- tapOn:
    id: "login_pw"
- inputText: ${TEST_USER_PW}
- tapOn:
    id: "login_submit"
# 기대
- assertVisible:
    id: "dashboard_title"
# 정리: 없음
```
- 파일 하나에 TC 하나. 파일 상단 주석에 TC ID 와 F-id 를 반드시 적는다.
- Android 의 `resource-id` 는 `패키지명:id/이름` 전체가 아니라 `id: "이름"` 만 써도 매칭된다.
- iOS 는 `accessibilityIdentifier` 를 `id` 로 매칭한다. 문서 셀렉터가 accessibility id 가
  아니면 부여를 제안한다 (SKILL.md 2단계).
