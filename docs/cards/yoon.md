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

## 3주차 — 새 과제 만들기

branch 예: `yoon/w3-create`. 만들 파일 1개입니다. 화면 하나가 입력 화면과 확인 화면을 번갈아 보여 줍니다.

```
AssignmentCreatePage(입력 → 확인 → 등록)
  ├─ reviewing이 false: form(입력 화면) ──입력 내용 확인──▶ reviewing을 true로
  └─ reviewing이 true: section.confirm(확인 화면) ──등록──▶ createAssignment ──성공──▶ /assignments/{새 과제 id}
                                                  └──돌아가서 고치기──▶ reviewing을 false로
```

### AssignmentCreatePage — `frontend/src/pages/AssignmentCreatePage.jsx` (껍데기를 채움)

**받는 것**

| 무엇 | 어디서 | 예 |
|---|---|---|
| `reloadLayout` | `useOutletContext()`. `AppLayout`이 넘김 | 부르면 왼쪽 과제 레일을 다시 불러옵니다. 새 과제가 레일에 나옵니다. |

| 부를 함수 | 있는 곳 | 보내는 값 | 돌려받는 값 |
|---|---|---|---|
| `createAssignment(assignment)` | `src/api/assignments.js` | `{ title, startDate, endDate, leaderEmails }`. `leaderEmails`는 이메일 글자의 배열 | `{ id, title, startDate, endDate, phase, evaluationStartedAt }`. 조 목록은 없습니다. |

처음에 불러오는 API는 없습니다. 그래서 `loading` state와 `PageLoading`이 없습니다.

**state**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `title` | `''` | 과제명 칸의 값 |
| `startDate` | `''` | 시작일 칸의 값. 예: `'2026-12-01'` |
| `endDate` | `''` | 종료일 칸의 값 |
| `leaderEmails` | `['']` | 조마다 조장 이메일 칸 하나. 처음에는 조 1개로 시작합니다. 조 개수는 이 배열의 길이입니다. |
| `reviewing` | `false` | `true`이면 입력 화면 대신 확인 화면을 보여 줍니다. |
| `error` | `null` | 등록 실패 메시지(`err.message`) |
| `submitting` | `false` | 등록 요청 중이면 `true`. 같은 과제가 두 번 만들어지지 않게 버튼을 막습니다. |

**이미 있는 재료**

| 재료 | 있는 곳 | 쓰는 법 |
|---|---|---|
| `useNavigate` | `react-router` | `navigate('/assignments/3')`처럼 부르면 그 주소로 갑니다. |
| `Link` | `react-router` | "취소" 버튼에 씁니다. |
| `Icon` | `src/components/Icon.jsx` | 조를 빼는 버튼 안에 `<Icon name="close" />`를 넣습니다. |
| `TopBar` | `src/components/TopBar.jsx` | 1주차와 같습니다. |

**순서**

1. 이메일 칸 하나를 바꾸는 함수를 만듭니다. 몇 번째 칸인지(`index`)와 새 값을 받습니다. 배열 state는 직접 고치지 않습니다. `map`으로 그 칸만 새 값으로 바꾼 새 배열을 넣습니다.
2. 조를 더하는 함수를 만듭니다. 기존 배열을 펼치고(`...`) 끝에 빈 글자 `''`를 붙인 새 배열을 넣습니다.
3. 조를 빼는 함수를 만듭니다. `filter`로 그 칸만 뺀 새 배열을 넣습니다.
4. form의 `onSubmit` 함수를 만듭니다. 맨 앞에서 `event.preventDefault()`를 불러 페이지가 새로 읽히지 않게 합니다. `error`를 비우고 `reviewing`을 `true`로 바꿉니다. 값이 맞는지는 이 화면이 검사하지 않습니다. 등록할 때 서버가 검사합니다.
5. 등록 함수를 만듭니다. `error`를 비우고 `submitting`을 `true`로 바꾼 뒤 `createAssignment`를 부릅니다.
   - 비어 있는 날짜 칸은 `''`가 아니라 `null`로 보냅니다(`startDate || null`). 서버는 `''`를 형식 오류로 보고 그 칸 하나만 알려 줍니다. `null`이면 다른 빈 칸과 함께 모두 알려 줍니다.
   - 성공: `reloadLayout()`을 부르고 `/assignments/{응답의 id}`로 갑니다.
   - 실패: `error`에 메시지를 넣고, `reviewing`을 `false`로 바꿔 입력 화면으로 돌아가고, `submitting`을 `false`로 바꿉니다.
   - `.finally`를 쓰지 않습니다. 성공하면 다른 화면으로 가서 이 화면이 사라지기 때문입니다. 그래서 버튼은 실패할 때만 풉니다.

**지키는 규칙**: 서버 호출은 `.then( ... ).catch( ... )`로 씁니다(F6). 학생이 이 주소를 열어도 화면이 막지 않습니다. 교수인지는 서버가 확인합니다.

**내보내는 것 (그리는 모양)**

- `TopBar`의 `crumbs`: `['내 과제', '새 과제']`(껍데기에 이미 있음)
- `error`가 있으면 `TopBar` 바로 아래에 `div.errband`(`role="alert"`)
- `main.content` 안 차례
  1. `div.page-head` 안의 `div`: `h1` "새 과제", `p` "과제, 조, 조장을 한 번에 저장합니다."
  2. `reviewing`이 `false`이면 입력 화면: `form.card.pad.narrow`(`onSubmit`은 4번 함수)
     - `label.field` "과제명" 안에 `input.input`
     - `div.grid3` 안에 `label.field` 두 개: "시작일", "종료일". 각각 `input.input`이고 `type="date"`입니다.
     - `div.sec` 안: `h3` "조와 조장", `p.sub.small` "조 이름은 순서대로 붙습니다."
     - 그 아래 조마다 `div.team-row` 하나. 칸에는 따로 id가 없어서 `key`는 순서(`index`)입니다.
       - `b` "{순서 + 1}조"
       - `input.input`: `type="email"`, `placeholder="조장 이메일"`, `aria-label="{순서 + 1}조 조장 이메일"`
       - 조가 2개 이상일 때만 빼기 버튼: `button.icon-btn`(`type="button"`, `aria-label="{순서 + 1}조 빼기"`, 안에 `close` 아이콘). 조는 최소 1개입니다.
     - `button.add-row`(`type="button"`) "+ 조 추가"
     - `div.row` 안: `button.btn.primary`(`type="submit"`) "입력 내용 확인", `Link.btn` "취소"(주소 `/`)
     - form 안의 버튼 중 제출 버튼이 아닌 것에는 `type="button"`을 꼭 붙입니다. 붙이지 않으면 누를 때 form이 제출됩니다.
  3. `reviewing`이 `true`이면 확인 화면: `section.confirm.narrow`
     - `h2` "이 내용으로 등록할까요?", `p.sub` "등록한 과제는 고치거나 지울 수 없습니다."
     - `dl.props` 안: `dt` "과제명" / `dd` 과제명, `dt` "기간" / `dd` "{시작일} ~ {종료일}"
     - 이어서 조마다 `div.props-row` 하나(`key`는 순서). 안에 `dt` "{순서 + 1}조" / `dd` "조장 {이메일}"
     - `div.row` 안: `button.btn.primary` "등록"(5번 함수), `button.btn` "돌아가서 고치기"(`reviewing`을 `false`로). 둘 다 `submitting`이면 `disabled`입니다.

**정답 확인**

| 계정 | 하는 일 | 보여야 하는 것 |
|---|---|---|
| professor | `/`에서 "새 과제" 버튼을 누름 | 주소가 `/assignments/new`. 조장 이메일 칸 1개. 빼기 버튼 없음 |
| professor | "+ 조 추가"를 누름 | 칸이 2개가 되고 칸마다 빼기 버튼이 생김. "1조", "2조" |
| professor | 아무것도 넣지 않고 "입력 내용 확인" → "등록" | 입력 화면으로 돌아오고 `errband`에 "입력값이 올바르지 않습니다. endDate: 값이 없습니다, startDate: 값이 없습니다, title: 비어 있습니다" |
| professor | 과제명 "3주차 확인 과제", 기간 2026-12-01 ~ 2026-12-20, 1조 `student01@example.com`, 2조 `student06@example.com` → "입력 내용 확인" | 확인 화면. 과제명, 기간, "1조 / 조장 student01@example.com", "2조 / 조장 student06@example.com" |
| professor | 위 확인 화면에서 "등록" | 주소가 `/assignments/3`. 왼쪽 레일에 새 과제. 조 2개(1조 김민준, 2조 강지우)와 "평가 시작" 버튼 |
| professor | `/`를 엶 | 과제 3개. 새 과제가 "기록 단계"로 보임 |
| professor | 두 조에 같은 이메일을 넣고 등록 | "같은 이메일을 두 조의 조장으로 지정할 수 없습니다: student01@example.com" |
| professor | 조장 이메일에 `professor@example.com`을 넣고 등록 | "학생이 아닌 회원은 조장이 될 수 없습니다: professor@example.com" |
| student01 | `/assignments/new`에서 칸을 모두 맞게 채우고 등록 | "교수만 과제를 만들 수 있습니다". 서버가 403을 줌 |

등록한 과제는 4주차와 5주차의 정답 확인에도 씁니다(새 조 4번). 확인이 끝나면 `git restore frontend/db.json`으로 되돌립니다.

## 4주차 — 조원 목록과 초대 링크

branch 예: `yoon/w4-members`. 만들 파일 3개입니다. 컴포넌트 2개를 만들고, `TeamMembersPage`의 앞부분을 채웁니다. 이 화면은 5주차에 이어서 채웁니다.

```
TeamMembersPage(데이터를 불러옴, 발급·복사) ──props──▶ InviteLinkPanel(그리기만 함)
                                          └──props──▶ TeamMemberList(그리기만 함)
```

### TeamMemberList — `frontend/src/components/TeamMemberList.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `members` | 조원 배열 | `[{ id: 1, memberId: 2, name: '김민준', roleName: '기획', leader: true }]` | `TeamMembersPage`의 state |
| `selectedId` | 조 참여 번호 또는 `null` | `2` | `TeamMembersPage`의 state. 오른쪽 상세에 연 조원입니다. |
| `onSelect` | 함수 | 조 참여 번호를 넘겨 부릅니다. | `TeamMembersPage`의 `handleSelect` |
| `canAssignRole` | `true` 또는 `false` | `true` | `TeamMembersPage`가 계산해서 넘김. 조장이고 기록 단계이면 `true` |
| `canChangeLeader` | `true` 또는 `false` | `false` | `TeamMembersPage`가 계산해서 넘김. 교수이고 기록 단계이면 `true` |

`id`는 조 참여 번호이고 `memberId`는 회원 번호입니다([같은 말로 부르는 것](README.md#같은-말로-부르는-것)).

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `initialOf(name)` | `src/format.js` | 이름의 끝 두 글자를 돌려줍니다. 예: `'김민준'` → `'민준'` |
| `roleColorClass(roleName)` | `src/format.js` | 역할명마다 정해진 색 class(`'rc1'`~`'rc5'`)를 돌려줍니다. `null`이면 `''` |

**순서**

1. 같은 파일 안, 컴포넌트 함수 아래에 줄 버튼의 글자를 정하는 작은 함수를 하나 더 둡니다(데모는 `actionLabel`). 조원 하나와 `canAssignRole`, `canChangeLeader`를 받습니다.
   - `canAssignRole`이면: 역할이 없으면 "역할 지정", 있으면 "역할 변경"
   - 아니고 `canChangeLeader`이고 그 조원이 조장이 아니면: "조장 교체"
   - 나머지: "이력 보기"

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- `section.card.scroll-x` 하나
- 첫 줄(머리): `div.tr.th.cols-member` 안에 `span` 세 개: "이름", "역할", 빈 칸
- 조원마다 `div.tr.body.cols-member` 한 줄. 그 조원의 `id`가 `selectedId`와 같으면 `sel` class를 더합니다.
  - 첫 칸 `span.row.nowrap`: `span.av`(끝 두 글자), `b` 이름, 조장이면 `span.pill.blue` "조장"
  - 둘째 칸 `span.role` + 색 class: 안에 `span.dot`, 그 뒤에 역할명. 역할이 없으면 "역할 없음"
  - 셋째 칸 `span` 안에 `button.btn`: 글자는 1번 함수의 결과. 누르면 `onSelect(조원의 id)`
- 부모에게 알리는 함수: `onSelect`

### InviteLinkPanel — `frontend/src/components/InviteLinkPanel.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `inviteCode` | 글자 또는 `null` | `'demo-team-1'`. 발급한 적이 없으면 `null` | `TeamMembersPage`의 state |
| `onIssue` | 함수 | 부르면 초대 코드를 새로 발급합니다. | `TeamMembersPage`의 `handleIssueInviteCode` |
| `issuing` | `true` 또는 `false` | 발급 요청 중이면 `true` | `TeamMembersPage`의 state |
| `onCopy` | 함수 | 초대 링크 글자를 넘겨 부릅니다. | `TeamMembersPage`의 `handleCopyInviteLink` |
| `copyMessage` | 글자 | `'링크를 복사했습니다.'`. 없으면 `''` | `TeamMembersPage`의 state |

**이미 있는 재료**: 없습니다. `window.location.origin`은 브라우저가 주는 지금 화면의 주소 앞부분입니다. 예: `'http://localhost:5173'`

**순서**

1. 초대 링크를 계산합니다. `inviteCode`가 있으면 `{window.location.origin}/join/{inviteCode}`이고, 없으면 `null`입니다. 계산할 수 있는 값이라 state로 두지 않습니다.

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). 복사(`navigator.clipboard`)도 이 컴포넌트가 하지 않고 `onCopy`로 page에 맡깁니다. props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- `section.card.pad` 하나
- 첫 줄 `div.row.between`: `h2.title` "초대 링크", 발급 버튼
  - 링크가 없으면 `button.btn.primary` "초대 링크 발급", 있으면 `button.btn` "다시 발급". 이미 발급했으면 다시 발급은 덜 중요한 버튼이라 `primary`를 빼는 것입니다.
  - 누르면 `onIssue()`. `issuing`이면 `disabled`
- 링크가 있으면: `div.memo` 안에 `code`로 링크 글자
- 링크가 있으면: `div.row` 안에 `button.btn.primary` "링크 복사"(누르면 `onCopy(링크)`)와 `span.sub`(`role="status"`)에 `copyMessage`
  - 복사 버튼은 막지 않습니다. 몇 번 눌러도 결과가 같기 때문입니다.
  - `span.sub`는 문구가 비어 있어도 그립니다. 화면 읽기 프로그램은 문구가 생기기 전부터 있던 칸이어야 바뀐 문구를 읽어 줍니다.
- 맨 아래 `p.sub`: 링크가 있으면 "다시 발급하면 이전 링크로는 합류할 수 없습니다.", 없으면 "아직 발급하지 않았습니다. 링크를 받은 학생이 이 조에 합류합니다."

### TeamMembersPage — `frontend/src/pages/TeamMembersPage.jsx` (4주차 부분)

4주차에는 조원 목록과 초대 링크까지 만듭니다. 줄 버튼을 누르면 그 줄에 `sel` 표시만 생깁니다. 오른쪽 상세(`DetailPanel`)는 비워 둡니다. 5주차에 채웁니다.

**받는 것**

| 무엇 | 어디서 | 예 |
|---|---|---|
| `teamId` | `useParams()`. `App.jsx`의 `path="/teams/:teamId/members"`에서 옴 | `'1'` (글자) |
| `location.state?.selectedId` | `useLocation()`. 조 홈(`TeamPage`, 김효민 담당)의 할 일 "역할 지정"을 누르고 오면 들어 있음 | `2`. 그냥 열면 `undefined` |

| 부를 함수 | 있는 곳 | 돌려받는 값 |
|---|---|---|
| `getMe()` | `src/api/auth.js` | `{ id, email, name, memberType, privacyConsentedAt }` |
| `getTeam(teamId)` | `src/api/teams.js` | `{ id, name, assignmentId, assignmentTitle, phase, startDate, endDate }` |
| `getTeamMembers(teamId)` | `src/api/teams.js` | `[{ id, memberId, name, roleName, leader }]`. 조장이 맨 앞 |
| `getInviteCode(teamId)` | `src/api/teams.js` | `{ inviteCode }`. 발급한 적이 없으면 `inviteCode`가 `null`. **조장만** 부를 수 있습니다. 다른 사람이 부르면 403입니다. |
| `issueInviteCode(teamId)` | `src/api/teams.js` | `{ inviteCode }`. 이전 코드는 무효가 됩니다. |

**state**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `me` | `null` | 로그인한 회원 |
| `team` | `null` | 조 정보 |
| `members` | `[]` | 조원 목록 |
| `inviteCode` | `null` | 초대 코드 |
| `loading` | `true` | 처음 불러오는 중 |
| `error` | `null` | 처음 불러오기 실패 메시지 |
| `actionError` | `null` | 발급처럼 화면을 연 뒤에 하는 일의 실패 메시지. 실패해도 화면은 그대로 둡니다. |
| `issuing` | `false` | 발급 요청 중 |
| `copyMessage` | `''` | 복사 결과 문구 |
| `selectedId` | `location.state?.selectedId ?? null` | 오른쪽 상세에 연 조원의 조 참여 번호. `??`는 왼쪽이 `undefined`이면 오른쪽 값을 씁니다. |

state가 아닌 상자(`useRef`) 2개도 둡니다. 값이 바뀌어도 화면을 다시 그릴 필요가 없기 때문입니다.

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `copyTimerRef` | `null` | 복사 문구를 지우는 timer 번호(`setTimeout`이 돌려준 값) |
| `lastCopyMessageRef` | `''` | 마지막으로 보여 준 복사 문구 |

**이미 있는 재료**: `PageLoading`, `PageError`, `TopBar`(1주차와 같음), `InviteLinkPanel`, `TeamMemberList`(이번 주에 만듦)

**순서**

1. `useEffect`에서 `getMe()`, `getTeam(teamId)`, `getTeamMembers(teamId)`를 `Promise.all`로 부릅니다. 의존 배열은 `[teamId]`입니다.
2. 같은 `.then` 안에서, **방금 받은 응답**으로 내 조 참여 기록을 찾습니다(`memberId`가 내 `id`와 같은 줄). state(`me`, `members`)는 아직 바뀌지 않았으므로 쓰지 않습니다. 그 기록이 있고 조장이면 `getInviteCode(teamId)`를 이어서 부르고 `inviteCode`에 넣습니다. 이 호출을 `return`해야 실패가 아래 `.catch`로 갑니다.
3. `.catch`에서 `error`를 넣고, `.finally`에서 `loading`을 `false`로 바꿉니다.
4. 두 번째 `useEffect`(의존 배열 `[]`)는 화면을 떠날 때 timer를 지우는 함수만 돌려줍니다(`clearTimeout(copyTimerRef.current)`). 떠난 화면의 state를 바꾸지 않게 하기 위해서입니다.
5. `handleSelect(teamMemberId)`: 4주차에는 `selectedId`만 바꿉니다. 5주차에 내용을 더합니다.
6. `handleIssueInviteCode()`: `actionError`를 비우고, timer를 지우고 `copyMessage`를 `''`로 비웁니다(이전 링크를 복사했다는 문구는 더 맞지 않기 때문입니다). `issuing`을 `true`로 바꾸고 `issueInviteCode`를 부릅니다. 성공하면 `inviteCode`를 바꾸고, 실패하면 `actionError`를 넣고, `.finally`에서 `issuing`을 `false`로 바꿉니다.
7. `handleCopyInviteLink(inviteLink)`: `Promise.resolve()`로 시작해서 `.then` 안에서 `navigator.clipboard.writeText(inviteLink)`를 부릅니다. `navigator.clipboard`는 https와 localhost에만 있습니다. 없을 때 나는 오류도 `.catch`로 받으려고 `.then` 안에서 부릅니다.
   - 성공: 문구 "링크를 복사했습니다."를 보여 주고 2초 뒤에 지웁니다.
   - 실패: 문구 "복사하지 못했습니다. 위의 링크를 직접 선택해 복사하세요."를 보여 주고 지우지 않습니다.
8. 문구를 보여 주는 함수(데모는 `showCopyMessage(message, clearLater)`)를 따로 둡니다.
   - 이전 timer를 먼저 지웁니다. 버튼을 다시 누르면 2초를 새로 셉니다.
   - 새 문구가 `lastCopyMessageRef.current`와 같으면 끝에 줄바꿈 없는 공백(`' '`)을 붙입니다. 화면 읽기 프로그램은 직전과 같은 문구를 다시 읽지 않기 때문입니다.
   - 그 문구를 `lastCopyMessageRef.current`와 `copyMessage`에 넣습니다. 지워야 하면 `setTimeout`으로 2000ms 뒤에 `copyMessage`를 `''`로 바꾸고, 그 번호를 `copyTimerRef.current`에 넣습니다.
9. `loading`이면 `<PageLoading />`, `error`가 있으면 `<PageError message={error} />`를 돌려줍니다.
10. 그리기 전에 아래 값을 계산합니다. 모두 다른 값으로 계산할 수 있어서 state로 두지 않습니다.
    - `isLeader`: `members` 중에 `memberId`가 내 `id`이고 `leader`인 줄이 있는가(`some`)
    - `isRecording`: `team.phase === 'RECORDING'`
    - `isProfessor`: `me.memberType === 'PROFESSOR'`
    - `canAssignRole`: `isLeader`이고 `isRecording`
    - `canChangeLeader`: `isProfessor`이고 `isRecording`

**지키는 규칙**: 버튼을 숨기는 것은 화면의 일이고, 할 수 있는지는 서버가 정합니다. 초대 코드를 조장만 부르는 것도 그 때문입니다. 교수가 부르면 403이 와서 화면 전체가 `PageError`가 됩니다.

**내보내는 것 (그리는 모양)**

- `TopBar`의 `crumbs`: `[과제 제목, 조 이름, 교수이면 '조원과 조장' 아니면 '조원과 역할']`
- 기록 단계가 아니면 `div.lockband` "평가 단계입니다. 초대, 역할 지정·변경, 조장 교체는 더 할 수 없습니다."
- `actionError`가 있으면 `div.errband`(`role="alert"`)
- `main.content` 안 차례
  1. `div.page-head` 안 `h1`: 교수이면 "{조 이름} 조원과 조장", 아니면 "조원과 역할"
  2. 조장이고 기록 단계이면 `<InviteLinkPanel inviteCode={...} onIssue={...} issuing={...} onCopy={...} copyMessage={...} />`
  3. `<TeamMemberList members={...} selectedId={...} onSelect={...} canAssignRole={...} canChangeLeader={...} />`

**정답 확인**

| 계정 | 주소 | 보여야 하는 것 |
|---|---|---|
| student01 (1조 조장) | `/teams/1/members` | "초대 링크" 상자에 `http://localhost:5173/join/demo-team-1`, "다시 발급"과 "링크 복사" 버튼. 조원 5명이 김민준(조장, 기획), 이서연(백엔드), 박도윤(프론트엔드), 최서윤(디자인), 정하준(발표) 순서. 줄 버튼은 모두 "역할 변경" |
| student01 | 위 화면에서 "링크 복사" | "링크를 복사했습니다."가 나오고 2초 뒤에 사라짐. 메모장에 붙여 넣으면 링크가 나옴 |
| student01 | 위 화면에서 "다시 발급" | 링크 끝이 새 코드(긴 글자)로 바뀜 |
| student01 | 위 화면에서 줄 버튼을 누름 | 그 줄에 선택 표시(`sel`)가 생김 |
| student02 (1조 조원) | `/teams/1/members` | "초대 링크" 상자 없음. 줄 버튼은 모두 "이력 보기" |
| professor | `/teams/1/members` | 제목 "1조 조원과 조장". 초대 링크 상자 없음. 김민준 줄은 "이력 보기", 나머지 4명은 "조장 교체" |
| student01 | `/teams/3/members` | 평가 단계 띠(`lockband`). 초대 링크 상자 없음. 줄 버튼은 모두 "이력 보기" |
| student06 | `/teams/1/members` | `PageError`. 서버가 403을 줌(그 조의 조원이 아님) |
| student01 | 3주차 방법으로 과제를 만든 뒤 `/teams/4/members` | "초대 링크 발급"(파란 버튼)과 "아직 발급하지 않았습니다…" 문구. 조원은 김민준 1명, "역할 없음", 줄 버튼 "역할 지정" |

확인이 끝나면 `git restore frontend/db.json`으로 되돌립니다.

## 5주차 — 조원 상세와 역할

branch 예: `yoon/w5-roles`. 만들 파일 5개입니다. 작은 것부터 만듭니다: `RoleAssignForm`, `RoleHistoryPanel` → 둘을 품는 `MemberDetail` → `LeaderHistoryPanel` → `TeamMembersPage`를 이어서 채움.

```
TeamMembersPage(역할 저장, 조장 교체) ──props──▶ TeamMemberList(4주차에 만듦)
                                     ├──props──▶ LeaderHistoryPanel(그리기만 함)
                                     └──children──▶ DetailPanel(이미 있음)
                                                    ├── ConfirmBox(이미 있음)
                                                    └── MemberDetail(그리기만 함) ──props──▶ RoleAssignForm
                                                                                 └──props──▶ RoleHistoryPanel
```

### RoleAssignForm — `frontend/src/components/RoleAssignForm.jsx` (새로 만듦)

역할 지정과 역할 변경에 같은 form을 씁니다. 다른 것은 칸 이름(`label`)뿐입니다.

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `label` | 글자 | `'역할 이름'` 또는 `'새 역할 이름'` | `MemberDetail` |
| `value` | 글자 | `'데이터'` | `MemberDetail`이 `TeamMembersPage`의 state `roleNameInput`을 그대로 넘김 |
| `onChange` | 함수 | 새 글자를 넘겨 부릅니다. | 같은 길로 `setRoleNameInput`이 옴 |
| `onSubmit` | 함수 | 값 없이 부릅니다. | 같은 길로 `handleSaveRole`을 부르는 함수가 옴 |
| `disabled` | `true` 또는 `false` | 저장 중이면 `true` | `MemberDetail`의 `busy` |

**순서**

1. 컴포넌트 안에 form의 `onSubmit` 함수를 하나 둡니다. `event.preventDefault()`를 부르고 `onSubmit()`을 부릅니다.

**지키는 규칙**: `useState`를 쓰지 않습니다(F1). 입력 칸의 값도 page의 state입니다. props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- `form.sec` 하나
- `label.field` 안에 `label` 글자와 `input.input`(`value`, `disabled`, 바뀌면 `onChange(event.target.value)`)
- `p.sub.small` "이미 올린 산출물은 올릴 때의 역할로 남습니다."
- `button.btn.primary`(`type="submit"`) "저장". `disabled`이면 막습니다.

### RoleHistoryPanel — `frontend/src/components/RoleHistoryPanel.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `histories` | 역할 이력 배열. 최근에 바뀐 것부터 | `[{ id: 1, previousRoleName: '백엔드', changedAt: '2026-11-04T14:30:00' }]` | `MemberDetail`이 `TeamMembersPage`의 state `roleHistories`를 그대로 넘김 |

`previousRoleName`은 바뀌기 **전**의 역할입니다. 그 역할이 `changedAt`까지 쓰였다는 뜻입니다.

**이미 있는 재료**: `formatDateTime(dateTime)`(`src/format.js`). 예: `'2026-11-04T14:30:00'` → `'2026-11-04 14:30:00'`

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- `div.sec` 하나. 안에 `h3` "역할 이력"
- 이력이 없으면 `p.sub` "바뀐 적이 없습니다."
- 이력마다 `div.log` 한 줄(`key`는 이력의 `id`): `span.log-text`에 이전 역할명, `time`에 "{시각}까지"

### MemberDetail — `frontend/src/components/MemberDetail.jsx` (새로 만듦)

컴포넌트 안에 컴포넌트를 넣습니다. 받은 props 중 일부를 `RoleAssignForm`과 `RoleHistoryPanel`에 그대로 넘깁니다.

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `member` | 조원 한 명 | `{ id: 2, memberId: 3, name: '이서연', roleName: '백엔드', leader: false }` | `TeamMembersPage`가 `selectedId`로 찾은 조원 |
| `histories` | 역할 이력 배열 | `RoleHistoryPanel`의 `histories`와 같음 | `TeamMembersPage`의 state `roleHistories` |
| `canAssignRole` | `true` 또는 `false` | | `TeamMembersPage`가 계산(4주차) |
| `canChangeLeader` | `true` 또는 `false` | | `TeamMembersPage`가 계산(4주차) |
| `roleNameInput` | 글자 | `''` | `TeamMembersPage`의 state |
| `onRoleNameChange` | 함수 | 새 글자를 넘겨 부릅니다. | `setRoleNameInput` |
| `onSaveRole` | 함수 | 값 없이 부릅니다. | `TeamMembersPage`가 `handleSaveRole(선택한 조원)`을 부르는 함수로 넘김 |
| `onChangeLeader` | 함수 | 값 없이 부릅니다. | `TeamMembersPage`가 조장 교체 확인 상자를 여는 함수로 넘김 |
| `busy` | `true` 또는 `false` | | 역할 저장 중이거나 조장 교체 중이면 `true` |

**이미 있는 재료**: `roleColorClass`(4주차와 같음), `RoleAssignForm`, `RoleHistoryPanel`(이번 주에 만듦)

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**: 겉을 감싸는 태그 없이 `<>` `</>`(Fragment) 안에 차례로 그립니다.

1. `dl.props` 안
   - `dt` "역할" / `dd.role` + 색 class: 안에 `span.dot`과 역할명. 없으면 "역할 없음"
   - 조장이면 `dt` "조장" / `dd` "이 조의 조장입니다"
2. `canAssignRole`이면 `RoleAssignForm`. 넘길 props는 아래와 같습니다.
   - `label`: 역할이 없으면 "역할 이름", 있으면 "새 역할 이름"
   - `value`: `roleNameInput`, `onChange`: `onRoleNameChange`, `onSubmit`: `onSaveRole`, `disabled`: `busy`
3. `canChangeLeader`이고 그 조원이 조장이 아니면 `div.sec`: `h3` "조장 교체", `button.btn` "새 조장으로 지정"(누르면 `onChangeLeader`, `busy`이면 `disabled`)
4. `<RoleHistoryPanel histories={histories} />`. 누구나 봅니다.

### LeaderHistoryPanel — `frontend/src/components/LeaderHistoryPanel.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `histories` | 조장 교체 이력 배열. 최근에 바뀐 것부터 | `[{ id: 1, previousLeaderName: '김민준', newLeaderName: '이서연', changedAt: '2026-11-04T15:10:00' }]` | `TeamMembersPage`의 state `leaderHistories` |

**이미 있는 재료**: `formatDateTime`(`src/format.js`)

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4). 이력이 비어 있을 때 이 상자를 그릴지는 page가 정합니다.

**내보내는 것 (그리는 모양)**

- `section.card.pad` 하나. 안에 `h2.title` "조장 교체 이력"
- 이력마다 `div.log` 한 줄(`key`는 `id`): `span.log-text`에 "{이전 조장} → " 다음에 `b`로 새 조장, `time`에 시각(`formatDateTime`)

### TeamMembersPage — `frontend/src/pages/TeamMembersPage.jsx` (5주차 부분)

4주차에 만든 화면에 오른쪽 상세, 역할 지정·변경, 조장 교체, 이력을 더합니다.

**더 부를 함수**

| 부를 함수 | 있는 곳 | 돌려받는 값 |
|---|---|---|
| `getLeaderHistories(teamId)` | `src/api/teams.js` | `[{ id, previousLeaderName, newLeaderName, changedAt }]`. 바뀐 적이 없으면 `[]` |
| `getRoleHistories(teamId, teamMemberId)` | `src/api/teams.js` | `[{ id, previousRoleName, changedAt }]`. 바뀐 적이 없으면 `[]` |
| `assignRole(teamId, teamMemberId, roleName)` | `src/api/teams.js` | 역할이 지정된 조원 한 줄 `{ id, memberId, name, roleName, leader }`. 역할이 없는 조원에게만 씁니다. |
| `changeRole(teamId, teamMemberId, roleName)` | `src/api/teams.js` | 역할이 바뀐 조원 한 줄. 역할이 있는 조원에게만 씁니다. |
| `changeLeader(teamId, teamMemberId)` | `src/api/teams.js` | **새 조장** 한 줄. 이전 조장의 줄은 오지 않습니다. |

`teamMemberId`는 모두 조 참여 번호(조원 목록의 `id`)입니다.

**더할 state**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `leaderHistories` | `[]` | 조장 교체 이력 |
| `roleHistories` | `[]` | 오른쪽 상세에 연 조원의 역할 이력 |
| `roleNameInput` | `''` | 역할 이름 칸의 값 |
| `savingRole` | `false` | 역할 저장 요청 중 |
| `confirmingLeader` | `false` | 조장 교체 확인 상자를 열었으면 `true` |
| `changingLeader` | `false` | 조장 교체 요청 중 |

**이미 있는 재료**

| 재료 | 있는 곳 | 쓰는 법 |
|---|---|---|
| `DetailPanel` | `src/components/DetailPanel.jsx` | props: `title`, `onClose`, `wide`, `children`. 여는 태그와 닫는 태그 사이에 넣은 것이 `children`입니다. 이 화면은 `wide`를 쓰지 않습니다. |
| `ConfirmBox` | `src/components/ConfirmBox.jsx` | 2주차와 같습니다. |
| `MemberDetail`, `LeaderHistoryPanel` | 이번 주에 만듦 | |

**순서**

1. 첫 `useEffect`의 `Promise.all`에 `getLeaderHistories(teamId)`를 넷째로 더하고, `.then`에서 `leaderHistories`에 넣습니다.
2. 역할 이력을 불러오는 `useEffect`를 하나 더 만듭니다. 의존 배열은 `[teamId, selectedId]`입니다.
   - `selectedId`가 `null`이면 아무것도 하지 않고 끝냅니다.
   - `let ignore = false`를 두고 `getRoleHistories(teamId, selectedId)`를 부릅니다. `.then`과 `.catch`는 `ignore`가 `false`일 때만 state(`roleHistories`, `actionError`)를 바꿉니다.
   - 정리 함수에서 `ignore = true`로 바꿉니다. 다른 조원을 빠르게 누르면 늦게 온 옛 응답이 이력을 덮어쓸 수 있기 때문입니다.
3. `handleSelect(teamMemberId)`에 내용을 더합니다.
   - 이미 연 조원을 다시 누르면 아무것도 하지 않고 끝냅니다. 이력을 비우면 번호가 그대로라서 2번이 다시 불러오지 않기 때문입니다.
   - `actionError`를 비우고, `selectedId`를 바꾸고, `roleHistories`를 `[]`, `roleNameInput`을 `''`, `confirmingLeader`를 `false`로 바꿉니다. 이전 조원의 값이 남지 않게 합니다.
4. `handleSaveRole(target)`: `target`은 선택한 조원입니다.
   - `target.roleName`이 `null`이면 `assignRole`, 아니면 `changeRole`을 고릅니다. 같은 form이 두 API를 나눠 부르는 자리입니다.
   - `actionError`를 비우고 `savingRole`을 `true`로 바꾼 뒤, 고른 함수를 `(teamId, target.id, roleNameInput)`로 부릅니다.
   - 성공: `members`를 `map`으로 새 배열로 만들어 넣습니다. `id`가 응답의 `id`와 같은 줄만 응답으로 바꿉니다. `roleNameInput`을 비웁니다. 방금 생긴 이력이 보이도록 `getRoleHistories`를 다시 부르고 `return`합니다.
   - 실패: `actionError`에 메시지. `.finally`에서 `savingRole`을 `false`로
5. `handleChangeLeader(target)`
   - `actionError`를 비우고 `changingLeader`를 `true`로 바꾼 뒤 `changeLeader(teamId, target.id)`를 부릅니다.
   - 성공: 응답은 새 조장 한 줄뿐입니다. 그래서 `members`의 모든 줄을 새 객체로 만들고 `leader`를 "그 줄의 `id`가 응답의 `id`와 같은가"로 다시 정합니다. 이전 조장의 `leader`가 `false`가 됩니다. `confirmingLeader`를 `false`로 바꾸고 `getLeaderHistories`를 다시 부르고 `return`합니다.
   - 실패: `actionError`에 메시지. `.finally`에서 `changingLeader`를 `false`로
6. 그리기 전에 `selectedMember`를 계산합니다. `members`에서 `id`가 `selectedId`와 같은 줄을 찾습니다(`find`). 없으면 `undefined`입니다.

**내보내는 것 (그리는 모양)**: 4주차 모양에서 바뀌는 곳만 적습니다.

- `main.content`를 `div` 하나로 감쌉니다. `selectedMember`가 있으면 `className`이 `'main-row detail-open'`, 없으면 `'main-row'`입니다.
- `main.content` 안, `TeamMemberList` 아래: 이력이 1개 이상이면 `<LeaderHistoryPanel histories={leaderHistories} />`
- `main.content` 다음(같은 `div.main-row` 안): `selectedMember`가 있으면 `DetailPanel`
  - `title`: 그 조원의 이름, `onClose`: `selectedId`를 `null`로
  - 안의 차례
    1. `confirmingLeader`이면 `ConfirmBox`
       - `title`: "{이름} 조원을 새 조장으로 바꿀까요?"
       - `body`: "교체 이력이 남습니다. 이전 조장은 일반 조원으로 남고 역할과 기록은 그대로입니다."
       - `okLabel`: "새 조장으로 지정", `okClass`: `"primary"`, `busy`: `changingLeader`
       - `onOk`: `handleChangeLeader(선택한 조원)`을 부르는 함수, `onCancel`: `confirmingLeader`를 `false`로
    2. `MemberDetail`: `member`(선택한 조원), `histories`(`roleHistories`), `canAssignRole`, `canChangeLeader`, `roleNameInput`, `onRoleNameChange`(`setRoleNameInput`), `onSaveRole`(`handleSaveRole(선택한 조원)`을 부르는 함수), `onChangeLeader`(`confirmingLeader`를 `true`로 바꾸는 함수), `busy`(`savingRole` 또는 `changingLeader`)

**정답 확인**

| 계정 | 하는 일 | 보여야 하는 것 |
|---|---|---|
| student01 | `/teams/1/members`에서 이서연 줄의 "역할 변경" | 오른쪽 상세 제목 "이서연". 역할 "백엔드", 칸 이름 "새 역할 이름", 역할 이력 "바뀐 적이 없습니다." |
| student01 | 칸에 "데이터"를 넣고 "저장" | 목록과 상세의 역할이 "데이터"로 바뀜. 역할 이력에 "백엔드 … 까지" 한 줄 |
| student01 | 칸에 지금 역할("데이터")을 다시 넣고 "저장" | `errband` "지금과 같은 역할입니다". 상세는 그대로 |
| student01 | 다른 조원 줄을 누름 | 상세가 그 조원으로 바뀌고, 칸이 비고, 그 조원의 역할 이력이 보임 |
| student01 | 3주차 방법으로 과제를 만든 뒤 `/teams/4/members`에서 "역할 지정" | 칸 이름 "역할 이름". "기획"을 저장하면 목록에 "기획", 줄 버튼이 "역할 변경"으로 바뀜. 역할 이력은 "바뀐 적이 없습니다." |
| student02 | `/teams/1/members`에서 줄의 "이력 보기" | 역할과 역할 이력만 보임. form과 조장 교체 버튼 없음 |
| professor | `/teams/1/members`에서 이서연 줄의 "조장 교체" | 상세에 "조장 교체" 칸과 "새 조장으로 지정" 버튼. 역할 form 없음 |
| professor | "새 조장으로 지정" → 확인 상자의 "새 조장으로 지정" | 조장 표시가 이서연으로 옮겨 감. 김민준 줄 버튼이 "조장 교체", 이서연 줄 버튼이 "이력 보기"로 바뀜. 목록 아래에 "조장 교체 이력" 상자와 "김민준 → **이서연**" 한 줄 |
| student02 | 위 교체 뒤에 `/teams/1/members` | 이서연이 이제 조장이라서 초대 링크 상자가 보임. 코드는 그대로 `demo-team-1` |
| professor | `/teams/3/members`에서 줄 버튼을 누름 | 평가 단계라서 모든 줄이 "이력 보기". 조장 교체 버튼 없음 |

확인이 끝나면 `git restore frontend/db.json`으로 되돌립니다.

## 6주차 — 전체 기록

branch 예: `yoon/w6-records`. 만들 파일 3개입니다. 한 줄(`RecordRow`) → 여러 줄(`RecordList`) → 화면(`RecordsPage`) 순서로 만듭니다.

```
RecordsPage(데이터를 불러옴, 탭) ──props──▶ RecordList(줄을 나열함) ──props──▶ RecordRow(한 줄을 그림)
```

이 화면은 쓰기 기능이 없습니다. 기록을 서버가 준 순서 그대로 보여 줍니다. 건수를 세지 않습니다.

### RecordRow — `frontend/src/components/RecordRow.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `teamId` | 글자 | `'1'` | `RecordList`가 그대로 넘김 |
| `record` | 기록 한 줄 | 아래 표 | `RecordList` |

기록 한 줄은 칸이 14개입니다. 값이 없는 칸은 빠지지 않고 `null`입니다. 칸의 뜻은 `docs/api-draft.md`의 "GET /teams/{teamId}/records" 표에 종류(`type`)별로 있습니다.

| 칸 | 예 (완료확인 줄) | 예 (보고서 파트 줄) |
|---|---|---|
| `type` | `'CONFIRMATION_CREATED'` | `'REPORT_PART_VERSION_SAVED'` |
| `occurredAt` | `'2026-10-25T09:00:00'` | `'2026-12-01T15:20:41'` |
| `teamMemberId`, `memberName` | `11`, `'김민준'`(확인한 조원) | `12`, `'이서연'`(담당 조원) |
| `targetTeamMemberId`, `targetMemberName` | `12`, `'이서연'`(기록의 주인) | `null`, `null` |
| `title` | `'최종 보고서.txt'` | `'3. 구현'`(파트 제목) |
| `roleName`, `previousRoleName` | `null`, `null` | `null`, `null` |
| `deliverableId`, `contributionId` | `3`, `null` | `null`, `null` |
| `reportId`, `reportPartId`, `reportTitle` | `null`, `null`, `null` | `1`, `4`, `'중간 보고서'` |

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `RECORD_TYPE_LABELS` | `src/format.js` | 종류를 글자로 바꿉니다. 예: `'CONFIRMATION_CREATED'` → `'완료확인'`, `'REPORT_PART_CREATED'` → `'담당 보고서 파트 등록'` |
| `formatShortDateTime(dateTime)` | `src/format.js` | `'2026-10-25T09:00:00'` → `'10.25 09:00'` |
| `initialOf`, `roleColorClass` | `src/format.js` | 4주차와 같습니다. |
| `Link` | `react-router` | `state={{ selectedId: 3 }}`를 주면 옮겨 간 화면이 `useLocation()`으로 그 번호를 꺼냅니다. |

**순서**

1. 같은 파일 안, 컴포넌트 함수 아래에 이름 칸을 그리는 작은 컴포넌트를 하나 더 둡니다(데모는 `RecordTitle`). `teamId`와 `record`를 받습니다. 위에서부터 차례로 보고 처음 맞는 것 하나만 그립니다.
   - `reportId`가 `null`이 아니면(보고서 줄과 파트 줄): `b`로 `title`. 누를 수 없습니다. 보고서 화면은 넘겨받은 번호로 상세를 열지 않기 때문입니다.
   - `deliverableId`가 있으면: `Link.record-link`로 `title`. 주소 `/teams/{teamId}/deliverables`, `state`에 `selectedId: deliverableId`
   - `contributionId`가 있으면: `Link.record-link`로 `title`. 주소 `/teams/{teamId}/contributions`, `state`에 `selectedId: contributionId`
   - 모두 아니면 `null`을 돌려줍니다(아무것도 그리지 않음).

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4). 옮겨 간 화면(`DeliverablesPage`, `ContributionsPage`)이 `selectedId`로 상세를 여는 일은 김효민의 담당입니다([hyomin.md](hyomin.md)). 그 화면이 아직 껍데기이면 주소만 바뀝니다.

**내보내는 것 (그리는 모양)**

- `div.log.record-row` 한 줄
- `memberName`이 있으면 맨 앞에 `span.av.sm`(끝 두 글자). 평가 시작 줄과 보고서 등록 줄은 조원이 없어서 그리지 않습니다.
- `span.log-text.record-text` 안 차례. 칸이 있을 때만 그립니다.
  1. `b` 조원 이름(`memberName`)
  2. `span.sub` 종류 글자(`RECORD_TYPE_LABELS[type]`)
  3. 조장 교체(`LEADER_CHANGED`) 줄이면 `span` "이전 조장 {targetMemberName}"
  4. 완료확인 줄(`type`이 `'CONFIRMATION'`으로 시작. `startsWith`)이면 `span` "{targetMemberName}의 기록"
  5. 1번 순서의 이름 칸
  6. `reportPartId`가 있으면(파트 줄 세 가지) `span.sub` "보고서 “{reportTitle}”". 보고서 등록 줄은 `title`이 곧 보고서 제목이라서 붙이지 않습니다.
  7. `previousRoleName`이 있으면 `span.sub` "{previousRoleName} →"
  8. `roleName`이 있으면 `span.role` + 색 class: 안에 `span.dot`과 역할명
- 맨 끝에 `time`: `formatShortDateTime(occurredAt)`

### RecordList — `frontend/src/components/RecordList.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `teamId` | 글자 | `'1'` | `RecordsPage`의 `useParams()` 값 |
| `records` | 기록 배열 | `RecordRow`의 `record` 여러 개 | `RecordsPage`. 시간순 탭은 전부, 조원별 탭은 그 조원의 줄만 |
| `emptyText` | 글자 | `'아직 쌓인 기록이 없습니다.'` | `RecordsPage` |

**이미 있는 재료**: `RecordRow`(이번 주에 만듦)

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). 몇 줄인지 세어 보여 주지 않습니다. props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- 기록이 없으면: `div.empty` 안에 `p.sub`로 `emptyText`
- 있으면: 감싸는 태그 없이 줄마다 `<RecordRow teamId={...} record={...} />`를 받은 순서대로 그립니다(배열을 그대로 돌려줌).
  - 줄에는 고유 번호가 없고, 시각과 종류가 같은 줄도 있습니다. 그래서 `key`는 종류, 시각, 순서 번호를 이어 붙인 글자입니다. 예: `'ROLE_ASSIGNED-2026-10-25T09:00:00-4'`

### RecordsPage — `frontend/src/pages/RecordsPage.jsx` (껍데기를 채움)

**받는 것**

| 무엇 | 어디서 | 예 |
|---|---|---|
| `teamId` | `useParams()`. `App.jsx`의 `path="/teams/:teamId/records"`에서 옴 | `'1'` (글자) |

| 부를 함수 | 있는 곳 | 돌려받는 값 |
|---|---|---|
| `getTeam(teamId)` | `src/api/teams.js` | 4주차와 같습니다. |
| `getTeamMembers(teamId)` | `src/api/teams.js` | 4주차와 같습니다. |
| `getTeamRecords(teamId)` | `src/api/records.js` | 기록 배열. 최근 것부터. 없으면 `[]` |

**state**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `team` | `null` | 조 정보 |
| `members` | `[]` | 조원 목록. 조원별 탭의 상자를 만듭니다. |
| `records` | `[]` | 기록 목록 |
| `loading` | `true` | 처음 불러오는 중 |
| `error` | `null` | 불러오기 실패 메시지 |
| `viewTab` | `'시간순'` | 고른 탭 |

**이미 있는 재료**: `PageLoading`, `PageError`, `TopBar`(1주차와 같음), `RecordList`(이번 주에 만듦)

**순서**

1. 함수 밖, 파일 위쪽에 탭 이름 상수를 둡니다: `['시간순', '조원별']`(데모는 `VIEW_TABS`). 바뀌지 않는 값이라 state가 아닙니다.
2. `useEffect`에서 세 API를 `Promise.all`로 부릅니다. 의존 배열은 `[teamId]`입니다. `.then`, `.catch`, `.finally`는 1주차와 같습니다.
3. `loading`이면 `<PageLoading />`, `error`가 있으면 `<PageError message={error} />`
4. 조원별 탭에서는 조원마다 `records`를 `filter`로 골라 `RecordList`에 넘깁니다. 고르는 조건은 "`teamMemberId`가 그 조원의 `id`와 같다" **또는** "`targetTeamMemberId`가 그 조원의 `id`와 같다"입니다. 그래서 그 조원이 한 일과, 그 조원의 기록에 남은 완료확인, 그 조원에게서 넘어간 조장 교체가 함께 나옵니다.

**지키는 규칙**: 이 화면은 기록을 바꾸지 않습니다. 고른 줄의 개수를 세거나 조원끼리 비교하는 값을 만들지 않습니다.

**내보내는 것 (그리는 모양)**

- `TopBar`의 `crumbs`: `[과제 제목, 조 이름, '전체 기록']`
- `main.content` 안 차례
  1. `div.page-head`
     - 왼쪽 `div`: `h1` "전체 기록", `p` "이 조에 쌓인 기록을 있는 그대로 보여 줍니다. 동료평가는 넣지 않습니다."
     - 오른쪽 `div.tabs`: 탭마다 `button`(`type="button"`). 고른 탭은 `tab on`, 나머지는 `tab`. 누르면 `viewTab`을 그 탭으로
  2. 시간순 탭이면: `section.card` 안에 `RecordList`(`records` 전부, `emptyText` "아직 쌓인 기록이 없습니다.")
  3. 조원별 탭이면: 조원마다 `section.card.group` 하나(`key`는 조원의 `id`)
     - `header.group-h`: `h2` 이름. 역할이 있으면 `span.sub` 역할명
     - 그 아래 `RecordList`(4번에서 고른 줄, `emptyText` "이 조원의 기록이 없습니다.")

**정답 확인**: 시작 데이터의 기록은 평가 시작 말고 모두 `2026-10-25T09:00:00`이라서 시각이 `10.25 09:00`으로 같습니다. 순서는 서버가 정한 순서입니다.

| 계정 | 주소와 탭 | 보여야 하는 것 (위에서부터) |
|---|---|---|
| student01 | `/teams/1/records` 시간순 | 박도윤 "담당 기여 항목 등록" 회의록 정리(링크) → 이서연 "산출물 업로드" API 명세.txt(링크) ● 백엔드 → 김민준 "산출물 업로드" 기획서.txt(링크) ● 기획 → "역할 지정" 줄이 김민준 기획, 이서연 백엔드, 박도윤 프론트엔드, 최서윤 디자인, 정하준 발표 순서 |
| student01 | `/teams/1/records` 조원별 | 상자 5개가 조원 목록 순서. 김민준 상자에 기획서.txt 업로드와 기획 역할 지정. 박도윤 상자에 회의록 정리 등록과 프론트엔드 역할 지정 |
| student01 | 위 화면에서 "API 명세.txt"를 누름 | 주소가 `/teams/1/deliverables`로 바뀜 |
| student02 | `/teams/3/records` 시간순 | 맨 위에 이름 없이 "평가 시작. 기록 단계에서 평가 단계로 바뀜" `10.31 09:00` → 박도윤 "완료확인" 이서연의 기록 자료 취합 → 김민준 "완료확인" 이서연의 기록 최종 보고서.txt → 이서연 "완료 보고" 자료 취합 → 이서연 "담당 기여 항목 등록" 자료 취합 → 이서연 "산출물 업로드" 최종 보고서.txt ● 백엔드 → 역할 지정 3줄(김민준 기획, 이서연 백엔드, 박도윤 발표) |
| student02 | `/teams/3/records` 조원별 | 이서연 상자에 다른 조원이 남긴 완료확인 2줄도 함께 보임. 박도윤 상자에 자신이 남긴 완료확인 줄이 보임 |
| professor | `/teams/2/records` | 2조의 기록이 보임. 쓰기 버튼 없음 |
| student06 | `/teams/1/records` | `PageError`. 서버가 403을 줌 |

5주차 정답 확인처럼 역할을 바꾸거나 조장을 바꾼 뒤 열면 맨 위에 새 줄이 생깁니다.

- 역할 변경: "이서연 역할 변경 백엔드 → ● 데이터"
- 조장 교체: "이서연 조장으로 교체 이전 조장 김민준". 조원별 탭에서는 이서연 상자와 김민준 상자에 모두 보입니다.

보고서 줄은 시작 데이터에 없습니다. 보고서 화면은 팀 조장의 담당이라 아직 없을 수 있습니다. 그때는 가짜 API를 켠 채로 PowerShell에서 아래 두 요청을 보냅니다. student01(1조 조장)의 token은 `mock-token-2`입니다.

1. `POST http://localhost:3001/teams/1/reports`에 body `{ "title": "중간 보고서" }`
2. `POST http://localhost:3001/reports/1/parts`에 body `{ "title": "3. 구현", "teamMemberId": 2 }`

보내는 방법은 `frontend/README.md`의 "가짜 API 확인"에 있는 `Invoke-RestMethod` 예와 같습니다. 한글이 깨지지 않게 `-ContentType`에는 `application/json; charset=utf-8`을 씁니다. 그다음 `/teams/1/records`를 열면 맨 위에 아래 두 줄이 보여야 합니다.

| 줄 | 보여야 하는 것 |
|---|---|
| 파트 등록 | 이서연 "담당 보고서 파트 등록" **3. 구현** 보고서 “중간 보고서” |
| 보고서 등록 | 이름과 머리글자(`span.av`) 없이 "보고서 등록" **중간 보고서** |

두 줄의 이름은 굵은 글자이고 누를 수 없습니다. 확인이 끝나면 `git restore frontend/db.json`으로 되돌립니다.

## 7주차 — 개인정보 고지

branch 예: `yoon/w7-privacy`. 만들 파일 2개입니다. 둘 다 `pages` 폴더에 있습니다. `RequirePrivacyConsent`는 내 정보를 불러오고 state를 가져서 컴포넌트가 아니라 page입니다(F1).

```
App.jsx(이미 연결됨): RequireLogin ▶ RequirePrivacyConsent(동의했는지 확인) ▶ AppLayout ▶ 각 화면
                                    └─ 동의 전이면 ──Navigate(state.from: 원래 주소)──▶ /privacy

/privacy: RequireLogin ▶ PrivacyNoticePage(고지를 보여 주고 동의를 받음) ──동의──▶ state.from 주소로 돌아감
```

`App.jsx`에서 `/privacy`는 `RequirePrivacyConsent` 바깥에 있습니다. 안에 있으면 동의 전 회원이 고지 화면으로 가려다 다시 고지 화면으로 보내지는 일이 끝없이 되풀이됩니다. `App.jsx`는 이미 이렇게 되어 있으니 고치지 않습니다.

### PrivacyNoticePage — `frontend/src/pages/PrivacyNoticePage.jsx` (껍데기를 채움)

**받는 것**

| 무엇 | 어디서 | 예 |
|---|---|---|
| `location.state?.from` | `useLocation()`. `RequirePrivacyConsent`가 보낼 때 넣음 | `'/teams/2'`. 직접 열었으면 없습니다. 없으면 `'/'`를 씁니다(`?? '/'`). |

| 부를 함수 | 있는 곳 | 돌려받는 값 |
|---|---|---|
| `getMe()` | `src/api/auth.js` | `{ id, email, name, memberType, privacyConsentedAt }`. 동의 전이면 `privacyConsentedAt`이 `null` |
| `consentToPrivacy()` | `src/api/auth.js` | 동의 시각이 담긴 내 정보. 보내는 값은 없습니다. 시각은 서버가 정합니다. |
| `logout()` | `src/api/auth.js` | 없음(204) |

**state**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `me` | `null` | 내 정보 |
| `loading` | `true` | 불러오는 중 |
| `error` | `null` | 불러오기 실패 메시지 |
| `consentError` | `null` | 동의 실패 메시지. 실패해도 고지는 그대로 둡니다. |
| `consenting` | `false` | 동의 요청 중 |

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `PRIVACY_NOTICE_TITLE`, `PRIVACY_NOTICE_DRAFT_BANNER`, `PRIVACY_NOTICE_INTRO`, `PRIVACY_NOTICE_SECTIONS`, `PRIVACY_NOTICE_CONSENT_GUIDE` | `src/constants/privacyNotice.js` | 고지 문구입니다. 문구를 화면 파일에 직접 쓰지 않습니다. `SECTIONS`는 `[{ title, items: [글자, ...] }]` 모양입니다. |
| `removeToken()` | `src/api/token.js` | 화면이 들고 있는 access token을 지웁니다. |
| `formatDateTime` | `src/format.js` | 5주차와 같습니다. |
| `useNavigate`, `useLocation`, `Link` | `react-router` | |

이 화면은 `AppLayout` 바깥이라 왼쪽 메뉴와 `TopBar`가 없습니다. 그래서 `PageLoading`, `PageError` 대신 아래 모양을 직접 그립니다.

**순서**

1. `useEffect`(의존 배열 `[]`)에서 `getMe()`를 부릅니다. `.then`, `.catch`, `.finally`는 1주차와 같습니다.
2. `handleConsent()`: `consentError`를 비우고 `consenting`을 `true`로 바꾼 뒤 `consentToPrivacy()`를 부릅니다.
   - 성공: `navigate(from, { replace: true })`. `replace`는 동의한 뒤 뒤로 가기를 눌러도 고지 화면으로 돌아오지 않게 합니다.
   - 실패: `consentError`에 메시지를 넣고 `consenting`을 `false`로. 3주차처럼 `.finally`를 쓰지 않습니다.
3. `handleLogout()`: `logout()`을 부르고 `.catch`는 아무것도 하지 않습니다. `.finally`에서 `removeToken()`을 부르고 `/login`으로 갑니다. 서버에 닿지 못해도 화면은 로그아웃합니다.
4. 그리기 전에 `consented`를 계산합니다: `me.privacyConsentedAt !== null`

**지키는 규칙**: 동의 버튼과 거절 버튼을 같은 크기로 나란히 둡니다. 미리 체크된 칸 같은 장치로 동의를 유도하지 않습니다.

**내보내는 것 (그리는 모양)**: 세 경우 모두 맨 바깥은 `main.join-page`입니다.

- 불러오는 중: `progress` 하나(`aria-label="안내를 불러오는 중"`, `value` 없음)
- 실패: `section.card.join-box`(`role="alert"`) 안에 `h1` "안내를 불러오지 못했습니다", `p.err` 메시지, `div.row` 안에 `button.btn` "다시 로그인"(`handleLogout`)
- 나머지: `article.card.join-box.notice-box`(껍데기에 이미 있음) 안 차례
  1. `h1` 제목 상수
  2. 초안 표시 상수가 있으면 `p.lockband`로 그 글자
  3. `p` 소개 상수
  4. 구역마다 `section.notice-section`(`key`는 구역 제목): `h2` 구역 제목, `ul` 안에 항목마다 `li`(`key`는 항목 글자)
  5. 이미 동의했으면: `p.sub` "{동의 시각}에 동의했습니다.", `div.row` 안에 `Link.btn` "돌아가기"(주소 `from`)
  6. 동의 전이면: `p.sub` 동의 안내 상수, `consentError`가 있으면 `p.err`(`role="alert"`), `div.row` 안에 `button.btn.primary` "동의합니다"(`consenting`이면 `disabled`)와 `button.btn` "동의하지 않고 로그아웃"

### RequirePrivacyConsent — `frontend/src/pages/RequirePrivacyConsent.jsx` (껍데기를 채움)

지금 껍데기는 확인하지 않고 `<Outlet />`만 돌려줍니다. `Outlet`은 `App.jsx`에서 이 Route 안쪽에 둔 화면이 그려지는 자리입니다.

**받는 것**

| 무엇 | 어디서 | 예 |
|---|---|---|
| `location.pathname` | `useLocation()` | `'/teams/2'`. 지금 열려던 주소입니다. |

| 부를 함수 | 있는 곳 | 돌려받는 값 |
|---|---|---|
| `getMe()` | `src/api/auth.js` | `PrivacyNoticePage`와 같습니다. |
| `logout()` | `src/api/auth.js` | 없음(204) |

**state**: `me`(처음 `null`), `loading`(처음 `true`), `error`(처음 `null`)

**이미 있는 재료**: `Navigate`, `Outlet`, `useLocation`, `useNavigate`(`react-router`), `removeToken`(`src/api/token.js`)

**순서**

1. `useEffect`(의존 배열 `[]`)에서 `getMe()`를 부릅니다. 이 Route는 안쪽 화면을 옮겨 다녀도 다시 만들어지지 않아서, 들어올 때 한 번만 부릅니다.
2. 다시 로그인하는 함수(데모는 `handleLoginAgain`)는 `PrivacyNoticePage`의 `handleLogout`과 같습니다. 내 정보를 받지 못하면 동의했는지 알 수 없어서 안쪽 화면을 열지 않고 다시 로그인하게 합니다.
3. 불러오는 중과 실패는 아래 모양을 돌려줍니다.
4. `me.privacyConsentedAt`이 `null`이면 `<Navigate to="/privacy" replace state={{ from: location.pathname }} />`를 돌려줍니다. `state.from`이 원래 가려던 주소입니다. 동의한 뒤 `PrivacyNoticePage`가 이 주소로 돌려보냅니다. 예: 초대 링크(`/join/...`)를 열었던 학생은 동의한 뒤 합류 화면으로 돌아갑니다.
5. 동의했으면 `<Outlet />`을 돌려줍니다.

**지키는 규칙**: 동의 전 회원의 요청을 서버는 거부하지 않습니다. 동의 전에 다른 화면으로 가지 못하게 막는 것은 이 화면의 일입니다(`docs/api-draft.md`의 "POST /members/me/privacy-consent").

**내보내는 것 (그리는 모양)**

- 불러오는 중: `main.join-page` 안에 `progress`(`aria-label="회원 정보를 불러오는 중"`)
- 실패: `main.join-page` 안에 `section.card.join-box`(`role="alert"`): `h1` "회원 정보를 불러오지 못했습니다", `p.err` 메시지, `div.row` 안 `button.btn` "다시 로그인"
- 동의 전: 화면에 그리는 것 없이 `/privacy`로 보냄
- 동의함: 안쪽 화면(`Outlet`)

**정답 확인**

| 계정 | 하는 일 | 보여야 하는 것 |
|---|---|---|
| student10 (임지아, 동의 전) | 로그인 | 주소가 `/privacy`. 초안 띠, 구역 4개(저장하는 것, 쓰는 목적, 누가 보는지, 보관 기간), "동의합니다"와 "동의하지 않고 로그아웃" |
| student10 | 로그인한 채로 주소창에 `/teams/2/records`를 넣음 | 주소가 다시 `/privacy` |
| student10 | 위 화면에서 "동의합니다" | 주소가 `/teams/2/records`로 돌아가고 2조의 기록이 보임. 뒤로 가기를 눌러도 고지 화면이 나오지 않음 |
| student10 | 동의 뒤 `/privacy`를 직접 엶 | "{오늘 시각}에 동의했습니다."와 "돌아가기" 버튼. 누르면 `/` |
| student10 | 되돌린 뒤 다시 로그인해서 "동의하지 않고 로그아웃" | 로그인 화면. 다시 로그인하면 또 `/privacy` |
| student01 (이미 동의) | 로그인 | 고지 화면 없이 `/`의 "내 과제" |
| student01 | `/privacy`를 직접 엶 | "2026-10-25 09:00:00에 동의했습니다."와 "돌아가기" |

동의하면 `frontend/db.json`의 임지아 `privacyConsentedAt`이 채워집니다. 확인이 끝날 때마다 `git restore frontend/db.json`으로 되돌립니다.

## 8주차 — 내 화면 전체 점검

branch 예: `yoon/w8-check`. 새 파일은 없습니다. 고친 파일만 PR에 담습니다.

이번 주에는 가짜 API가 아니라 실제 서버로 봅니다. 켜는 법은 `frontend/README.md`의 "B. 실제 백엔드로 실행"에 있습니다. `.env.local`을 지우고 `npm run dev`를 다시 켭니다.

**할 일**

1. 아래 표의 화면을 표의 계정으로 하나씩 눌러 봅니다. 데모 화면도 같은 계정으로 열어 나란히 비교합니다.
2. 데모와 다른 점을 고칩니다. 화면이 아니라 서버가 다른 응답을 주면 고치지 않고 캡처해서 단체방에 올립니다. 응답은 브라우저 개발자 도구의 Network 탭에서 봅니다(`/api/...`로 보임).
3. 내 파일의 주석을 다시 읽습니다. 함수마다 무엇을 하는지, 줄마다 무슨 일을 하는지 내 말로 설명할 수 있는지 확인합니다. 설명하지 못하는 줄은 1~7주차 카드의 "순서"를 다시 읽습니다.
4. `node harness/check.mjs`를 실행합니다.

**실제 서버에서 다른 점**

- 실제 서버는 `db.json`을 쓰지 않습니다. `git restore frontend/db.json`으로 데이터가 돌아가지 않습니다. 시작 데이터로 돌아가려면 `backend/README.md`의 "개발 데이터베이스를 처음부터 다시 만들기"를 따릅니다.
- 그래서 데이터를 바꾸는 확인(과제 만들기, 발급, 역할, 조장 교체, 동의)은 한 번에 몰아서 하고, 끝난 뒤 한 번 되돌립니다.
- token은 `mock-token-2` 같은 글자가 아닙니다. 화면에서 로그인해서 봅니다.

**정답 확인 (화면 6개)**

| 화면 | 주소 | professor | student01 (조장) | student02 (조원) |
|---|---|---|---|---|
| 내 과제 | `/` | 과제 2개와 "새 과제" 버튼 | 과제 2개. 버튼 없음 | 과제 2개 |
| 과제의 조 현황 | `/assignments/1` | 조 2개와 "평가 시작" 버튼 | `/teams/1`로 옮겨 감 | `/teams/1`로 옮겨 감 |
| 새 과제 | `/assignments/new` | 3주차 표대로 만들어짐 | 등록하면 "교수만 과제를 만들 수 있습니다" | 같음 |
| 조원과 역할 | `/teams/1/members` | "조장 교체" 버튼과 조장 교체 | 초대 링크, "역할 변경"과 역할 저장 | "이력 보기"만 |
| 전체 기록 | `/teams/1/records`, `/teams/3/records` | 두 탭이 6주차 표와 같음 | 같음 | 같음 |
| 개인정보 고지 | `/privacy` | 동의한 시각과 "돌아가기" | 같음 | 같음 |

동의 전 흐름은 student10으로 7주차 표대로 봅니다. `RequirePrivacyConsent`는 따로 주소가 없고, 이 흐름에서 함께 확인됩니다.

이번 주의 끝은 위 표가 모두 데모와 같은 것입니다. 서버 문제로 다른 칸은 단체방에 올린 캡처를 PR 설명에 적습니다.
