# 김효민 (`hyomin`) 입출력 카드

[카드를 읽는 법](README.md)

## 1주차 — 초대 링크 화면

branch 예: `hyomin/w1-join`. 만들 파일 1개입니다. 컴포넌트 없이 화면 하나에 다 그립니다.

### JoinPage — `frontend/src/pages/JoinPage.jsx` (껍데기를 채움)

**받는 것**

| 무엇 | 어디서 | 예 |
|---|---|---|
| `inviteCode` | `useParams()`. `App.jsx`의 `path="/join/:inviteCode"`에서 옴 | `'demo-team-1'` |

| 부를 함수 | 있는 곳 | 돌려받는 값 |
|---|---|---|
| `getJoinPreview(inviteCode)` | `src/api/teams.js` | `{ assignmentTitle, teamName, leaderName }`. 예: `{ assignmentTitle: '발자국 데모 과제', teamName: '1조', leaderName: '김민준' }` |
| `joinTeam(inviteCode)` | `src/api/teams.js` | 합류한 조 `{ id, name, assignmentId, assignmentTitle, phase, startDate, endDate }` |

서버가 거절하면 `.catch`의 `err.message`에 서버가 쓴 문장이 들어 있습니다. 예: "이미 이 과제의 다른 조에 있습니다". 화면은 이 문장을 그대로 보여 줍니다. 문장을 새로 만들지 않습니다.

**state**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `preview` | `null` | 미리보기 |
| `loading` | `true` | 미리보기를 불러오는 중 |
| `error` | `null` | 미리보기 실패 메시지. 있으면 합류 버튼 대신 안내를 보여 줍니다. |
| `joinError` | `null` | 합류 버튼 실패 메시지. 실패해도 미리보기는 그대로 둡니다. |
| `joining` | `false` | 합류 요청 중이면 `true`. 버튼을 막습니다. |

`error`와 `joinError`를 나누는 이유: 미리보기가 실패하면 화면 전체가 안내로 바뀌고, 합류가 실패하면 미리보기 아래에 한 줄만 더합니다.

**이미 있는 재료**

| 재료 | 있는 곳 | 쓰는 법 |
|---|---|---|
| `useParams` | `react-router` | 주소의 `:inviteCode` 자리 값을 꺼냅니다. |
| `useNavigate` | `react-router` | `const navigate = useNavigate()` 다음에 `navigate('/teams/1')`로 화면을 옮깁니다. |
| `Link` | `react-router` | "내 과제로 가기", "취소" 버튼 |

이 화면은 왼쪽 메뉴가 없는 화면입니다. `TopBar`, `PageLoading`, `PageError`를 쓰지 않고 아래 모양을 직접 그립니다.

**순서**

1. `useEffect`에서 `getJoinPreview(inviteCode)`를 부릅니다. 의존 배열은 `[inviteCode]`입니다.
   - 성공: `preview`에 넣고, `error`와 `joinError`를 `null`로 지웁니다.
   - 실패: `preview`를 `null`로 두고 `error`에 메시지를 넣습니다.
   - 데모에는 주소가 빠르게 바뀔 때 늦게 온 옛 응답을 버리는 `ignore` 처리가 더 있습니다. 1주차에는 넣지 않아도 됩니다.
2. 합류 버튼을 누르면 `joinTeam(inviteCode)`를 부릅니다.
   - 성공: 응답의 `id`로 `/teams/{id}`에 갑니다.
   - 실패: `joinError`에 메시지를 넣고 `joining`을 `false`로 돌립니다.

**내보내는 것 (그리는 모양)**

세 경우 모두 바깥은 `main.join-page` 안의 `section.card.join-box`입니다.

| 경우 | 상자 안 |
|---|---|
| 불러오는 중 | 상자에 `aria-busy="true"`. 안에 `p.sub` "초대 링크를 확인하는 중입니다." |
| 미리보기 실패 | 상자에 `role="alert"`. 안에 `h1` "이 링크로 합류할 수 없습니다", `p.err`에 서버 메시지, `div.row` 안에 `Link.btn` "내 과제로 가기"(주소 `/`) |
| 미리보기 성공 | `div` 안에 `h1` "이 조에 합류할까요?"와 `p.sub` "합류하면 이 과제에서 다른 조로 옮길 수 없습니다.". 그 아래 `dl.props` 안에 과제·조·조장(`dt`와 `dd` 짝 3개). `joinError`가 있으면 `p.err`(`role="alert"`). 마지막 `div.row` 안에 `button.btn.primary` "합류"와 `Link.btn` "취소"(주소 `/`) |

`aria-busy`와 `role="alert"`는 화면 읽기 프로그램에 "불러오는 중", "오류"를 알려 줍니다. 모양은 바뀌지 않습니다.

**정답 확인**

| 계정 | 주소 | 보여야 하는 것 |
|---|---|---|
| student01 (김민준) | `/join/demo-team-1` | 미리보기(발자국 데모 과제, 1조, 김민준). "합류"를 누르면 `/teams/1`로 갑니다. 이미 1조라서 서버가 200을 줍니다. |
| student06 (강지우) | `/join/demo-team-1` | "이 링크로 합류할 수 없습니다"와 "이미 이 과제의 다른 조에 있습니다" |
| professor | `/join/demo-team-1` | "이 링크로 합류할 수 없습니다"와 "학생만 조에 합류할 수 있습니다" |
| student01 | `/join/abc` | "이 링크로 합류할 수 없습니다"와 "초대 코드가 올바르지 않습니다" |
| student04 (최서윤) | `/join/demo-evaluation-1` | "이 링크로 합류할 수 없습니다"와 "평가 단계에서는 조 운영과 과정 기록을 바꿀 수 없습니다" |

시작 데이터의 학생은 모두 1번 과제의 조에 이미 있습니다. 그래서 "새로 합류해서 조원이 늘어나는" 경우는 시작 데이터로 볼 수 없습니다.

## 2주차 — 조 홈

branch 예: `hyomin/w2-team`. 만들 파일 3개입니다.

```
TeamPage(데이터 5가지를 불러옴, 할 일 목록을 만듦) ──props──▶ TeamTodoList(그리기만 함)
                                                └──props──▶ RecentDeliverableList(그리기만 함)
```

### TeamTodoList — `frontend/src/components/TeamTodoList.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `todos` | 할 일 배열 | `[{ text: '완료 보고: 회의록 정리', to: '/teams/1/contributions', selectedId: 1 }]` | `TeamPage`가 `buildTodos(...)`로 만들어서 넘김 |

- `text`: 보여 줄 글
- `to`: 누르면 갈 주소
- `selectedId`: 옮겨 간 화면에서 바로 열 줄의 번호. 없으면 `undefined`

**이미 있는 재료**: `Link`(`react-router`), `Icon`(`src/components/Icon.jsx`)

`Link`에 `state={{ selectedId: todo.selectedId }}`를 주면 옮겨 간 화면이 `useLocation()`으로 그 값을 꺼낼 수 있습니다.

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- 바깥: `section.card.pad`, 맨 위 `h2.title` "내가 할 수 있는 일"
- 할 일이 0개이면: `p.sub` "지금 할 일은 없습니다."
- 할 일이 있으면: `div` 안에 할 일마다 `Link.todo` 하나. 안에 `span.todo-text`(글)와 `<Icon name="chevron" />`

### RecentDeliverableList — `frontend/src/components/RecentDeliverableList.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `teamId` | 조 번호 | `1` | `TeamPage`의 `team.id` |
| `deliverables` | 산출물 배열 | `[{ id, roleName, fileName, fileSize, uploaderMemberId, uploaderName, uploadedAt, deletedAt }]` | `TeamPage`의 state |

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `formatShortDateTime(dateTime)` | `src/format.js` | `'2026-11-04T14:30:15'` → `'11.04 14:30'` |
| `roleColorClass(roleName)` | `src/format.js` | 역할 이름 → `'rc1'` ~ `'rc5'` 색 class |
| `sequenceOf(deliverables, target)` | `src/format.js` | 같은 역할에서 몇 번째로 올린 파일인지 |
| `Link` | `react-router` | 산출물 화면으로 가기 |

**처리**: 최근 5개만 보여 줍니다. `id`가 클수록 나중에 올린 것입니다. 정렬할 때는 배열을 복사한 뒤 정렬합니다. 원래 배열(props)을 바꾸지 않습니다.

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- 바깥: `section.card.group`
- 머리(`header.group-h`): `h2` "최근 산출물", `Link.btn` "산출물 전체"(주소 `/teams/{teamId}/deliverables`)
- 0개이면: `div.empty` 안에 굵은 글 "아직 올린 파일이 없습니다", `p.sub` "역할이 정해진 조원이 올리면 여기에 나옵니다."
- 있으면: `div.scroll-x` 안에 파일마다 `div.tr.body.cols-recent` 한 줄. 칸 4개:
  1. 역할: `span.role` + 색 class, 안에 `span.dot`, 글 "{역할} {순번}번째"
  2. 파일 이름: `Link.cell-btn`(주소 `/teams/{teamId}/deliverables`, `state`에 `selectedId: 산출물 id`). 삭제된 파일(`deletedAt`이 `null`이 아님)은 이름에 `struck` class
  3. 올린 사람 이름
  4. `span.sub`에 올린 시각(짧은 모양)

### TeamPage — `frontend/src/pages/TeamPage.jsx` (껍데기를 채움)

**받는 것**

| 무엇 | 어디서 | 예 |
|---|---|---|
| `teamId` | `useParams()`. `path="/teams/:teamId"` | `'1'` |

| 부를 함수 | 있는 곳 | 돌려받는 값 |
|---|---|---|
| `getMe()` | `src/api/auth.js` | `{ id, email, name, memberType, privacyConsentedAt }` |
| `getTeam(teamId)` | `src/api/teams.js` | `{ id, name, assignmentId, assignmentTitle, phase, startDate, endDate }` |
| `getTeamMembers(teamId)` | `src/api/teams.js` | `[{ id, memberId, name, roleName, leader }]`. `id`는 조 참여 번호, `memberId`는 회원 번호 |
| `getDeliverables(teamId)` | `src/api/deliverables.js` | 위 산출물 배열 |
| `getContributions(teamId)` | `src/api/contributions.js` | `[{ id, title, assigneeMemberId, assigneeName, createdAt, reportMemo, reportedAt, canceledAt }]` |
| `getInviteCode(teamId)` | `src/api/teams.js` | `{ inviteCode }`. 조장만 부를 수 있습니다. |
| `getMyEvaluationStatus(teamId)` | `src/api/evaluations.js` | `{ submitted, submittedAt }`. 조원만, 평가 단계에서만 부릅니다. |

**state**: `me`, `team`(처음 `null`), `members`, `deliverables`, `contributions`(처음 `[]`), `inviteCode`, `evaluationStatus`(처음 `null`), `loading`(처음 `true`), `error`(처음 `null`)

**순서**

1. `useEffect`에서 앞의 5개(`getMe`부터 `getContributions`까지)를 `Promise.all`로 부릅니다. 의존 배열은 `[teamId]`입니다.
2. 첫 `.then`이 받는 응답 5개(예: `meData`, `teamData`, `membersData`, ...)를 state에 넣습니다.
3. 같은 `.then` 안에서 내 조 참여 기록을 찾습니다. state(`me`, `members`)가 아니라 **방금 받은 응답**으로 찾습니다. `setMe`를 불러도 state는 다음에 그릴 때 바뀌기 때문에, 이 자리에서 `me`는 아직 `null`입니다.
   - `membersData`에서 `memberId`가 `meData.id`와 같은 조원을 찾습니다. 교수는 조원이 아니라서 찾지 못합니다(`undefined`).
   - 내가 조장이고 `teamData.phase`가 기록 단계이면 `getInviteCode`를 부릅니다.
   - 내가 조원이고 평가 단계이면 `getMyEvaluationStatus`를 부릅니다.
   - 해당하지 않으면 부르지 않고 `null`을 씁니다. 두 결과를 `Promise.all`로 돌려줍니다.
4. 다음 `.then`에서 두 결과를 state에 넣습니다.
   - `inviteCode` state에는 응답 객체가 아니라 그 안의 글자(`inviteData.inviteCode`)를 넣습니다. 부르지 않았으면 `null` 그대로 둡니다. `buildTodos`는 `inviteCode === null`이면 "초대 링크 발급하기"를 할 일에 넣기 때문입니다.
   - `evaluationStatus` state에는 응답 객체(또는 `null`)를 그대로 넣습니다.
5. 그릴 때 내 조 참여 기록(`myTeamMember`)을 `members`와 `me`로 다시 찾습니다. 이 값은 계산할 수 있어서 state로 두지 않습니다.
6. 할 일 목록도 state로 두지 않습니다. 그릴 때 `buildTodos(team, members, contributions, myTeamMember, inviteCode, evaluationStatus)`로 만듭니다. 이 함수는 데모 원본을 읽고 옮기고, 줄마다 내 말로 주석을 답니다.

**이미 있는 재료**: `ASSIGNMENT_PHASE_LABELS`(`src/constants/assignmentPhases.js`), `PHASE_PILLS`, `initialOf`, `roleColorClass`(`src/format.js`), `PageLoading`, `PageError`, `TopBar`

**내보내는 것 (그리는 모양)**

- `TopBar`의 `crumbs`: `[과제 제목, 조 이름, '홈']`
- `div.page-head`
  - 왼쪽 `div`: `h1` 조 이름. 그 아래 `div.row`에 아래 세 가지
    - 단계 꼬리표(`span.pill` + 색). 누구에게나 보입니다.
    - 내가 조원이면: 내 역할(`span.role` + 색, 안에 `span.dot`, "내 역할 {역할}" 또는 "내 역할 없음")
    - 내가 조장이면: `span.pill.blue` "조장"
    - 교수는 `myTeamMember`가 `undefined`입니다. 조건 없이 `myTeamMember.roleName`을 읽으면 오류가 납니다.
  - 오른쪽: `div.stack` 안에 조원마다 `span.av`(이름 뒤 두 글자, `title`에 전체 이름)
- 내가 조원이고 역할이 없고 기록 단계이면: `div.vis` "조장이 역할을 정하면 파일을 올릴 수 있습니다. 그전에도 조의 기록은 볼 수 있습니다."
- 내가 조원이면: `<TeamTodoList todos={...} />`. 교수는 조원이 아니라서 그리지 않습니다.
- `<RecentDeliverableList teamId={team.id} deliverables={deliverables} />`

**정답 확인**

| 계정 | 주소 | 보여야 하는 것 |
|---|---|---|
| student01 (김민준, 1조 조장) | `/teams/1` | "기록 단계", "내 역할 기획", "조장". 할 일은 "지금 할 일은 없습니다."(초대 코드가 이미 있고, 모든 조원에게 역할이 있음). 최근 산출물 2개("API 명세.txt"가 먼저, "기획서.txt"가 다음) |
| student03 (박도윤) | `/teams/1` | 할 일 "완료 보고: 회의록 정리" |
| professor | `/teams/1` | 내 역할과 할 일 상자가 없음. 최근 산출물은 보임 |
| student01 | `/teams/3` | "평가 단계". 할 일 "동료평가 입력하기" |
| student06 (강지우, 2조) | `/teams/1` | `PageError`. 서버가 403을 줌 |
