# 윤장현 (`yoon`) 입출력 카드

[카드를 읽는 법](README.md)

## 1주차 — 내 과제 목록

branch 예: `yoon/w1-home`. 만들 파일 2개입니다. 컴포넌트를 먼저 만들고, 화면에서 그 컴포넌트를 씁니다.

```
HomePage(데이터를 불러옴) ──props──▶ AssignmentList(그리기만 함)
```

### AssignmentList — `frontend/src/components/AssignmentList.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `assignments` | 과제 배열 | `[{ id: 1, title: '발자국 데모 과제', startDate: '2026-11-02', endDate: '2026-12-11', phase: 'RECORDING', evaluationStartedAt: null }]` | `HomePage`의 state |
| `isProfessor` | `true` 또는 `false` | `false` | `HomePage`가 `me.memberType === 'PROFESSOR'`로 계산해서 넘김 |

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `ASSIGNMENT_PHASE_LABELS` | `src/constants/assignmentPhases.js` | `'RECORDING'` → `'기록 단계'`, `'EVALUATION'` → `'평가 단계'` |
| `PHASE_PILLS` | `src/format.js` | `'RECORDING'` → `'blue'`, `'EVALUATION'` → `'amber'` (꼬리표 색 class) |
| `Link` | `react-router` | 누르면 다른 주소로 갑니다. |

**내보내는 것 (그리는 모양)**

- 과제가 0개이면: `section.card.empty` 하나를 그립니다.
  - 굵은 글: "아직 볼 수 있는 과제가 없습니다"
  - 작은 글(`p.sub`): 교수이면 "새 과제를 만들면 여기에 나옵니다.", 학생이면 "조장이 보낸 초대 링크를 열면 그 조에 합류합니다."
- 과제가 있으면: `div.grid3` 안에 과제마다 `Link.acard` 하나를 그립니다.
  - 누르면 `/assignments/{과제 id}`로 갑니다.
  - 첫 줄(`span.row.between`): 과제 제목(굵게), 단계 꼬리표(`span.pill` + 색 class)
  - 둘째 줄(`span.sub`): `시작일 ~ 종료일`
- 부모에게 알리는 함수는 없습니다.

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 두 개 그대로입니다(F4).

### HomePage — `frontend/src/pages/HomePage.jsx` (껍데기를 채움)

**받는 것**: props와 주소의 값은 없습니다. API 2개의 응답을 받습니다.

| 부를 함수 | 있는 곳 | 돌려받는 값 |
|---|---|---|
| `getMe()` | `src/api/auth.js` | `{ id, email, name, memberType, privacyConsentedAt }`. `memberType`은 `'PROFESSOR'` 또는 `'STUDENT'` |
| `getAssignments()` | `src/api/assignments.js` | 위 `assignments`와 같은 배열 |

**state**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `me` | `null` | 로그인한 회원 |
| `assignments` | `[]` | 과제 목록 |
| `loading` | `true` | 불러오는 중이면 `true` |
| `error` | `null` | 실패하면 서버가 준 메시지(`err.message`) |

`isProfessor`는 state로 두지 않습니다. `me`로 계산할 수 있기 때문입니다.

**이미 있는 재료**: `PageLoading`, `PageError`(`message` props), `TopBar`(`crumbs` props), `Icon`(`name` props), `Link`. 모두 `src/components` 또는 `react-router`에 있습니다.

**순서**

1. `useEffect` 안에서 두 API를 `Promise.all`로 함께 부릅니다. `.then`에서 state에 넣고, `.catch`에서 `error`를 넣고, `.finally`에서 `loading`을 `false`로 바꿉니다.
2. `loading`이면 `<PageLoading />`을, `error`가 있으면 `<PageError message={error} />`를 돌려줍니다.
3. 나머지는 껍데기의 모양에 내용을 더합니다.

**내보내는 것 (그리는 모양)**

- `TopBar`의 `crumbs`는 `['내 과제']`입니다(껍데기에 이미 있음).
- `div.page-head` 안: `h1` "내 과제". 교수이면 오른쪽에 "새 과제" 버튼(`Link`, `className="btn primary"`, 주소 `/assignments/new`, 앞에 `<Icon name="plus" />`)
- 그 아래: `<AssignmentList assignments={...} isProfessor={...} />`

**정답 확인**

| 계정 | 주소 | 보여야 하는 것 |
|---|---|---|
| student01 (김민준) | `/` | 과제 2개. "발자국 평가 단계 과제"(평가 단계)가 먼저, "발자국 데모 과제"(기록 단계)가 다음. "새 과제" 버튼 없음 |
| student06 (강지우) | `/` | 과제 1개 "발자국 데모 과제" |
| professor (이교수) | `/` | 과제 2개와 "새 과제" 버튼 |

## 2주차 — 과제의 조 현황

branch 예: `yoon/w2-assignment`. 만들 파일 2개입니다.

```
AssignmentDetailPage(데이터를 불러옴, 평가 시작) ──props──▶ TeamSummaryList(그리기만 함)
                                               └──props──▶ ConfirmBox(이미 있음)
```

### TeamSummaryList — `frontend/src/components/TeamSummaryList.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `teams` | 조 배열 | `[{ id: 1, name: '1조', leaderName: '김민준' }, { id: 2, name: '2조', leaderName: '강지우' }]` | `AssignmentDetailPage`의 state `assignment`의 `teams` |

**이미 있는 재료**: `Link`(`react-router`)

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- 조가 0개이면: `section.card.empty` 안에 굵은 글 "볼 수 있는 조가 없습니다"
- 조가 있으면: `div.grid3` 안에 조마다 `section.card.pad` 하나
  - 첫 줄(`div.row.between`): 조 이름(`h2.title`), "기록 보기" 버튼(`Link.btn`, 주소 `/teams/{조 id}`)
  - 둘째 줄(`p.sub`): `조장 {조장 이름}`

### AssignmentDetailPage — `frontend/src/pages/AssignmentDetailPage.jsx` (껍데기를 채움)

**받는 것**

| 무엇 | 어디서 | 예 |
|---|---|---|
| `assignmentId` | `useParams()`. `App.jsx`의 `path="/assignments/:assignmentId"`에서 옴 | `'1'` (글자) |
| `reloadLayout` | `useOutletContext()`. `AppLayout`이 넘김 | 부르면 왼쪽 메뉴를 다시 불러옵니다. |

| 부를 함수 | 있는 곳 | 돌려받는 값 |
|---|---|---|
| `getMe()` | `src/api/auth.js` | `{ id, email, name, memberType, privacyConsentedAt }` |
| `getAssignment(assignmentId)` | `src/api/assignments.js` | `{ id, title, startDate, endDate, phase, evaluationStartedAt, professorName, teams: [{ id, name, leaderName }] }` |
| `startEvaluation(assignmentId)` | `src/api/assignments.js` | `{ id, title, startDate, endDate, phase, evaluationStartedAt }`. `teams`가 없습니다. |

**state**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `me` | `null` | 로그인한 회원 |
| `assignment` | `null` | 과제 상세 |
| `loading` | `true` | 처음 불러오는 중 |
| `error` | `null` | 처음 불러오기 실패 메시지 |
| `actionError` | `null` | 평가 시작 실패 메시지. 실패해도 화면은 그대로 둡니다. |
| `confirming` | `false` | 확인 상자를 열었으면 `true` |
| `starting` | `false` | 평가 시작 요청 중이면 `true`. 버튼을 막습니다. |

**이미 있는 재료**

| 재료 | 있는 곳 | 쓰는 법 |
|---|---|---|
| `Navigate` | `react-router` | `<Navigate to="/teams/1" replace />`를 돌려주면 그 주소로 바로 갑니다. `replace`는 뒤로 가기로 돌아오지 않게 합니다. |
| `ConfirmBox` | `src/components/ConfirmBox.jsx` | props: `title`, `body`, `okLabel`, `okClass`, `onOk`, `onCancel`, `busy` |
| `PageLoading`, `PageError`, `TopBar` | `src/components` | 1주차와 같습니다. |

**순서**

1. `useEffect`에서 `getMe()`와 `getAssignment(assignmentId)`를 `Promise.all`로 부릅니다. 의존 배열은 `[assignmentId]`입니다.
2. 불러오기가 끝나면, 학생이고 `assignment.teams`가 1개이면 `Navigate`로 `/teams/{그 조 id}`에 보냅니다.
3. 교수이고 `assignment.phase === 'RECORDING'`이고 확인 상자가 닫혀 있으면 "평가 시작" 버튼을 보여 줍니다. 누르면 `confirming`을 `true`로 바꿉니다.
4. 확인 상자의 확인 버튼(`onOk`)을 누르면 `startEvaluation`을 부릅니다.
   - 성공: 응답에 `teams`가 없습니다. 그래서 `assignment`를 통째로 바꾸지 않고 `phase`와 `evaluationStartedAt`만 바꾼 새 객체를 넣습니다. 확인 상자를 닫고 `reloadLayout()`을 부릅니다.
   - 실패: `actionError`에 메시지를 넣습니다.

**내보내는 것 (그리는 모양)**

- `TopBar`의 `crumbs`: `[과제 제목, '조 현황']`
- `actionError`가 있으면 `TopBar` 바로 아래에 `div.errband`(`role="alert"`)
- `main.content` 안 차례
  1. `confirming`이면 `ConfirmBox`. 넘길 props는 아래와 같습니다.
     - `title`: "평가를 시작할까요?"
     - `body`: "조원이 동료평가를 입력할 수 있게 됩니다. 초대, 역할 지정·변경, 조장 교체, 산출물 올리기·삭제, 기여 항목 등록·보고·취소, 완료확인은 더 할 수 없고, 기록 단계로 되돌릴 수 없습니다."
     - `okLabel`: "평가 시작", `okClass`: `"primary"`, `busy`: `starting`
     - `onOk`: 평가 시작 함수, `onCancel`: `confirming`을 `false`로 바꾸는 함수
  2. `div.page-head`: 왼쪽 `div` 안에 `h1` "조 현황"과 `p` "{과제 제목} · {시작일} ~ {종료일}", 오른쪽에 "평가 시작" 버튼(`button.btn`)
  3. `<TeamSummaryList teams={assignment.teams} />`

**정답 확인**

| 계정 | 주소 | 보여야 하는 것 |
|---|---|---|
| professor | `/assignments/1` | 조 2개(1조 김민준, 2조 강지우)와 "평가 시작" 버튼 |
| professor | `/assignments/2` | 조 1개. 평가 단계라서 "평가 시작" 버튼 없음 |
| student02 | `/assignments/1` | 주소가 `/teams/1`로 바뀜 |
| student06 | `/assignments/2` | `PageError`. 서버가 403을 줌(그 과제의 조원이 아님) |

교수로 "평가 시작" → 확인을 누르면 버튼이 사라지고 왼쪽 메뉴의 단계가 바뀝니다. 확인이 끝나면 `git restore frontend/db.json`으로 되돌립니다.
