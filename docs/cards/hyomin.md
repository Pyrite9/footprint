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

## 3주차 — 산출물 목록 두 탭

branch 예: `hyomin/w3-deliverables`. 만들 파일 3개입니다. 오른쪽 상세는 4주차에 만듭니다.

```
DeliverablesPage(데이터 3가지를 불러옴, 탭과 고른 줄을 state로 가짐) ──props──▶ DeliverableList(역할별로 그리기만 함)
                                                              └──props──▶ DeliverableTimeList(최신순으로 그리기만 함)
```

### DeliverableList — `frontend/src/components/DeliverableList.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `deliverables` | 산출물 배열(최신순) | `[{ id, roleName, fileName, fileSize, uploaderMemberId, uploaderName, uploadedAt, deletedAt }]` | `DeliverablesPage`의 state |
| `members` | 조원 배열 | `[{ id, memberId, name, roleName, leader }]` | `DeliverablesPage`의 state |
| `uploadRoleName` | 내가 올릴 수 있는 역할 이름. 올릴 수 없으면 `null` | `'백엔드'` | 3주차에는 `null`. 4주차에 `DeliverablesPage`가 정해서 넘김 |
| `selectedId` | 오른쪽에 연 산출물 번호. 없으면 `null` | `2` | `DeliverablesPage`의 state |
| `onSelect` | 파일 이름을 누르면 부르는 함수. 산출물 번호를 넘김 | `onSelect(2)` | `DeliverablesPage`의 `handleSelect` |
| `onUpload` | 묶음의 "파일 올리기"를 누르면 부르는 함수 | `onUpload()` | 3주차에는 넘기지 않음. 4주차에 `handleOpenUpload` |

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `roleNamesOf(members, deliverables)` | `src/format.js` | 지금 맡은 역할과 파일에 남은 역할을 합쳐 가나다순으로 돌려줍니다. 묶음의 순서입니다. |
| `roleColorClass(roleName)` | `src/format.js` | 역할 이름 → `'rc1'` ~ `'rc5'` 색 class |
| `sequenceOf(deliverables, target)` | `src/format.js` | 같은 역할에서 몇 번째로 올린 파일인지 |
| `formatShortDateTime(dateTime)` | `src/format.js` | `'2026-10-25T09:00:00'` → `'10.25 09:00'` |
| `formatFileSize(bytes)` | `src/format.js` | `33` → `'33 B'`, `52344` → `'51.1 KB'` |

**처리**

- 역할마다 그 역할의 산출물만 `filter`로 고릅니다. `deliverables`는 서버가 이미 최신순으로 주므로 다시 정렬하지 않습니다.
- 역할마다 그 역할을 지금 맡은 조원의 이름을 `filter`로 고릅니다.
- 순번에는 그 역할의 산출물이 아니라 `deliverables` 전체를 넘깁니다. `sequenceOf`가 안에서 같은 역할만 셉니다.

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- 바깥: `div.groups`
- 역할마다 `section.card.group` + 그 역할의 색 class 하나
  - 머리(`header.group-h`)
    - 왼쪽 `div`: `h2` 안에 `span.dot`과 역할 이름. 그 아래 `p`에 그 역할을 맡은 조원 이름을 `, `로 이어 씁니다. 맡은 조원이 없으면 "지금 맡은 조원 없음"
    - 이 역할이 `uploadRoleName`과 같으면: `button.btn` "파일 올리기". 누르면 `onUpload()`
  - 그 역할의 파일이 없으면: `p.sub.group-empty` "이 역할로 올린 파일이 아직 없습니다."
  - 있으면: `div.scroll-x` 안에 파일마다 `div.tr.body.cols-group` 한 줄. 고른 줄(`id`가 `selectedId`와 같음)에는 `sel` class를 더합니다. 칸 6개:
    1. `span.sub` "{순번}번째"
    2. `button.cell-btn`. 누르면 `onSelect(산출물 id)`. 안에 `span`으로 파일 이름. 삭제된 파일(`deletedAt`이 `null`이 아님)은 `struck` class
    3. 올린 사람 이름
    4. `span.sub`에 올린 시각(짧은 모양)
    5. `span.sub`에 크기
    6. `span`. 삭제된 파일이면 안에 `span.pill.gray` "삭제됨"

### DeliverableTimeList — `frontend/src/components/DeliverableTimeList.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `deliverables` | 산출물 배열 | `DeliverableList`와 같음 | `DeliverablesPage`의 state |
| `selectedId` | 오른쪽에 연 산출물 번호. 없으면 `null` | `2` | `DeliverablesPage`의 state |
| `onSelect` | 파일 이름을 누르면 부르는 함수 | `onSelect(2)` | `DeliverablesPage`의 `handleSelect` |

**이미 있는 재료**: `roleColorClass`, `sequenceOf`, `formatShortDateTime`, `formatFileSize`(`src/format.js`)

**처리**: `id`가 클수록 나중에 올린 것입니다. 배열을 복사한 뒤 `id`가 큰 것부터 정렬합니다. 원래 배열(props)을 바꾸지 않습니다. 2주차 `RecentDeliverableList`와 같은 방법입니다.

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- 바깥: `section.card.scroll-x`
- 첫 줄 `div.tr.th.cols-time`: `span` 6개 "역할", "파일", "올린 사람", "올린 시각", "크기", "상태"
- 파일마다 `div.tr.body.cols-time` 한 줄. 고른 줄에는 `sel` class를 더합니다. 칸 6개:
  1. `span.role` + 색 class, 안에 `span.dot`, 글 "{역할} {순번}번째"
  2. `button.cell-btn`. 누르면 `onSelect(산출물 id)`. 안의 `span`은 `DeliverableList`와 같습니다(삭제된 파일은 `struck`).
  3. 올린 사람 이름
  4. `span.sub`에 올린 시각(짧은 모양)
  5. `span.sub`에 크기
  6. `span`. 삭제된 파일이면 안에 `span.pill.gray` "삭제됨"

### DeliverablesPage — `frontend/src/pages/DeliverablesPage.jsx` (3주차 부분)

껍데기를 채웁니다.

**받는 것**

| 무엇 | 어디서 | 예 |
|---|---|---|
| `teamId` | `useParams()`. `path="/teams/:teamId/deliverables"` | `'1'` |
| `selectedId` 처음 값 | `useLocation()`의 `state`. 2주차 `RecentDeliverableList`의 파일 이름 `Link`가 넘김 | `{ selectedId: 2 }`. 주소를 직접 열면 `state`가 `null` |

| 부를 함수 | 있는 곳 | 돌려받는 값 |
|---|---|---|
| `getTeam(teamId)` | `src/api/teams.js` | `{ id, name, assignmentId, assignmentTitle, phase, startDate, endDate }` |
| `getTeamMembers(teamId)` | `src/api/teams.js` | `[{ id, memberId, name, roleName, leader }]` |
| `getDeliverables(teamId)` | `src/api/deliverables.js` | 산출물 배열(최신순). 삭제된 산출물도 빠지지 않습니다. |

데모는 `getMe()`도 부릅니다. 내 정보는 4주차에 처음 씁니다. 그래서 3주차에는 넣지 않습니다. 변수를 만들고 쓰지 않으면 `npm run lint`에 걸립니다.

**state**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `team` | `null` | 조 정보 |
| `members`, `deliverables` | `[]` | 조원 목록, 산출물 목록 |
| `loading` | `true` | 불러오는 중 |
| `error` | `null` | 불러오기 실패 메시지 |
| `view` | `'role'` | 목록 보기 방식. `'role'`은 역할별, `'time'`은 시간순 |
| `selectedId` | `location.state`에 `selectedId`가 있으면 그 값, 없으면 `null` | 고른 산출물 번호. 4주차부터 오른쪽 상세에 엽니다. |

`location.state`는 주소를 직접 열면 `null`입니다. `null`에서 `.selectedId`를 읽으면 오류가 납니다. 데모는 `?.`와 `??`로 이 경우를 처리합니다.

**순서**

1. `useEffect`에서 3개를 `Promise.all`로 부릅니다. 의존 배열은 `[teamId]`입니다.
2. `.then`에서 응답 3개를 state에 넣습니다. `.catch`는 `error`에, `.finally`는 `loading`을 `false`로 바꿉니다.
3. 파일 이름을 누르면 `handleSelect(산출물 번호)`가 `selectedId`에 그 번호를 넣습니다. 4주차와 8주차에 이 함수에 할 일이 늘어납니다.
4. `loading`이면 `PageLoading`, `error`가 있으면 `PageError`를 돌려줍니다.

**이미 있는 재료**: `useLocation`(`react-router`), `TopBar`, `PageLoading`, `PageError`

**내보내는 것 (그리는 모양)**

- `TopBar`의 `crumbs`: `[과제 제목, 조 이름, '산출물']`
- `div.main-row` 안에 `main.content`. 4주차에 이 `div`의 옆에 오른쪽 상세가 붙습니다.
- `div.page-head`: `h1` "산출물"과 `div.tabs`. 탭은 `button.tab` 2개 "역할별", "시간순"입니다. 지금 `view`의 탭에는 `on` class를 더합니다. 누르면 `view`를 바꿉니다.
- 산출물이 0개이면: `section.card.empty` 안에 굵은 글 "아직 올린 파일이 없습니다", `p.sub` "역할이 정해진 조원이 올리면 여기에 나옵니다."
- 있고 `view`가 `'role'`이면: `<DeliverableList deliverables members uploadRoleName={null} selectedId onSelect />`
- 있고 `view`가 `'time'`이면: `<DeliverableTimeList deliverables selectedId onSelect />`

**정답 확인**

| 계정 | 주소 | 보여야 하는 것 |
|---|---|---|
| student01 (김민준) | `/teams/1/deliverables` | 역할별 탭. 묶음 5개가 기획, 디자인, 발표, 백엔드, 프론트엔드 순서로 나옵니다. 기획 묶음: 맡은 조원 "김민준", 줄 "1번째 · 기획서.txt · 김민준 · 10.25 09:00 · 78 B". 백엔드 묶음: 맡은 조원 "이서연", 줄 "1번째 · API 명세.txt · 이서연 · 10.25 09:00 · 33 B". 디자인(최서윤), 발표(정하준), 프론트엔드(박도윤) 묶음은 "이 역할로 올린 파일이 아직 없습니다." |
| student01 | 같은 화면에서 "시간순" | 표 한 개. "API 명세.txt"(백엔드 1번째)가 위, "기획서.txt"(기획 1번째)가 아래 |
| student01 | 같은 화면에서 파일 이름을 누름 | 그 줄에 `sel` 모양이 붙습니다. 탭을 바꿔도 같은 파일이 골라져 있습니다. |
| student01 | `/teams/1`의 최근 산출물에서 "기획서.txt"를 누름 | 산출물 화면이 열리고 "기획서.txt" 줄이 골라져 있습니다. |
| professor | `/teams/1/deliverables` | student01과 같은 목록 |
| student01 | `/teams/3/deliverables` | 묶음 3개: 기획(김민준, 파일 없음), 발표(박도윤, 파일 없음), 백엔드(이서연, "최종 보고서.txt" 44 B) |
| student06 (강지우, 2조) | `/teams/1/deliverables` | `PageError`. 서버가 403을 줌 |

시작 데이터에는 삭제된 산출물이 없습니다. "삭제됨" 모양은 4주차에 직접 삭제해서 봅니다.

## 4주차 — 파일 올리기와 산출물 상세

branch 예: `hyomin/w4-upload`. 만들 파일 2개, 이어서 채울 파일 1개입니다.

```
DeliverablesPage ──props──▶ DetailPanel(공통 부품) ──children──▶ DeliverableUploadForm(파일을 고르고 올리기를 알림)
                 ──props──▶ DetailPanel(공통 부품) ──children──▶ ConfirmBox(공통 부품. 삭제를 한 번 더 물음)
                                                   └─children──▶ DeliverableDetail(내려받기, 삭제를 알림. 완료확인 자리는 비워 둠)
```

### DeliverableUploadForm — `frontend/src/components/DeliverableUploadForm.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `roleName` | 내 역할 이름 | `'백엔드'` | `DeliverablesPage`의 `myTeamMember.roleName` |
| `selectedFile` | 고른 파일(`File`). 고르지 않았으면 `null` | `File { name: '회의록.txt', size: 120 }` | `DeliverablesPage`의 state |
| `onFileChange` | 파일을 고르면 부르는 함수. `File` 또는 `null`을 넘김 | `onFileChange(file)` | `DeliverablesPage`의 `setSelectedFile` |
| `onUpload` | "올리기"를 누르면 부르는 함수 | `onUpload()` | `DeliverablesPage`의 `handleUpload` |
| `uploading` | 올리는 중이거나 삭제하는 중이면 `true` | `false` | `DeliverablesPage`가 `uploading || deleting`으로 넘김 |

**이미 있는 재료**: `roleColorClass`(`src/format.js`), `Icon`(`src/components/Icon.jsx`, 이름 `upload`)

**처리**

- form을 제출하면 브라우저가 화면을 새로 불러오지 않게 `event.preventDefault()`를 부르고 `onUpload()`를 부릅니다.
- `input type="file"`의 `onChange`에서 고른 파일은 `event.target.files[0]`입니다. 고르지 않고 창을 닫으면 `undefined`입니다. 이때는 `null`로 바꿔서 넘깁니다.
- 파일을 실제로 보내는 일(`FormData`)은 `src/api/deliverables.js`의 `uploadDeliverable`이 합니다. 이 컴포넌트는 `File`을 page에 알리기만 합니다.

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- 바깥: `form.pad-none`
- `dl.props`: `dt` "역할", `dd.role` + 색 class 안에 `span.dot`과 역할 이름
- `label.drop` 안에
  - `<Icon name="upload" />`
  - 굵은 글(`b`): 고른 파일이 있으면 그 파일의 `name`, 없으면 "파일 고르기"
  - `span.sub.small` "20MB까지 올릴 수 있습니다."
  - `input type="file"`
- `p.sub.small` "고친 파일도 덮어쓰지 않고 새로 올립니다. 올릴 때의 역할 이름이 그대로 남습니다."
- `button.btn.primary`(`type="submit"`) "올리기". `uploading`이 `true`이거나 고른 파일이 없으면 `disabled`

### DeliverableDetail — `frontend/src/components/DeliverableDetail.jsx` (새로 만듦)

**받는 것 (props)**

props는 아래 12개를 모두 적습니다. 검사(F4)가 이름 12개를 모두 봅니다. 아래 4개(`confirmations`, `onConfirm`, `onCancelConfirmation`, `confirmationBusy`)는 8주차에 씁니다. 4주차의 page는 이 4개를 넘기지 않습니다.

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `deliverable` | 연 산출물 하나 | `{ id: 2, roleName: '백엔드', fileName: 'API 명세.txt', fileSize: 33, uploaderMemberId: 3, uploaderName: '이서연', uploadedAt: '2026-10-25T09:00:00', deletedAt: null }` | `DeliverablesPage`의 `selectedDeliverable` |
| `deliverables` | 산출물 배열 전체. 순번을 셀 때 씀 | 3주차와 같음 | `DeliverablesPage`의 state |
| `currentMemberId` | 내 회원 번호 | `3` | `DeliverablesPage`의 `me.id` |
| `isMember` | 내가 이 조의 조원이면 `true`. 교수는 `false` | `true` | `DeliverablesPage`가 `myTeamMember !== undefined`로 넘김 |
| `isRecording` | 기록 단계이면 `true` | `true` | `DeliverablesPage`가 `team.phase === 'RECORDING'`으로 넘김 |
| `onDownload` | "내려받기"를 누르면 부르는 함수. 산출물을 넘김 | `onDownload(deliverable)` | `DeliverablesPage`의 `handleDownload` |
| `downloading` | 이 산출물을 내려받는 중이면 `true` | `false` | `DeliverablesPage`가 `downloadingId === selectedDeliverable.id`로 넘김 |
| `onDelete` | "삭제"를 누르면 부르는 함수 | `onDelete()` | `DeliverablesPage`. 확인 상자를 엽니다. |
| `confirmations` | 완료확인 이력 배열 | 8주차 | 8주차 |
| `onConfirm` | "완료확인"을 누르면 부르는 함수 | 8주차 | 8주차 |
| `onCancelConfirmation` | "확인 취소"를 누르면 부르는 함수 | 8주차 | 8주차 |
| `confirmationBusy` | 완료확인이나 확인 취소를 보내는 중이면 `true` | 8주차 | 8주차 |

이 4개는 받기만 하고 4주차에는 쓰지 않아도 됩니다. `npm run lint`는 함수가 받는 값을 쓰지 않아도 알리지 않습니다. 함수 안에서 만든 변수를 쓰지 않으면 지금처럼 알립니다.

**이미 있는 재료**: `formatDateTime`, `formatFileSize`, `roleColorClass`, `sequenceOf`(`src/format.js`), `Icon`(이름 `download`)

`formatDateTime`은 오른쪽 상세에 쓰는 전체 시각입니다. `'2026-10-25T09:00:00'` → `'2026-10-25 09:00:00'`

**처리**

- 그릴 때 두 값을 만듭니다. state로 두지 않습니다.
  - 삭제됨: `deliverable.deletedAt`이 `null`이 아니면 `true`
  - 내가 올림: `deliverable.uploaderMemberId`가 `currentMemberId`와 같으면 `true`
- 양원야의 근거 패널(`EvidenceSidePanel`)도 이 컴포넌트를 씁니다. 근거 패널은 `isRecording={false}`를 넘기고 `onDelete`를 넘기지 않습니다. 그래서 "기록 단계가 아니면 삭제 버튼을 그리지 않는다"를 꼭 지킵니다. props 이름도 바꾸지 않습니다.

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- 삭제된 산출물이면 맨 위에 `div` 안 `span.pill.gray` "삭제됨 · {삭제 시각(전체)}"
- `dl.props`: `dt`와 `dd` 짝 4개
  - "역할": `dd.role` + 색 class, 안에 `span.dot`, 글 "{역할} {순번}번째"
  - "올린 사람": 이름
  - "올린 시각": 전체 시각
  - "크기": 크기
- 삭제되지 않은 산출물이면 `div.row` 안에
  - `button.btn` "내려받기"(앞에 `<Icon name="download" />`). 누르면 `onDownload(deliverable)`. `downloading`이면 `disabled`
  - 기록 단계이고 내가 올린 산출물이면: `button.btn.danger.push-right` "삭제". 누르면 `onDelete()`
- 삭제된 산출물에는 파일이 없어서 버튼 줄을 그리지 않습니다.
- 그 아래는 완료확인 자리입니다. 4주차에는 비워 둡니다. 8주차에 이 카드의 7주차 `ConfirmationPanel`을 끼웁니다.

### DeliverablesPage — `frontend/src/pages/DeliverablesPage.jsx` (4주차 부분)

3주차 부분에 이어서 채웁니다.

**받는 것 (더 부를 함수)**

| 부를 함수 | 있는 곳 | 돌려받는 값 |
|---|---|---|
| `getMe()` | `src/api/auth.js` | `{ id, email, name, memberType, privacyConsentedAt }` |
| `uploadDeliverable(teamId, file)` | `src/api/deliverables.js` | 저장된 산출물 하나. 모양은 목록의 한 줄과 같습니다. |
| `deleteDeliverable(deliverableId)` | `src/api/deliverables.js` | `deletedAt`이 채워진 산출물 하나 |
| `downloadDeliverable(deliverableId)` | `src/api/deliverables.js` | 파일 본문(`Blob`) |

서버가 거절하면 `.catch`의 `err.message`에 서버가 쓴 문장이 들어 있습니다. 예: "이미 삭제된 산출물입니다". 화면은 이 문장을 그대로 보여 줍니다.

**state (더하는 것)**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `me` | `null` | 내 정보 |
| `actionError` | `null` | 올리기, 삭제, 내려받기 실패 메시지. 실패해도 목록은 그대로 둡니다. |
| `uploadOpen` | `false` | 오른쪽에 올리기 form을 열었으면 `true`. 상세와 올리기 form은 한 번에 하나만 열립니다. |
| `selectedFile` | `null` | 고른 파일 |
| `uploading` | `false` | 올리는 중 |
| `downloadingId` | `null` | 내려받는 중인 산출물 번호 |
| `confirmingDelete` | `false` | 삭제 확인 상자를 열었으면 `true` |
| `deleting` | `false` | 삭제하는 중 |

`uploading`과 `deleting`을 합쳐서 두 버튼을 함께 막습니다. 두 요청이 동시에 끝나면 나중에 끝난 쪽이 옛 `deliverables`로 덮어써서, 먼저 끝난 결과가 사라지기 때문입니다.

**그릴 때 만드는 값 (state로 두지 않음)**

| 이름 | 만드는 법 |
|---|---|
| `myTeamMember` | `members`에서 `memberId`가 `me.id`와 같은 조원. 교수는 `undefined` |
| `isRecording` | `team.phase === 'RECORDING'` |
| `canUpload` | 기록 단계이고, 내가 조원이고, 내 역할이 `null`이 아님 |
| `selectedDeliverable` | `deliverables`에서 `id`가 `selectedId`와 같은 산출물. 없으면 `undefined` |

**이미 있는 재료**

| 재료 | 있는 곳 | 쓰는 법 |
|---|---|---|
| `DetailPanel` | `src/components/DetailPanel.jsx` | `title`, `onClose`를 주고 안에 내용을 넣으면 오른쪽 상세 틀을 그립니다. |
| `ConfirmBox` | `src/components/ConfirmBox.jsx` | `title`, `body`, `okLabel`, `okClass`, `onOk`, `onCancel`, `busy`를 주면 한 번 더 묻는 상자를 그립니다. |
| `saveBlob(blob, fileName)` | `src/saveBlob.js` | 받은 `Blob`을 브라우저의 "다운로드"로 저장합니다. |
| `Icon` | `src/components/Icon.jsx` | 이름 `upload` |

**순서**

1. 3주차에 만든 `Promise.all`에 `getMe()`를 더합니다. `.then`에서 받은 내 정보를 `me`에 넣습니다.
2. `handleSelect(번호)`에 할 일을 더합니다: `actionError`를 지우고, `selectedId`를 넣고, `confirmingDelete`와 `uploadOpen`을 `false`로 돌립니다.
3. `handleOpenUpload()`: `actionError`를 지우고, `selectedId`를 `null`로 두고, `uploadOpen`을 `true`로 바꿉니다.
4. `handleCloseUpload()`: `uploadOpen`을 `false`로, `selectedFile`을 `null`로 돌립니다.
5. `handleUpload()`: `uploadDeliverable(teamId, selectedFile)`을 부릅니다.
   - 성공: 받은 산출물을 목록 **맨 앞**에 더한 새 배열을 넣고, `handleCloseUpload()`를 부릅니다. 서버 목록이 최신순이므로 맨 앞이 맞습니다.
   - 실패: `actionError`에 메시지를 넣습니다. `.finally`에서 `uploading`을 `false`로 돌립니다.
6. `handleDelete(산출물)`: `deleteDeliverable(산출물.id)`를 부릅니다.
   - 성공: 목록에서 그 줄만 받은 값으로 바꾼 새 배열을 넣습니다(`map`). 목록에서 빼지 않습니다. 확인 상자를 닫습니다.
   - 실패: `actionError`. `.finally`에서 `deleting`을 `false`로 돌립니다.
7. `handleDownload(산출물)`: `downloadingId`에 번호를 넣고 `downloadDeliverable(산출물.id)`를 부릅니다. 받은 `Blob`을 `saveBlob(blob, 산출물.fileName)`으로 저장합니다. 서버의 `Content-Disposition` header는 읽지 않습니다. `.finally`에서 `downloadingId`를 `null`로 돌립니다.
8. 데모는 올리기와 삭제 뒤에 목록을 다시 불러오지 않습니다. 서버가 돌려준 한 줄로 목록을 고칩니다. 이 카드도 데모를 따릅니다.

**내보내는 것 (그리는 모양, 3주차에 더하는 것)**

- `TopBar` 안(children): `canUpload`이면 `button.btn.primary` "파일 올리기"(앞에 `<Icon name="upload" />`). 누르면 `handleOpenUpload`
- `TopBar` 아래 띠 3가지
  - 기록 단계이고, 내가 조원이고, 내 역할이 `null`이면: `div.lockband` "역할이 배정되면 산출물을 올릴 수 있습니다."
  - 기록 단계가 아니면: `div.lockband` "평가 단계입니다. 산출물을 더 올리거나 삭제하거나 완료확인할 수 없습니다."
  - `actionError`가 있으면: `div.errband`(`role="alert"`)에 메시지
- `div.main-row`: 상세나 올리기 form이 열려 있으면 class를 `main-row detail-open`으로 바꿉니다.
- `DeliverableList`에 `uploadRoleName={canUpload ? 내 역할 : null}`과 `onUpload={handleOpenUpload}`를 넘깁니다.
- `main.content` 뒤에 오른쪽 상세
  - `uploadOpen`이면: `<DetailPanel title="파일 올리기" onClose={handleCloseUpload}>` 안에 `<DeliverableUploadForm roleName selectedFile onFileChange={setSelectedFile} onUpload={handleUpload} uploading={uploading || deleting} />`
  - `selectedDeliverable`이 있으면: `<DetailPanel title={파일 이름}>`. `onClose`는 `selectedId`를 `null`로 돌립니다. 안에 아래 둘
    - `confirmingDelete`이면 `ConfirmBox`: `title` "이 파일을 삭제할까요?", `body` `파일은 되돌릴 수 없고, 올린 기록은 "삭제됨"으로 남습니다.`, `okLabel` "삭제", `okClass` "danger", `onOk`는 `handleDelete(selectedDeliverable)`, `onCancel`은 상자를 닫음, `busy`는 `uploading || deleting`
    - `<DeliverableDetail>`에 앞 8개 props. `onDelete`는 `confirmingDelete`를 `true`로 바꿉니다.

**정답 확인**

| 계정 | 주소 | 보여야 하는 것 |
|---|---|---|
| student02 (이서연, 백엔드) | `/teams/1/deliverables` | 위쪽에 "파일 올리기" 버튼. 백엔드 묶음 머리에도 "파일 올리기" 버튼. 다른 묶음에는 버튼이 없음 |
| student02 | 같은 화면에서 "파일 올리기" → 파일 고르기 → "올리기" | 오른쪽에 "파일 올리기" 상세(역할 백엔드). 파일을 고르기 전에는 "올리기"가 막혀 있음. 올리면 form이 닫히고, 백엔드 묶음 맨 위에 "2번째" 줄이 생김. 시간순 탭에서도 맨 위 |
| student02 | "API 명세.txt"를 누름 | 상세: 역할 "백엔드 1번째", 올린 사람 이서연, 올린 시각 2026-10-25 09:00:00, 크기 33 B. "내려받기"와 "삭제" 버튼 |
| student02 | 상세에서 "삭제" → 확인 상자 "삭제" | 줄의 파일 이름에 취소선과 "삭제됨". 상세 맨 위에 "삭제됨 · 시각". 내려받기와 삭제 버튼이 사라짐. 순번은 그대로 |
| student01 (김민준, 조장) | `/teams/1/deliverables`에서 "API 명세.txt"를 누름 | "내려받기"만 있고 "삭제"는 없음. 조장도 남의 파일을 지우지 못함. 내려받기를 누르면 "API 명세.txt"가 저장됨 |
| professor | `/teams/1/deliverables` | "파일 올리기" 버튼과 띠가 없음. 상세에는 "내려받기"만 있음 |
| student01 | `/teams/3/deliverables` | 띠 "평가 단계입니다. 산출물을 더 올리거나 삭제하거나 완료확인할 수 없습니다." 올리기 버튼이 없음 |

- 시작 데이터의 조원은 모두 역할이 있습니다. "역할이 배정되면..." 띠는 시작 데이터로 볼 수 없습니다.
- 확인이 끝나면 `git restore frontend/db.json frontend/mock/files`로 가짜 데이터와 시작 파일을 되돌립니다. 가짜 API에서 시작 산출물을 삭제하면 시작 파일도 지워지기 때문입니다.

## 5주차 — 실제 서버에 연결하기

branch 예: `hyomin/w5-real-server`. 새로 만들 파일은 없습니다. 고칠 것이 생긴 화면만 고칩니다.

```
내 화면(TeamPage, DeliverablesPage) ──/api──▶ vite 개발 서버 ──▶ 실제 서버(127.0.0.1:8080) ──▶ PostgreSQL, MinIO
```

**할 일**

1. `frontend/.env.local`을 지웁니다. 이 파일에 가짜 API 주소가 들어 있습니다. 지우면 `.env`의 기본값(`VITE_API_URL=/api`)으로 실제 서버를 부릅니다.
2. 가짜 API(`npm run mock`)를 끕니다. `docs/getting-started.md`의 "실제 서버로 켜기"대로 `infra`, 서버, 화면(`npm run dev`)을 켭니다.
3. 브라우저에서 `http://localhost:5173`을 엽니다. `127.0.0.1`로 열지 않습니다. 로그인 cookie가 실리지 않습니다.
4. 브라우저 개발자 도구(F12)의 Network 탭을 열고 아래 표대로 눌러 봅니다.
   - 요청 주소: `/api/teams/1/deliverables`처럼 `/api`로 시작합니다.
   - 상태 코드와 응답(Response)을 `docs/api-draft.md`와 비교합니다.
5. 문제를 나눕니다.
   - 응답이 `docs/api-draft.md`와 같은데 화면이 데모와 다르면: 화면 문제입니다. 내 파일을 고칩니다.
   - 응답이 `docs/api-draft.md`와 다르거나 500이면: 서버 문제입니다. Network 탭을 캡처해서 단체방에 올립니다. 서버 파일은 고치지 않습니다.
6. 실제 서버는 데이터를 PostgreSQL에 남깁니다. `git restore`로 되돌릴 수 없습니다. 시작 데이터로 돌아가려면 `backend/README.md`의 "개발 데이터베이스를 처음부터 다시 만들기"를 따릅니다.

**가짜 API와 다를 수 있는 것**

- 시작 기록의 시각: 실제 서버는 시작 데이터를 넣은 때의 시각을 씁니다. 가짜 API의 `10.25 09:00`과 다를 수 있습니다. 화면 문제가 아닙니다.
- 내려받은 파일: 실제 서버는 MinIO에 있는 파일 본문을 줍니다. 저장한 파일을 열어서 내용이 있는지 봅니다.

**정답 확인**

| 계정 | 주소 | 보여야 하는 것 |
|---|---|---|
| student01 (김민준, 조장) | `/teams/1` | 2주차 정답과 같음. "기록 단계", "내 역할 기획", "조장", "지금 할 일은 없습니다.", 최근 산출물 2개 |
| student03 (박도윤) | `/teams/1` | 할 일 "완료 보고: 회의록 정리" |
| professor | `/teams/1` | 내 역할과 할 일 상자가 없음 |
| student01 | `/teams/3` | "평가 단계", 할 일 "동료평가 입력하기" |
| student02 (이서연) | `/teams/1/deliverables` | 3~4주차 정답과 같음. 파일 올리기, 내려받기, 삭제가 됨. Network 탭에 업로드 요청이 `POST /api/teams/1/deliverables`, 응답 200 |
| professor | `/teams/1/deliverables` | 목록과 "내려받기"만 |
| student01 | `/teams/3/deliverables` | 평가 단계 띠 |
| student06 (강지우, 2조) | `/teams/1/deliverables` | `PageError`. Network 탭에 403 |

## 6주차 — 기여 항목 목록과 등록

branch 예: `hyomin/w6-contributions`. 만들 파일 2개, 껍데기를 채울 파일 1개입니다. 산출물 화면과 구조가 같습니다. 3~4주차의 `DeliverablesPage`를 옆에 띄워 놓고 비교합니다.

```
ContributionsPage(데이터 4가지를 불러옴, 탭과 입력값을 state로 가짐) ──props──▶ ContributionList(그리기만 함)
                                                              └──props──▶ DetailPanel ──children──▶ ContributionCreateForm(입력을 알림)
```

### ContributionList — `frontend/src/components/ContributionList.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `contributions` | 지금 탭에 맞는 기여 항목 배열 | `[{ id: 1, title: '회의록 정리', assigneeMemberId: 4, assigneeName: '박도윤', createdAt: '2026-10-25T09:00:00', reportMemo: null, reportedAt: null, canceledAt: null }]` | `ContributionsPage`가 탭으로 거른 `shownContributions` |
| `emptyTitle` | 항목이 없을 때 굵게 보일 글 | `'아직 등록한 기여 항목이 없습니다'` | `ContributionsPage` |
| `selectedId` | 오른쪽에 연 항목 번호. 없으면 `null` | `1` | `ContributionsPage`의 state |
| `onSelect` | 항목명을 누르면 부르는 함수. 항목 번호를 넘김 | `onSelect(1)` | `ContributionsPage`의 `handleSelect` |

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `contributionStatusOf(contribution)` | `src/format.js` | 시각으로 상태 이름을 정합니다. `'보고 전'`, `'보고됨'`, `'취소됨'` |
| `CONTRIBUTION_STATUS_PILLS` | `src/format.js` | 상태 이름 → 꼬리표 색 class. `'보고 전'`은 `amber`, `'보고됨'`은 `green`, `'취소됨'`은 `gray` |
| `initialOf(name)` | `src/format.js` | 이름 뒤 두 글자 |
| `formatShortDateTime(dateTime)` | `src/format.js` | 짧은 시각 |

**처리**: 서버가 최근에 등록한 것부터 줍니다. 다시 정렬하지 않습니다. 취소된 항목도 빼지 않습니다.

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- 항목이 0개이면: `section.card.empty` 안에 굵은 글 `emptyTitle`, `p.sub` "조장이 항목을 등록하면 여기에 나옵니다."
- 있으면: `section.card.scroll-x`
  - 첫 줄 `div.tr.th.cols-contribution`: `span` 5개 "항목", "담당", "상태", "등록", "보고"
  - 항목마다 `div.tr.body.cols-contribution` 한 줄. 고른 줄에는 `sel` class를 더합니다. 칸 5개:
    1. `button.cell-btn`. 누르면 `onSelect(항목 id)`. 안에 `span`으로 항목명. 취소된 항목(`canceledAt`이 `null`이 아님)은 `struck` class
    2. `span.row.nowrap` 안에 `span.av.sm`(담당 이름 뒤 두 글자)과 `span`(담당 이름)
    3. `span` 안에 `span.pill` + 상태 색 class, 글은 상태 이름
    4. `span.sub`에 등록 시각(짧은 모양)
    5. `span.sub`에 보고 시각(짧은 모양). 보고하지 않았으면 `-`

### ContributionCreateForm — `frontend/src/components/ContributionCreateForm.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `title` | 입력한 항목명 | `'발표 자료 정리'` | `ContributionsPage`의 state |
| `assigneeId` | 고른 담당 조원의 조 참여 번호(글자). 고르지 않았으면 `''` | `'2'` | `ContributionsPage`의 state |
| `members` | 조원 배열 | `[{ id, memberId, name, roleName, leader }]` | `ContributionsPage`의 state |
| `onTitleChange` | 항목명을 바꾸면 부르는 함수 | `onTitleChange('발표 자료 정리')` | `ContributionsPage`의 `setTitle` |
| `onAssigneeChange` | 담당 조원을 고르면 부르는 함수 | `onAssigneeChange('2')` | `ContributionsPage`의 `setAssigneeId` |
| `onSubmit` | "등록"을 누르면 부르는 함수 | `onSubmit()` | `ContributionsPage`의 `handleCreate` |
| `creating` | 등록하는 중이면 `true` | `false` | `ContributionsPage`의 `busy` |

**처리**

- `option`의 값은 조원의 `id`(조 참여 번호)입니다. `memberId`(회원 번호)가 아닙니다. API가 조 참여 번호(`teamMemberId`)를 받기 때문입니다.
- `select`의 값은 언제나 글자입니다. 숫자로 바꾸는 일은 page가 보낼 때 합니다.
- form을 제출하면 `event.preventDefault()`를 부르고 `onSubmit()`을 부릅니다.

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- 바깥: `form.pad-none`
- `label.field` "항목명" 안에 `input.input`. 값은 `title`, `maxLength`는 255
- `label.field` "담당 조원" 안에 `select.input`. 값은 `assigneeId`. 첫 `option`은 값 `''`, 글 "고르세요". 그 뒤에 조원마다 `option` 하나(값은 조 참여 번호, 글은 이름)
- `p.sub.small` "등록한 항목은 고칠 수 없습니다. 보고 전이면 취소하고 다시 등록합니다."
- `button.btn.primary`(`type="submit"`) "등록". `creating`이 `true`이거나, 항목명이 공백뿐이거나, 담당을 고르지 않았으면 `disabled`

### ContributionsPage — `frontend/src/pages/ContributionsPage.jsx` (6주차 부분)

껍데기를 채웁니다.

**받는 것**

| 무엇 | 어디서 | 예 |
|---|---|---|
| `teamId` | `useParams()`. `path="/teams/:teamId/contributions"` | `'1'` |
| `selectedId` 처음 값 | `useLocation()`의 `state`. 2주차 `TeamTodoList`의 "완료 보고: ..." `Link`가 넘김 | `{ selectedId: 1 }` |

| 부를 함수 | 있는 곳 | 돌려받는 값 |
|---|---|---|
| `getMe()`, `getTeam(teamId)`, `getTeamMembers(teamId)` | `src/api/auth.js`, `src/api/teams.js` | 3~4주차와 같음 |
| `getContributions(teamId)` | `src/api/contributions.js` | 기여 항목 배열(최근 등록한 것부터). 취소된 항목도 빠지지 않습니다. |
| `createContribution(teamId, title, teamMemberId)` | `src/api/contributions.js` | 저장된 항목 하나. 모양은 목록의 한 줄과 같습니다. |

**state**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `me`, `team` | `null` | 내 정보, 조 정보 |
| `members`, `contributions` | `[]` | 조원 목록, 기여 항목 목록 |
| `loading` | `true` | 불러오는 중 |
| `error`, `actionError` | `null` | 불러오기 실패, 등록 실패 메시지 |
| `statusTab` | `'전체'` | 지금 탭 |
| `selectedId` | `location.state`에 `selectedId`가 있으면 그 값, 없으면 `null` | 고른 항목 번호. 7주차부터 오른쪽 상세에 엽니다. |
| `createOpen` | `false` | 오른쪽에 등록 form을 열었으면 `true` |
| `title` | `''` | 입력한 항목명 |
| `assigneeId` | `''` | 고른 담당 조원의 조 참여 번호(글자) |
| `creating` | `false` | 등록하는 중 |

**그릴 때 만드는 값 (state로 두지 않음)**

| 이름 | 만드는 법 |
|---|---|
| `myTeamMember` | 4주차와 같음 |
| `isRecording` | `team.phase === 'RECORDING'` |
| `isRecordingLeader` | 기록 단계이고, 내가 조원이고, 내가 조장(`leader`) |
| `busy` | 6주차에는 `creating`. 7주차에 보고와 취소를 더합니다. |
| `shownContributions` | `statusTab`이 `'전체'`이면 `contributions` 그대로. 아니면 `contributionStatusOf(항목)`이 `statusTab`과 같은 항목만 `filter`로 고름 |

**이미 있는 재료**: `contributionStatusOf`(`src/format.js`), `DetailPanel`, `TopBar`, `PageLoading`, `PageError`, `Icon`(이름 `plus`)

탭 이름 배열 `['전체', '보고 전', '보고됨', '취소됨']`은 데모처럼 이 파일 맨 위에 상수 `STATUS_TABS`로 둡니다. `'전체'`를 뺀 이름은 `contributionStatusOf`가 돌려주는 값과 같아야 합니다.

**순서**

1. `useEffect`에서 `getMe`, `getTeam`, `getTeamMembers`, `getContributions`를 `Promise.all`로 부릅니다. 의존 배열은 `[teamId]`입니다. 3주차 `DeliverablesPage`와 같은 모양입니다.
2. `handleSelect(번호)`: `actionError`를 지우고, `selectedId`를 넣고, `createOpen`을 `false`로 돌립니다.
3. `handleOpenCreate()`: `actionError`를 지우고, `selectedId`를 `null`로 두고, `createOpen`을 `true`로 바꿉니다.
4. `handleCreate()`: `createContribution(teamId, title, Number(assigneeId))`를 부릅니다.
   - 성공: 받은 항목을 목록 맨 앞에 더한 새 배열을 넣습니다. `title`과 `assigneeId`를 비우고, form을 닫고, 새 항목이 보이게 `statusTab`을 `'전체'`로 돌립니다.
   - 실패: `actionError`. `.finally`에서 `creating`을 `false`로 돌립니다.

**내보내는 것 (그리는 모양)**

- `TopBar`의 `crumbs`: `[과제 제목, 조 이름, '기여 항목']`. 안(children)에 `isRecordingLeader`이면 `button.btn.primary` "항목 등록"(앞에 `<Icon name="plus" />`)
- 기록 단계가 아니면: `div.lockband` "평가 단계입니다. 기여 항목을 더 등록, 보고, 취소, 완료확인할 수 없습니다."
- `actionError`가 있으면: `div.errband`(`role="alert"`)
- `div.main-row`. 등록 form이 열려 있으면 `main-row detail-open`
  - `main.content` 안 `div.page-head`
    - 왼쪽 `div`: `h1` "기여 항목", `p` "회의 진행, 자료 취합처럼 파일이 남지 않는 일의 기록입니다."
    - `div.tabs`: 탭마다 `button.tab`. 지금 탭에는 `on`
  - 그 아래 `<ContributionList contributions={shownContributions} emptyTitle selectedId onSelect />`. `emptyTitle`은 항목이 하나도 없으면 "아직 등록한 기여 항목이 없습니다", 있는데 이 탭에 없으면 "이 상태의 항목이 없습니다"
  - `createOpen`이면 `<DetailPanel title="기여 항목 등록">`. `onClose`는 `createOpen`을 `false`로. 안에 `ContributionCreateForm`(`creating={busy}`)

**정답 확인**

| 계정 | 주소 | 보여야 하는 것 |
|---|---|---|
| student01 (김민준, 조장) | `/teams/1/contributions` | "항목 등록" 버튼. 줄 하나: "회의록 정리 · (도윤) 박도윤 · 보고 전 · 10.25 09:00 · -" |
| student01 | 같은 화면에서 탭 | "보고 전": 회의록 정리. "보고됨", "취소됨": "이 상태의 항목이 없습니다" |
| student01 | "항목 등록" → 항목명 "발표 자료 정리", 담당 이서연 → "등록" | form이 닫히고 탭이 "전체"로 돌아가고, 맨 위에 "발표 자료 정리 · 이서연 · 보고 전" 줄이 생김. 담당을 고르기 전에는 "등록"이 막혀 있음 |
| student02 (이서연) | `/teams/1/contributions` | "항목 등록" 버튼이 없음 |
| professor | `/teams/1/contributions` | "항목 등록" 버튼이 없음. 목록은 보임 |
| student01 | `/teams/3/contributions` | 평가 단계 띠. "항목 등록" 버튼이 없음. 줄 하나: "자료 취합 · 이서연 · 보고됨 · 10.25 09:00 · 10.25 09:00" |
| student03 (박도윤) | `/teams/1`의 할 일 "완료 보고: 회의록 정리"를 누름 | 기여 항목 화면이 열리고 "회의록 정리" 줄이 골라져 있음(`sel`). 상세는 7주차에 열림 |
| student06 (강지우, 2조) | `/teams/1/contributions` | `PageError`. 서버가 403을 줌 |

확인이 끝나면 `git restore frontend/db.json`으로 되돌립니다.

## 7주차 — 기여 항목 상세와 완료확인

branch 예: `hyomin/w7-confirmation`. 만들 파일 3개, 이어서 채울 파일 1개입니다. `ConfirmationPanel`은 8주차에 산출물 상세에서도 씁니다.

```
ContributionsPage ──props──▶ DetailPanel ──children──▶ ConfirmBox(보고, 취소를 한 번 더 물음)
                                          └─children──▶ ContributionDetail ──props──▶ ContributionReportForm(메모를 알림)
                                                                            └──props──▶ ConfirmationPanel(확인과 이력을 그림)
```

### ContributionReportForm — `frontend/src/components/ContributionReportForm.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `memo` | 입력한 보고 메모 | `'회의록을 정리해 조 공유 폴더에 올렸습니다.'` | `ContributionDetail`이 `memo`를 그대로 넘김 |
| `onMemoChange` | 메모를 바꾸면 부르는 함수 | `onMemoChange('...')` | `ContributionDetail`이 `onMemoChange`를 그대로 넘김 |
| `onSubmit` | "완료 보고"를 누르면 부르는 함수 | `onSubmit()` | `ContributionDetail`이 `onReport`를 넘김 |
| `reporting` | 보내는 중이면 `true` | `false` | `ContributionDetail`이 `busy`를 넘김 |

**처리**: form을 제출하면 `event.preventDefault()`를 부르고 `onSubmit()`을 부릅니다. 보고를 바로 보내지 않습니다. page가 확인 상자를 엽니다.

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- 바깥: `form.sec`
- `label.field` "완료 보고 메모(필수, 2000자까지)" 안에 `textarea.input`. 값은 `memo`, `maxLength`는 2000, `rows`는 3
- `p.sub.small` "조원과 교수가 이 메모를 봅니다. 보고한 뒤에는 고칠 수 없습니다."
- `button.btn.primary`(`type="submit"`) "완료 보고". `reporting`이 `true`이거나 메모가 공백뿐이면 `disabled`

### ConfirmationPanel — `frontend/src/components/ConfirmationPanel.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `confirmations` | 완료확인 이력 배열(최근 것부터) | `[{ id: 2, deliverableId: null, contributionId: 2, confirmerMemberId: 4, confirmerName: '박도윤', confirmedAt: '2026-10-25T09:00:00', canceledAt: null }]` | `ContributionDetail`, 8주차부터 `DeliverableDetail`도 |
| `currentMemberId` | 내 회원 번호 | `3` | 위와 같음 |
| `canConfirm` | 이 기록을 확인할 수 있는 조원이면 `true` | `true` | 위와 같음 |
| `canCancel` | 기록 단계의 조원이면 `true` | `true` | 위와 같음 |
| `note` | 버튼 아래 안내 문구 | `'취소해도 이력에 남습니다.'` | 위와 같음 |
| `onConfirm` | "완료확인"을 누르면 부르는 함수 | `onConfirm()` | 위와 같음 |
| `onCancel` | "확인 취소"를 누르면 부르는 함수. 내 유효한 확인을 넘김 | `onCancel(myConfirmation)` | 위와 같음 |
| `busy` | 보내는 중이면 `true` | `false` | 위와 같음 |

**이미 있는 재료**: `formatDateTime`, `initialOf`(`src/format.js`)

**처리 (그릴 때 만드는 값)**

| 이름 | 만드는 법 |
|---|---|
| `activeConfirmations` | `canceledAt`이 `null`인 확인만 `filter`로 고름. 지금 유효한 확인 |
| `myConfirmation` | `activeConfirmations`에서 `confirmerMemberId`가 `currentMemberId`와 같은 확인. 없으면 `undefined` |
| `hasCanceled` | 취소된 확인이 하나라도 있으면 `true`. |

**지키는 규칙**

- `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).
- 확인한 사람 수를 세어 보여 주지 않습니다. 확인을 한 줄씩 있는 그대로 보여 줍니다.

**내보내는 것 (그리는 모양)**

- 위 구역 `div.sec`
  - `h3` "완료확인"
  - 유효한 확인이 없으면: `p.sub` "아직 완료확인이 없습니다."
  - 유효한 확인마다 `div.log` 한 줄: `span.av.sm`(이름 뒤 두 글자), `span.log-text`(확인한 사람 이름), `time`(확인 시각, 전체)
  - `canConfirm`이고 내 유효한 확인이 없으면: `button.btn.primary` "완료확인". 누르면 `onConfirm()`. `busy`면 `disabled`
  - `canCancel`이고 내 유효한 확인이 있으면: `button.btn` "확인 취소". 누르면 `onCancel(myConfirmation)`. `busy`면 `disabled`
  - `p.sub.small`에 `note`
- `hasCanceled`이면 아래 구역 `div.sec`
  - `h3` "이력"
  - 모든 확인(취소된 것 포함)마다 `div.log` 한 줄
    - `span.av.sm`(이름 뒤 두 글자)
    - `span.log-text`: 이름. 취소된 확인이면 뒤에 `span.pill.gray` "취소됨"
    - `time`: "확인 {확인 시각}". 취소된 확인이면 줄을 바꾸고(`br`) "취소 {취소 시각}"

### ContributionDetail — `frontend/src/components/ContributionDetail.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `contribution` | 연 항목 하나 | 6주차 `ContributionList`의 한 줄 | `ContributionsPage`의 `selectedContribution` |
| `currentMemberId` | 내 회원 번호 | `4` | `ContributionsPage`의 `me.id` |
| `isMember` | 내가 조원이면 `true`. 교수는 `false` | `true` | `ContributionsPage` |
| `isRecording` | 기록 단계이면 `true` | `true` | `ContributionsPage` |
| `isRecordingLeader` | 기록 단계의 조장이면 `true` | `false` | `ContributionsPage` |
| `memo` | 입력한 보고 메모 | `''` | `ContributionsPage`의 state |
| `onMemoChange` | 메모를 바꾸면 부르는 함수 | | `ContributionsPage`의 `setMemo` |
| `onReport` | 보고 form을 제출하면 부르는 함수 | | `ContributionsPage`. 보고 확인 상자를 엽니다. |
| `onCancel` | "항목 취소"를 누르면 부르는 함수 | | `ContributionsPage`. 취소 확인 상자를 엽니다. |
| `busy` | 등록, 보고, 취소 중 하나를 보내는 중이면 `true` | `false` | `ContributionsPage`의 `busy` |
| `confirmations` | 완료확인 이력 배열 | | `ContributionsPage`의 state |
| `onConfirm` | 완료확인 함수 | | `ContributionsPage`의 `handleConfirm` |
| `onCancelConfirmation` | 확인 취소 함수. 확인 하나를 받음 | | `ContributionsPage`의 `handleCancelConfirmation` |
| `confirmationBusy` | 완료확인이나 확인 취소를 보내는 중이면 `true` | `false` | `ContributionsPage`의 state |

**이미 있는 재료**: `contributionStatusOf`, `CONTRIBUTION_STATUS_PILLS`, `formatDateTime`(`src/format.js`), 이 주에 만드는 `ContributionReportForm`, `ConfirmationPanel`

**처리 (그릴 때 만드는 값)**

| 이름 | 만드는 법 |
|---|---|
| `status` | `contributionStatusOf(contribution)` |
| `beforeReport` | `reportedAt`과 `canceledAt`이 모두 `null`이면 `true` |
| `isMine` | `contribution.assigneeMemberId`가 `currentMemberId`와 같으면 `true` |

`ConfirmationPanel`에 넘길 안내 문구는 컴포넌트 아래에 함수 `confirmNote(isMember, isRecording, isMine)`를 두고 만듭니다. 위에서부터 처음 맞는 문구를 돌려줍니다.

| 조건 | 문구 |
|---|---|
| 조원이 아님 | "교수는 이력만 봅니다." |
| 기록 단계가 아님 | "평가 단계에서는 완료확인을 남길 수 없습니다." |
| 내가 맡은 항목 | "담당 조원은 자기 기록을 확인할 수 없습니다." |
| 그 밖 | "취소해도 이력에 남습니다." |

양원야의 근거 패널(`EvidenceSidePanel`)도 이 컴포넌트를 씁니다. 근거 패널은 `isRecording={false}`, `isRecordingLeader={false}`를 넘기고 동작 함수는 넘기지 않습니다. 그래서 버튼과 form은 아래 조건을 지킬 때만 그립니다.

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**내보내는 것 (그리는 모양)**

- 맨 위 `div` 안 `span.pill` + 상태 색 class, 글은 상태 이름
- `dl.props`: "담당"(이름), "등록"(전체 시각). 보고했으면 "보고"(전체 시각), 취소했으면 "취소"(전체 시각)를 더합니다.
- `reportMemo`가 `null`이 아니면: `div.sec` 안에 `h3` "보고 메모", `div.memo`에 메모
- 기록 단계이고, 보고 전이고, 내가 맡은 항목이면: `<ContributionReportForm memo onMemoChange onSubmit={onReport} reporting={busy} />`
- `isRecordingLeader`이고 보고 전이면: `div` 안 `button.btn.danger` "항목 취소". 누르면 `onCancel()`. `busy`면 `disabled`
- 보고한 항목(`reportedAt`이 `null`이 아님)이면: `<ConfirmationPanel>`
  - `confirmations`, `currentMemberId`는 그대로
  - `canConfirm`: 기록 단계이고, 조원이고, 내가 맡지 않은 항목
  - `canCancel`: 기록 단계이고, 조원
  - `note`: `confirmNote(...)`
  - `onConfirm`, `onCancel={onCancelConfirmation}`, `busy={confirmationBusy}`
- 보고 전 항목과 보고 전에 취소된 항목에는 완료확인 구역이 없습니다.

### ContributionsPage — `frontend/src/pages/ContributionsPage.jsx` (7주차 부분)

6주차 부분에 이어서 채웁니다.

**받는 것 (더 부를 함수)**

| 부를 함수 | 있는 곳 | 돌려받는 값 |
|---|---|---|
| `reportContribution(contributionId, memo)` | `src/api/contributions.js` | 메모와 보고 시각이 담긴 항목 |
| `cancelContribution(contributionId)` | `src/api/contributions.js` | 취소 시각이 담긴 항목 |
| `getContributionConfirmations(contributionId)` | `src/api/confirmations.js` | 완료확인 배열(최근 것부터). 없으면 `[]` |
| `confirmContribution(contributionId)` | `src/api/confirmations.js` | 저장된 확인 하나 |
| `cancelConfirmation(confirmationId)` | `src/api/confirmations.js` | 취소 시각이 담긴 확인 하나 |

**state (더하는 것)**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `memo` | `''` | 입력한 보고 메모 |
| `confirming` | `null` | 열어 둔 확인 상자. `'report'`는 완료 보고, `'cancel'`은 항목 취소 |
| `reporting`, `canceling` | `false` | 보고하는 중, 취소하는 중 |
| `confirmations` | `[]` | 연 항목의 완료확인 이력 |
| `confirmationBusy` | `false` | 완료확인이나 확인 취소를 보내는 중 |

`busy`를 `creating || reporting || canceling`으로 넓힙니다. 4주차와 같은 까닭으로, 목록을 바꾸는 요청 셋은 서로 끝날 때까지 막습니다.

**그릴 때 만드는 값 (더하는 것)**: `selectedContribution`은 `contributions`에서 `id`가 `selectedId`와 같은 항목입니다.

**순서**

1. 두 번째 `useEffect`를 둡니다. 의존 배열은 `[selectedId]`입니다.
   - `selectedId`가 `null`이면 아무것도 하지 않습니다.
   - 아니면 `getContributionConfirmations(selectedId)`를 부르고 받은 배열을 `confirmations`에 넣습니다. 실패하면 `actionError`에 넣습니다.
   - 다른 줄을 빠르게 누르면 늦게 온 옛 응답이 이력을 덮어쓸 수 있습니다. 데모는 `ignore` 변수와 정리 함수(`return () => { ... }`)로 옛 응답을 버립니다. 데모 원본을 읽고 옮기고, 줄마다 내 말로 주석을 답니다.
2. `handleSelect(번호)`에 할 일을 더합니다: `memo`를 비우고, `confirmations`를 `[]`로, `confirming`을 `null`로 돌립니다.
3. `handleReport()`: `reportContribution(selectedId, memo)`. 성공하면 그 줄만 받은 값으로 바꾸고(`map`), `memo`를 비우고, 확인 상자를 닫습니다. `.finally`에서 `reporting`을 `false`로.
4. `handleCancel()`: `cancelContribution(selectedId)`. 성공하면 그 줄만 바꿉니다. 목록에서 빼지 않습니다. `memo`를 비우고 확인 상자를 닫습니다.
5. `handleConfirm()`: `confirmContribution(selectedId)`. 성공하면 받은 확인을 `confirmations` **맨 앞**에 더합니다. 이력은 최근 것부터이기 때문입니다.
6. `handleCancelConfirmation(확인)`: `cancelConfirmation(확인.id)`. 성공하면 `confirmations`에서 그 줄만 받은 값으로 바꿉니다. 이력에서 빼지 않습니다.
7. 3~6 모두 실패하면 `actionError`에 메시지를 넣습니다.

**내보내는 것 (그리는 모양, 6주차에 더하는 것)**

- `div.main-row`: 상세나 등록 form이 열려 있으면 `main-row detail-open`
- `selectedContribution`이 있으면 `<DetailPanel title={항목명}>`. `onClose`는 `selectedId`를 `null`로. 안에 아래 셋
  - `confirming`이 `'report'`이면 `ConfirmBox`: `title` "완료 보고할까요?", `body` "보고한 뒤에는 메모를 고칠 수 없습니다.", `okLabel` "완료 보고", `okClass` "primary", `onOk`는 `handleReport`, `busy`는 `busy`
  - `confirming`이 `'cancel'`이면 `ConfirmBox`: `title` "이 항목을 취소할까요?", `body` `되돌릴 수 없고, 기록은 "취소됨"으로 남습니다.`, `okLabel` "항목 취소", `okClass` "danger", `onOk`는 `handleCancel`
  - 두 상자의 `onCancel`은 `confirming`을 `null`로 돌립니다.
  - `<ContributionDetail>`에 props 14개. `onReport`는 `confirming`을 `'report'`로, `onCancel`은 `'cancel'`로 바꿉니다.
- 팀 조장이 8주차 뒤에 댓글을 끼웁니다.

**정답 확인**

| 계정 | 주소 | 보여야 하는 것 |
|---|---|---|
| student03 (박도윤) | `/teams/1/contributions`에서 "회의록 정리"를 누름 | 상세: "보고 전", 담당 박도윤, 등록 2026-10-25 09:00:00. 보고 form. 메모가 비어 있으면 "완료 보고"가 막혀 있음. 완료확인 구역은 없음 |
| student03 | 메모를 쓰고 "완료 보고" → 확인 상자 "완료 보고" | 상태 "보고됨", "보고" 시각, "보고 메모" 구역. form이 사라짐. 완료확인 구역: "아직 완료확인이 없습니다.", 버튼 없음, "담당 조원은 자기 기록을 확인할 수 없습니다." |
| student02 (이서연) | 보고한 "회의록 정리"를 누름 | "완료확인" 버튼과 "취소해도 이력에 남습니다." 누르면 "(서연) 이서연 · 시각" 줄이 생기고 버튼이 "확인 취소"로 바뀜 |
| student02 | "확인 취소" | 위 구역은 "아직 완료확인이 없습니다."와 "완료확인" 버튼. 아래에 "이력" 구역: 이서연 "취소됨", "확인 시각"과 "취소 시각". 다시 확인하면 새 줄이 생김 |
| student01 (김민준, 조장) | 6주차처럼 새 항목을 등록하고 그 항목을 누름 | "항목 취소" 버튼. 보고 form은 없음(담당이 아님). 누르고 확인하면 "취소됨"과 "취소" 시각. 목록의 항목명에 취소선 |
| student01 | 보고한 "회의록 정리"를 누름 | "항목 취소" 버튼이 없음 |
| professor | `/teams/1/contributions`에서 보고한 항목을 누름 | 버튼 없음. "교수는 이력만 봅니다." |
| student01 | `/teams/3/contributions`에서 "자료 취합"을 누름 | "보고됨". 보고 메모 "자료를 모아 조 공유 폴더에 올렸습니다." 완료확인 "박도윤 · 2026-10-25 09:00:00". 버튼 없음. "평가 단계에서는 완료확인을 남길 수 없습니다." |
| student03 | `/teams/3/contributions`에서 "자료 취합"을 누름 | 내 확인이 있어도 "확인 취소"가 없음. 평가 단계라서 `canCancel`이 `false` |
| student03 | `/teams/1`의 할 일 "완료 보고: 회의록 정리"를 누름(보고 전 상태에서) | 기여 항목 화면이 열리면서 오른쪽에 "회의록 정리" 상세가 바로 열림 |

확인이 끝나면 `git restore frontend/db.json`으로 되돌립니다.

## 8주차 — 산출물 상세에 완료확인 끼우기

branch 예: `hyomin/w8-deliverable-confirm`. 새로 만들 파일은 없습니다. 이어서 채울 파일 2개입니다.

```
DeliverablesPage(이력을 불러옴) ──props──▶ DeliverableDetail ──props──▶ ConfirmationPanel(7주차에 만든 것을 그대로 씀)
```

### DeliverableDetail — `frontend/src/components/DeliverableDetail.jsx` (이어서 채움)

4주차에 비워 둔 완료확인 자리에 이 카드 7주차의 `ConfirmationPanel`을 끼웁니다. 4주차에 받기만 한 props 4개를 이제 씁니다.

**처리**

`ConfirmationPanel`에 넘길 안내 문구는 컴포넌트 아래에 함수 `confirmNote(isMember, isRecording, isDeleted, isMine)`를 두고 만듭니다. 7주차 `ContributionDetail`의 같은 이름 함수에 "삭제됨" 줄이 하나 더 있습니다. 위에서부터 처음 맞는 문구를 돌려줍니다.

| 조건 | 문구 |
|---|---|
| 조원이 아님 | "교수는 이력만 봅니다." |
| 기록 단계가 아님 | "평가 단계에서는 완료확인을 남길 수 없습니다." |
| 삭제된 산출물 | "삭제된 산출물에는 새로 완료확인할 수 없습니다." |
| 내가 올린 산출물 | "올린 조원은 자기 기록을 확인할 수 없습니다." |
| 그 밖 | "취소해도 이력에 남습니다." |

**내보내는 것 (4주차에 더하는 것)**

- 버튼 줄 아래에 `<ConfirmationPanel>`. 삭제된 산출물에도 그립니다. 이력은 삭제된 뒤에도 남기 때문입니다.
  - `confirmations`, `currentMemberId`는 그대로
  - `canConfirm`: 기록 단계이고, 조원이고, 삭제되지 않았고, 내가 올리지 않은 산출물
  - `canCancel`: 기록 단계이고, 조원. 삭제된 산출물에서도 내 확인은 취소할 수 있습니다.
  - `note`: `confirmNote(...)`
  - `onConfirm`, `onCancel={onCancelConfirmation}`, `busy={confirmationBusy}`

### DeliverablesPage — `frontend/src/pages/DeliverablesPage.jsx` (8주차 부분)

4주차 부분에 이어서 채웁니다. 7주차 `ContributionsPage`의 완료확인 부분과 같은 모양입니다.

**받는 것 (더 부를 함수)**

| 부를 함수 | 있는 곳 | 돌려받는 값 |
|---|---|---|
| `getDeliverableConfirmations(deliverableId)` | `src/api/confirmations.js` | 완료확인 배열(최근 것부터). 삭제된 산출물의 이력도 줍니다. |
| `confirmDeliverable(deliverableId)` | `src/api/confirmations.js` | 저장된 확인 하나 |
| `cancelConfirmation(confirmationId)` | `src/api/confirmations.js` | 취소 시각이 담긴 확인 하나 |

**state (더하는 것)**: `confirmations`(처음 `[]`), `confirmationBusy`(처음 `false`)

**순서**

1. 두 번째 `useEffect`(의존 배열 `[selectedId]`)에서 `getDeliverableConfirmations(selectedId)`를 부릅니다. 7주차와 같이 `selectedId`가 `null`이면 부르지 않고, `ignore`로 늦게 온 옛 응답을 버립니다.
2. `handleSelect(번호)`에서 `confirmations`도 `[]`로 비웁니다.
3. `handleConfirm()`: `confirmDeliverable(selectedId)`. 성공하면 받은 확인을 `confirmations` 맨 앞에 더합니다.
4. `handleCancelConfirmation(확인)`: `cancelConfirmation(확인.id)`. 성공하면 그 줄만 받은 값으로 바꿉니다.
5. 둘 다 실패하면 `actionError`에 넣고, `.finally`에서 `confirmationBusy`를 `false`로 돌립니다.

**내보내는 것 (4주차에 더하는 것)**

- `DeliverableDetail`에 나머지 props 4개를 넘깁니다: `confirmations`, `onConfirm={handleConfirm}`, `onCancelConfirmation={handleCancelConfirmation}`, `confirmationBusy`
- 팀 조장이 8주차 뒤에 댓글을 끼웁니다.

### TeamPage — `frontend/src/pages/TeamPage.jsx` (확인만 함)

고치지 않고 할 일 목록만 확인합니다. 2주차에 옮긴 `buildTodos`는 기여 항목 중 **내가 맡았고 보고 전인 항목**을 "완료 보고: {항목명}"으로 넣습니다. 완료확인은 할 일에 넣지 않습니다. 데모의 `buildTodos`에도 완료확인 할 일은 없습니다.

**정답 확인**

| 계정 | 주소 | 보여야 하는 것 |
|---|---|---|
| student03 (박도윤) | `/teams/1/deliverables`에서 "API 명세.txt"를 누름 | 완료확인 구역 "아직 완료확인이 없습니다.", "완료확인" 버튼, "취소해도 이력에 남습니다." 누르면 "(도윤) 박도윤 · 시각" 줄이 생기고 버튼이 "확인 취소"로 바뀜 |
| student03 | "확인 취소" | "이력" 구역에 박도윤 "취소됨". 다시 "완료확인"을 누를 수 있음 |
| student02 (이서연) | 자기 파일 "API 명세.txt"를 누름 | 버튼 없음. "올린 조원은 자기 기록을 확인할 수 없습니다." |
| student02 | student03이 확인한 뒤 "API 명세.txt"를 삭제함 | student03으로 다시 열면 이력은 그대로. "완료확인" 버튼은 없고, 내 확인이 있으면 "확인 취소"는 있음. "삭제된 산출물에는 새로 완료확인할 수 없습니다." |
| professor | `/teams/1/deliverables`에서 아무 파일 | 버튼 없음. "교수는 이력만 봅니다." |
| student01 (김민준) | `/teams/3/deliverables`에서 "최종 보고서.txt"를 누름 | 완료확인 "김민준 · 2026-10-25 09:00:00". 내 확인이어도 "확인 취소"가 없음. "평가 단계에서는 완료확인을 남길 수 없습니다." |
| student01 | 파일 이름 두 개를 빠르게 번갈아 누름 | 지금 연 파일의 이력만 보임. 다른 파일의 이력이 섞이지 않음 |
| student03 | `/teams/1` | 할 일 "완료 보고: 회의록 정리". 7주차처럼 보고하고 돌아오면 이 할 일이 사라짐 |

확인이 끝나면 `git restore frontend/db.json frontend/mock/files`로 되돌립니다.
