# harness

규약(`docs/conventions.md`)을 자동으로 검사하는 도구임

| 파일 | 하는 일 |
|---|---|
| `check.mjs` | 검사 실행. 외부 라이브러리 없음. `node harness/check.mjs` |
| `owners.json` | 누가 어느 파일을 고칠 수 있는지. branch 이름의 앞부분이 담당 |
| `contracts.json` | 컴포넌트마다 받는 props 이름. 데모에서 뽑은 것 |

팀 조장이 저장소를 만들 때 할 일
- 이 묶음의 `harness/`, `docs/conventions.md`, `.github/`, `AGENTS.md`, `CLAUDE.md`를 새 저장소 맨 위에 넣음
- GitHub Settings → Branches에서 `main` 보호: PR 필수, 승인 1명, Code Owners 검수 필수, 상태 검사 `conventions`·`backend`·`frontend` 통과 필수
- 뼈대를 올린 직후 `node harness/check.mjs --no-owner`가 통과하는지 확인

담당이나 props를 바꿀 때
- 담당을 바꾸면 `owners.json`을 고침
- 컴포넌트의 props를 바꾸면 `contracts.json`을 같은 PR에서 고침. 그 컴포넌트를 쓰는 화면의 담당에게 알림

검사가 잘못 잡을 때
- F3은 `className=` 뒤의 따옴표 안 낱말을 class 이름으로 봄. 비교에 쓴 글자(`view === 'time'`)는 뺌
- 그 밖의 오탐은 `check.mjs`의 해당 규칙에 예외를 더하고, 이유를 주석으로 남김
