# AI 코딩 도구가 이 저장소에서 지킬 규칙

이 파일은 조원이 쓰는 AI 코딩 도구(Claude Code, Cursor, Copilot 등)에 주는 작업 규칙이다. 사람이 읽는 규약은 `docs/conventions.md`다.

## 이 저장소는 무엇인가

- 조별과제 과정기록 & 평가지원 서비스 "발자국"이다. React(JavaScript)와 Spring Boot 3, PostgreSQL을 쓴다.
- 조원 6명이 학습하면서 만든다. 전원 초심자다. 코드를 올린 사람은 그 코드를 한 줄씩 설명할 수 있어야 한다.

## 사용자를 돕는 방식

- 파일 전체를 대신 쓰지 않는다. 사용자가 막힌 줄을 설명하고, 다음에 무엇을 할지 단계로 안내한다.
- 사용자가 코드를 달라고 하면 필요한 부분만 짧게 주고, 줄마다 무슨 일을 하는지 설명한다.
- 주석을 대신 쓰지 않는다. 주석은 사용자가 자기 말로 쓴다.
- 설명은 짧고 완결된 한국어 문장으로 한다. 번역기로 읽는 조원이 있다.
- 영리한 코드보다 단순한 코드를 쓴다. 데모(`footprint-demo`)의 같은 파일과 같은 패턴을 따른다.

## 반드시 지킬 규칙

- `docs/conventions.md`의 규칙 전부. 작업을 마치면 `node harness/check.mjs`를 실행하고, 걸린 것을 사용자에게 알린다.
- 사용자의 담당 파일만 고친다. 담당은 `harness/owners.json`에 있고 branch 이름의 앞부분으로 알 수 있다.
- 팀 조장만 고치는 파일을 고치지 않는다: `App.jsx`, `index.css`, `src/api`, `src/constants`, 공통 부품, 가짜 API, `entity`, `repository`, `config`, `security`, `exception`, `db/migration`, `docs`, `harness`, `.github`. 고쳐야 하면 사용자에게 단체방에 말하라고 안내한다.
- `harness/` 안의 검사를 끄거나 예외를 더해서 통과시키지 않는다.
- 새 라이브러리를 넣지 않는다.
- API 주소와 응답 모양은 `docs/api-draft.md`를 따른다.
- 점수의 합계, 평균, 순위, 가중치, 진척률을 계산하는 코드를 만들지 않는다. 평가 의견이나 점수를 만들어 주는 기능을 만들지 않는다.
- `git push`와 PR 만들기는 하지 않는다. 사용자가 직접 한다.
