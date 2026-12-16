# 양원야 (`yangwenya`) 입출력 카드

[카드를 읽는 법](README.md)

1주차와 2주차에는 서버를 부르지 않습니다. `EvaluationPage` 안에 조원 데이터를 상수로 적고, 컴포넌트를 그리는 일만 합니다. 서버에서 불러오는 일은 3주차에 더합니다.

**비교할 데모 화면**: 데모에서 student01(김민준)로 로그인하고 `/teams/3/evaluation`을 엽니다. 3번 조는 평가 단계라서 입력 화면이 나옵니다. 기록 단계인 1번 조(`/teams/1/evaluation`)를 열면 "아직 기록 단계입니다"만 나와서 비교할 수 없습니다.

## 1주차 — 안내 문구와 조원 칩

branch 예: `yangwenya/w1-targets`. 만들 파일 3개입니다.

```
EvaluationPage(상수 데이터, 고른 조원 state) ──────────▶ EvaluationNotice(props 없음)
                                          └──props──▶ EvaluationTargets(칩을 그림, 누르면 알림)
```

### EvaluationNotice — `frontend/src/components/EvaluationNotice.jsx` (새로 만듦)

**받는 것 (props)**: 없습니다.

**이미 있는 재료**

| 재료 | 있는 곳 | 값 |
|---|---|---|
| `EVALUATION_NOTICES` | `src/constants/peerEvaluation.js` | `['업로드 횟수는 기여도가 아닙니다', '점수는 시스템이 계산하지 않습니다']` |

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1).

**내보내는 것 (그리는 모양)**: `ul.notices` 안에 문구마다 `li` 하나. 문구를 직접 쓰지 않고 상수에서 가져옵니다.

### EvaluationTargets — `frontend/src/components/EvaluationTargets.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `targets` | 평가할 조원 배열. `GET /teams/{teamId}/members`의 응답 모양에서 나를 뺀 것 | `[{ id: 12, memberId: 3, name: '이서연', roleName: '백엔드', leader: false }]` | `EvaluationPage` |
| `inputs` | 조원별 입력값. key는 조원의 `id`(조 참여 번호) | 아래 "입력값의 모양" | `EvaluationPage` |
| `selectedId` | 지금 고른 조원의 `id` | `12` | `EvaluationPage`가 계산한 값. 아래 `EvaluationPage`의 "고른 조원" |
| `onSelect` | 칩을 누르면 부를 함수. 누른 조원의 `id`를 넘깁니다. | `(targetId) => ...` | `EvaluationPage` |

**입력값의 모양** (조원 한 명)

```
{ goalSharing: null, roleFulfillment: null, encouragement: null,
  onlineCommunication: null, offlineCommunication: null, progressCheck: null, comment: '' }
```

- 점수 key 6개는 `EVALUATION_CRITERIA`의 `key`와 같습니다.
- 아직 고르지 않은 점수는 `null`, 고른 점수는 `1` ~ `5`입니다.

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `EVALUATION_CRITERIA` | `src/constants/peerEvaluation.js` | 항목 6개. 항목마다 `key`, `name`, `score5`, `score3`, `score1` |
| `initialOf(name)` | `src/format.js` | `'이서연'` → `'서연'` |

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**처리**: 칩마다 입력 상태를 정합니다. 점수를 더하지 않습니다. 빈칸이 남았는지만 봅니다.

| 고른 항목 | 글 | 꼬리표 색 class |
|---|---|---|
| 6개 모두 | 입력함 | `green` |
| 1개 이상 | 입력 중 | `amber` |
| 0개 | 미입력 | `gray` |

**내보내는 것**

- 그리는 모양: `div.targets` 안에 조원마다 `button.target`(`type="button"`). 고른 조원의 칩은 `className`이 `target on`입니다. 칩 안에 `span.av`(이름 뒤 두 글자), `span`(이름), `span.pill` + 색 class(입력 상태)
- 부모에게 알림: 칩을 누르면 `onSelect(그 조원의 id)`

### EvaluationPage — `frontend/src/pages/EvaluationPage.jsx` (1주차 부분)

**받는 것**: 이번 주에는 서버를 부르지 않습니다. 파일 안에 상수를 적습니다.

- 평가할 조원: 3번 조(평가 단계 과제의 1조)에서 김민준을 뺀 2명입니다. 모양은 위 `targets`와 같습니다. 데모 화면과 같은 사람이 나오게 하려고 이 조를 씁니다.

| `id` | `memberId` | `name` | `roleName` | `leader` |
|---|---|---|---|---|
| 12 | 3 | 이서연 | 백엔드 | `false` |
| 13 | 4 | 박도윤 | 발표 | `false` |

- 입력값: 2명 모두 점수가 `null`, 의견이 `''`인 객체입니다. key는 조원의 `id`(12, 13)입니다. 상태가 "미입력"으로 보입니다. 점수 하나를 미리 `5`로 적어 두면 "입력 중"도 볼 수 있습니다.

**state**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `selectedTargetId` | `null` | 사용자가 누른 칩의 조원 `id`. 아직 누르지 않았으면 `null` |

**고른 조원 (state로 두지 않음)**

- 고른 조원(`selectedTarget`)은 `selectedTargetId`와 조원 목록으로 계산합니다. 계산할 수 있는 값이라 state로 두지 않습니다.
- 계산 방법: 조원 목록에서 `id`가 `selectedTargetId`와 같은 조원을 찾습니다. 찾지 못하면(처음에는 `null`이라 찾지 못함) 첫 조원을 고른 것으로 봅니다.
- `EvaluationTargets`의 `selectedId`에는 `selectedTargetId`가 아니라 `selectedTarget.id`를 넘깁니다. `selectedTargetId`를 그대로 넘기면 처음에 아무 칩도 골라지지 않습니다.

**내보내는 것 (그리는 모양)**: 껍데기의 `div.page-head` 아래에 `<EvaluationNotice />`, 그 아래에 `<EvaluationTargets ... />`

**정답 확인**: student01(김민준)로 `/teams/3/evaluation`을 엽니다.

- 안내 문구 2줄이 보입니다.
- 칩 2개(이서연, 박도윤)가 보이고, 첫 칩이 골라져 있습니다.
- 다른 칩을 누르면 그 칩이 골라집니다.
- 데모의 같은 주소에서 보이는 안내 문구와 칩과 같은 모양입니다.

## 2주차 — 점수 입력과 입력 내용 확인

branch 예: `yangwenya/w2-form`. 만들 파일 3개입니다.

```
EvaluationPage(입력값 state, 바꾸는 함수) ──props──▶ EvaluationTargetForm(점수 버튼, 의견 칸)
                                       └──props──▶ EvaluationReview(입력한 값을 보여 줌)
```

### EvaluationTargetForm — `frontend/src/components/EvaluationTargetForm.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `input` | 고른 조원 한 명의 입력값 | `{ goalSharing: 5, roleFulfillment: null, ..., comment: '' }` | `EvaluationPage`의 `inputs[고른 조원 id]` |
| `onScoreChange` | 점수를 누르면 부를 함수. 항목 key와 점수를 넘깁니다. | `(key, score) => ...` | `EvaluationPage` |
| `onCommentChange` | 의견을 바꾸면 부를 함수. 바뀐 글을 넘깁니다. | `(comment) => ...` | `EvaluationPage` |

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `EVALUATION_CRITERIA` | `src/constants/peerEvaluation.js` | 항목 6개 |
| `SCORE_OPTIONS` | 같은 파일 | `[5, 4, 3, 2, 1]` |
| `describeScore(criterion, score)` | 같은 파일 | 2점은 "3점과 1점의 중간", 4점은 "5점과 3점의 중간" |

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4).

**내보내는 것**

- 항목마다 `div.crit` 하나
  - `h3` 항목 이름
  - `div.scores`(`role="group"`, `aria-label`은 "{항목 이름} 점수") 안에 점수마다 `button.score`(`type="button"`). 고른 점수는 `className`이 `score on`이고 `aria-pressed`가 `true`입니다. 2점이나 4점을 골랐으면 버튼 뒤에 `span.sub`로 `describeScore`의 글
  - `div.anchors` 안에 `span` 3개: 5점, 3점, 1점의 기준 문장. 각각 앞에 `b`로 "5점", "3점", "1점". 고른 점수와 같은 줄은 `className="hit"`
- 마지막 `div.crit`: `label.field` "서술 의견(선택, 2000자까지)", 안에 `textarea.input`(`value`는 `input.comment`, `maxLength={2000}`, `rows={3}`)
  - `value`를 꼭 줍니다. 주지 않으면 다른 조원 칩을 눌렀다가 돌아왔을 때 쓴 의견이 화면에서 사라집니다(state에는 남아 있음).
- 부모에게 알림: 점수 버튼을 누르면 `onScoreChange(항목 key, 점수)`, 의견을 바꾸면 `onCommentChange(새 글)`

이 컴포넌트는 입력값을 직접 바꾸지 않습니다. 부모에게 알리기만 합니다. 바꾸는 일은 `EvaluationPage`가 합니다.

### EvaluationReview — `frontend/src/components/EvaluationReview.jsx` (새로 만듦)

**받는 것 (props)**: `targets`, `inputs`. 1주차의 `EvaluationTargets`와 같은 모양입니다.

**이미 있는 재료**: `EVALUATION_CRITERIA`, `initialOf`

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 두 개 그대로입니다(F4).

**내보내는 것 (그리는 모양)**: 조원마다 `div.crit` 하나

- `div.row` 안에 `span.av`(이름 뒤 두 글자), `h3` 이름
- `div.review-cells` 안에 항목마다 `div.review-cell`: `span` 항목 이름, `b` "{점수}점"
- 의견의 앞뒤 공백을 지운 글(`trim()`)이 빈 글이 아니면 `div.memo`에 의견

점수를 더하거나 평균 내지 않습니다. 입력한 그대로 보여 줍니다.

### EvaluationPage — `frontend/src/pages/EvaluationPage.jsx` (2주차 부분)

**state 더하기**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `inputs` | 1주차의 상수 입력값 | 조원별 입력값. 이제 바뀌므로 state입니다. |

**바꾸는 함수 2개** (page 안에 만듭니다)

| 함수 | 받는 것 | 하는 일 |
|---|---|---|
| `handleScoreChange(targetId, key, score)` | 조원 id, 항목 key, 점수 | 그 조원의 그 항목만 바꾼 새 `inputs`를 넣습니다. |
| `handleCommentChange(targetId, comment)` | 조원 id, 새 글 | 그 조원의 의견만 바꾼 새 `inputs`를 넣습니다. |

객체 state는 고치지 않고 새로 만들어 넣습니다. 바깥 객체(`inputs`)와 그 조원의 객체를 둘 다 새로 만들어야 React가 바뀐 것을 압니다. 펼침 문법(`...`)을 씁니다.

**내보내는 것 (그리는 모양)**

1. `<EvaluationNotice />`
2. `<EvaluationTargets ... />`
3. `section.crit-list` 안에 `<EvaluationTargetForm ... />`
   - `input`에는 `inputs[selectedTarget.id]`를 넘깁니다.
   - `onScoreChange`에는 고른 조원의 id를 붙여서 `handleScoreChange`를 부르는 함수를 넘깁니다. `onCommentChange`도 같습니다.
   - `key`에 고른 조원의 id를 줍니다. 조원을 바꾸면 폼이 새로 그려집니다.
4. `section.crit-list` 안에 `<EvaluationReview targets={...} inputs={inputs} />`
   - 데모는 조원 전원의 6개 항목을 모두 고른 뒤에만 "입력 내용 확인" 버튼으로 이 부분을 엽니다. 그래서 데모에서는 점수 없이 "점"만 보이는 칸이 나오지 않습니다.
   - 이번 주에는 폼 아래에 항상 보여 줘도 됩니다. 이때 아직 고르지 않은 점수는 "점"만 보입니다. 버튼과 여는 조건은 나중 주에 더합니다.

**정답 확인**: student01(김민준)로 `/teams/3/evaluation`을 엽니다.

- 점수 버튼을 누르면 그 버튼이 골라지고, 칩의 상태가 "입력 중"으로 바뀝니다. 6개를 다 고르면 "입력함"이 됩니다.
- 다른 조원 칩을 눌렀다가 돌아와도 고른 점수와 쓴 의견이 남아 있습니다.
- 확인 부분에 같은 점수와 의견이 보입니다.
- 점수 버튼, 기준 문장, 의견 칸의 모양이 데모의 같은 주소와 같습니다.

## 3주차 — 동료평가 입력 단계

branch 예: `yangwenya/w3-input`. 새로 만들 파일은 없습니다. `EvaluationPage` 하나를 이어서 채웁니다.

이번 주부터 가짜 API에서 데이터를 불러옵니다. 1주차와 2주차에 적은 상수(평가할 조원, 입력값)는 지웁니다.

```
GET /members/me ──────────────┐
GET /teams/{teamId} ──────────┤
GET /teams/{teamId}/members ──┼──▶ EvaluationPage(me, team, members, status, inputs)
GET .../evaluations/mine ─────┘               │ 나를 뺀 조원(targets)을 계산함
                                              ├──────────▶ EvaluationNotice
                                              ├──props──▶ EvaluationTargets
                                              ├──props──▶ EvaluationTargetForm
                                              ├──props──▶ EvaluationReview
                                              └ 근거 패널 자리: 비워 둠(7주차)
```

### EvaluationPage — `frontend/src/pages/EvaluationPage.jsx` (3주차 부분)

**받는 것**

| 값 | 어디서 | 예 (student01로 3번 조를 열 때) |
|---|---|---|
| `teamId` | 주소의 값(`useParams()`) | `'3'`. 숫자가 아니라 글자입니다. |
| 내 정보 | `GET /members/me` | `{ id: 2, email: 'student01@example.com', name: '김민준', memberType: 'STUDENT', privacyConsentedAt: '...' }` |
| 조 정보 | `GET /teams/{teamId}` | `{ id: 3, name: '1조', assignmentId: 2, assignmentTitle: '발자국 평가 단계 과제', phase: 'EVALUATION', startDate: '2026-09-01', endDate: '2026-10-30' }` |
| 조원 목록 | `GET /teams/{teamId}/members` | `[{ id: 11, memberId: 2, name: '김민준', roleName: '기획', leader: true }, { id: 12, memberId: 3, name: '이서연', ... }, { id: 13, memberId: 4, name: '박도윤', ... }]` |
| 내 제출 여부 | `GET /teams/{teamId}/evaluations/mine` | `{ submitted: false, submittedAt: null }` |

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `getMe()` | `src/api/auth.js` | 내 정보를 가져옵니다. |
| `getTeam(teamId)`, `getTeamMembers(teamId)` | `src/api/teams.js` | 조 정보와 조원 목록을 가져옵니다. |
| `getMyEvaluationStatus(teamId)` | `src/api/evaluations.js` | 내 제출 여부를 가져옵니다. |
| `PageLoading`, `PageError` | `src/components` | 불러오는 중과 실패를 그립니다. `PageError`는 `message`를 받습니다. |
| `TopBar` | `src/components` | 맨 위 상자입니다. `crumbs`에 지금 위치를 넘깁니다. |
| `EVALUATION_CRITERIA` | `src/constants/peerEvaluation.js` | 입력값의 점수 key 6개를 만들 때 씁니다. |

**state**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `me` | `null` | 내 정보 |
| `team` | `null` | 조 정보 |
| `members` | `[]` | 조원 목록. 나도 들어 있습니다. |
| `status` | `null` | 내 제출 여부 |
| `inputs` | `{}` | 조원별 입력값. 2주차와 같은 모양입니다. 이제 불러온 조원으로 만듭니다. |
| `selectedTargetId` | `null` | 1주차와 같습니다. |
| `loading` | `true` | 불러오는 중이면 `true`입니다. |
| `error` | `null` | 불러오기에 실패하면 오류 문장입니다. |

**계산하는 값 (state로 두지 않음)**

| 이름 | 계산 방법 |
|---|---|
| `targets` | 평가할 조원입니다. `members`에서 `memberId`가 `me.id`와 다른 조원만 `filter`로 남깁니다. 조 참여 번호(`id`)가 아니라 회원 번호(`memberId`)로 견줍니다. |
| `selectedTarget` | 1주차와 같습니다. 찾는 목록이 이제 `targets`입니다. |
| `isEvaluationPhase` | `team.phase`가 `'EVALUATION'`이면 `true`입니다. |
| `canInput` | 평가 단계이고 아직 제출하지 않았으면(`status.submitted`가 `false`) `true`입니다. 입력은 이때만 합니다. |

이번 주에는 이 값들을 "불러오는 중"과 "실패" return 아래에서 계산합니다. 그 위에서는 `me`와 `team`이 아직 `null`이기 때문입니다. 7주차에 위로 옮깁니다.

**순서**

1. `useEffect`에서 `Promise.all`로 API 4개를 한 번에 부릅니다. `teamId`가 바뀌면 다시 부릅니다.
2. `.then`에서 받은 값을 각 state에 넣습니다.
3. 같은 `.then`에서 `inputs`를 만듭니다. 평가할 조원마다 점수 6개가 `null`이고 의견이 `''`인 객체를 넣습니다. key는 조원의 `id`입니다.
   - 여기서는 `targets`를 쓰지 않습니다. 방금 넣은 state는 다음에 그릴 때 바뀝니다. 응답으로 받은 조원 목록과 내 정보로 한 번 더 걸러 냅니다.
   - 데모는 이 일을 파일 아래쪽의 함수 `createInputs`로 합니다. 점수 key는 `EVALUATION_CRITERIA`를 돌면서 넣습니다.
4. `.catch`에서 `error`에 오류 문장을 넣습니다. `.finally`에서 `loading`을 `false`로 바꿉니다.
5. `loading`이면 `PageLoading`을, `error`가 있으면 `PageError`를 return 합니다.

**지키는 규칙**: `fetch`를 직접 쓰지 않습니다(F2). 서버 호출은 `.then().catch()`로 씁니다(F6). 계산할 수 있는 값(`targets`, `selectedTarget`)은 state로 두지 않습니다.

**내보내는 것 (그리는 모양)**

1. `TopBar`의 `crumbs`: `[과제 제목, 조 이름, '동료평가']`. 과제 제목은 `team.assignmentTitle`입니다.
2. `main.content` 안의 `div.page-head`에 `h1` "동료평가"
3. 평가 단계이면 `div.vis`: "평가받는 조원을 포함해 조원은 볼 수 없습니다. 교수는 평가자 이름, 점수, 의견을 봅니다."
4. `<EvaluationNotice />`
5. 평가 단계가 아니면 `section`(`className`은 `card empty`): `b` "아직 기록 단계입니다", `p.sub` "동료평가는 평가 단계에서 입력합니다. 과제를 만든 교수가 평가를 시작하면 입력할 수 있습니다."
6. `canInput`이고 `targets`가 비었으면 `section`(`card empty`): `b` "평가할 조원이 없습니다", `p.sub` "조에 자신만 있어서 제출할 평가가 없습니다."
7. `canInput`이고 `targets`가 있으면 2주차의 `EvaluationTargets`, `section.crit-list`(`EvaluationTargetForm`), `section.crit-list`(`EvaluationReview`)를 그립니다. props는 2주차와 같습니다. 조원 목록에는 `targets`를 넘깁니다.
   - `EvaluationReview`는 이번 주에도 폼 아래에 둡니다. 4주차에 확인 단계로 옮깁니다.

근거 패널 자리는 비워 둡니다. 7주차에 `main.content`의 오른쪽에 넣습니다.

**정답 확인**

| 계정 | 주소 | 보여야 하는 것 |
|---|---|---|
| student01(김민준) | `/teams/3/evaluation` | 맨 위에 "발자국 평가 단계 과제", "1조", "동료평가"가 보입니다. 칩 2개(이서연, 박도윤)가 모두 "미입력"입니다. 점수를 누르면 칩이 "입력 중"으로 바뀝니다. |
| student02(이서연) | `/teams/3/evaluation` | 칩 2개(김민준, 박도윤)가 보입니다. 이서연 자신은 칩에 없습니다. |
| student01(김민준) | `/teams/1/evaluation` | 안내 문구 아래에 "아직 기록 단계입니다" 상자만 보입니다. 칩과 폼은 없습니다. |
| professor | `/teams/3/evaluation` | "불러오지 못했습니다" 상자가 보입니다. 교수는 조원이 아니라서 내 제출 여부 API가 403입니다. |

데모의 같은 주소와 비교합니다. 데모에는 "임시 저장" 버튼과 오른쪽 근거 패널이 더 있습니다. 버튼은 4주차, 근거 패널은 7주차에 만듭니다.

## 4주차 — 동료평가 확인과 제출

branch 예: `yangwenya/w4-submit`. 새로 만들 파일은 없습니다. `EvaluationPage`를 이어서 채웁니다.

```
GET .../evaluations/draft ──▶ EvaluationPage(reviewing, draftSavedAt, ...)
                                │
                                ├ 입력 단계 ──▶ EvaluationTargets, EvaluationTargetForm
                                │              "임시 저장" ──▶ PUT .../evaluations/draft
                                │              "입력 내용 확인" ──▶ reviewing을 true로
                                │
                                └ 확인 단계 ──▶ EvaluationReview
                                               "전원 제출" ──▶ POST /teams/{teamId}/evaluations
                                                              ──▶ 응답을 status에 넣음 ──▶ "제출했습니다" 상자
```

### EvaluationPage — `frontend/src/pages/EvaluationPage.jsx` (4주차 부분)

**받는 것 더하기**

| 값 | 어디서 | 예 |
|---|---|---|
| 내 임시 저장 | `GET /teams/{teamId}/evaluations/draft` | `[{ targetTeamMemberId: 12, goalSharing: 5, roleFulfillment: null, ..., comment: null, savedAt: '2026-11-13T21:05:00' }]`. 저장한 적이 없으면 `[]`입니다. |
| 임시 저장의 응답 | `PUT /teams/{teamId}/evaluations/draft` | 저장한 내용입니다. 위와 같은 모양입니다. |
| 제출의 응답 | `POST /teams/{teamId}/evaluations` | `{ submitted: true, submittedAt: '2026-...' }`. `GET .../evaluations/mine`과 같은 모양입니다. |

요청 body는 두 API 모두 `{ evaluations: [...] }`입니다. 배열의 한 줄은 `{ targetTeamMemberId: 조원의 id, goalSharing: 5, ..., comment: '...' }`입니다. `src/api`의 함수가 배열을 `{ evaluations }`로 감싸 줍니다. page는 배열만 넘깁니다.

**이미 있는 재료 더하기**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `getMyEvaluationDrafts(teamId)` | `src/api/evaluations.js` | 임시 저장을 불러옵니다. |
| `saveEvaluationDrafts(teamId, evaluations)` | 같은 파일 | 임시 저장을 합니다. |
| `submitEvaluations(teamId, evaluations)` | 같은 파일 | 전원의 평가를 제출합니다. |
| `formatDateTime(dateTime)` | `src/format.js` | 제출 시각과 저장 시각을 읽기 좋은 글로 바꿉니다. |

**state 더하기**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `reviewing` | `false` | `true`이면 입력 단계 대신 확인 단계를 보여 줍니다. |
| `actionError` | `null` | 버튼을 눌러서 난 오류 문장입니다. 화면 전체를 `PageError`로 바꾸지 않고 위에 띠로 보여 줍니다. |
| `submitting` | `false` | 제출 요청 중이면 `true`입니다. 버튼을 두 번 누르지 못하게 합니다. |
| `draftSavedAt` | `null` | 마지막으로 임시 저장한 시각입니다. |
| `savingDraft` | `false` | 임시 저장 요청 중이면 `true`입니다. |

**계산하는 값 더하기 (state로 두지 않음)**

| 이름 | 계산 방법 |
|---|---|
| `notFilledTargets` | `targets` 중에서 6개 항목을 아직 다 고르지 않은 조원입니다. 데모는 파일 아래쪽의 함수 `isFilled(input)`로 봅니다. 이 함수는 `EVALUATION_CRITERIA.every`로 모든 항목의 점수가 `null`이 아닌지 봅니다. |

점수를 더하지 않습니다. 빈칸이 있는지만 봅니다.

**순서**

1. 처음 불러오기의 `Promise.all`에 `getMyEvaluationDrafts(teamId)`를 더합니다.
2. 3주차의 `inputs` 만들기에 임시 저장을 넣습니다.
   - 조원마다 임시 저장에서 `targetTeamMemberId`가 그 조원의 `id`와 같은 줄을 찾습니다.
   - 찾으면 점수 6개를 그 줄의 값으로 채웁니다. 찾지 못하면 3주차처럼 `null`입니다.
   - 서버는 빈 의견을 `null`로 돌려줍니다. `textarea`의 `value`는 글자여야 합니다. 그래서 의견이 `null`이면 `''`로 바꿔 넣습니다.
3. 임시 저장이 하나라도 있으면 첫 줄의 `savedAt`을 `draftSavedAt`에 넣습니다. 한 번에 저장한 줄은 시각이 모두 같습니다.
4. "임시 저장" 버튼의 함수(`handleSaveDraft`)
   - `actionError`를 비우고 `savingDraft`를 `true`로 바꿉니다.
   - `targets`를 `map`으로 돌려 요청 배열을 만듭니다. 한 줄은 `targetTeamMemberId`에 조원의 `id`를 넣고, 이어서 `inputs[조원의 id]`를 펼칩니다(`...`). 고르지 않은 점수는 `null` 그대로 보냅니다.
   - 성공하면 응답 첫 줄의 `savedAt`을 `draftSavedAt`에 넣습니다. 실패하면 `actionError`에 오류 문장을 넣습니다. 끝나면 `savingDraft`를 `false`로 바꿉니다.
   - 저장해도 화면의 입력값은 바꾸지 않습니다.
5. "입력 내용 확인" 버튼: `reviewing`을 `true`로 바꿉니다.
6. "돌아가서 고치기" 버튼: `reviewing`을 `false`로 바꿉니다. 입력값은 그대로 남습니다.
7. "전원 제출" 버튼의 함수(`handleSubmit`)
   - 4와 같은 방법으로 요청 배열을 만들어 `submitEvaluations`를 부릅니다.
   - 성공하면 응답을 `status`에 넣습니다. `status.submitted`가 `true`가 되어 `canInput`이 `false`가 됩니다. 그래서 입력 화면과 확인 화면이 사라지고 "제출했습니다" 상자만 남습니다.
   - 실패하면 `actionError`에 오류 문장을 넣습니다. 끝나면 `submitting`을 `false`로 바꿉니다.
   - 데모는 4와 7의 함수에 `targets`를 인자로 넘깁니다.

**지키는 규칙**: 서버 호출은 `.then().catch().finally()`로 씁니다(F6). 배열과 객체 state는 고치지 않고 새로 만들어 넣습니다. 제출한 평가는 고칠 수 없습니다. 그래서 제출한 뒤에는 입력 화면을 다시 보여 주지 않습니다.

**내보내는 것 (그리는 모양)**

1. `actionError`가 있으면 `TopBar` 바로 아래에 `div.errband`(`role="alert"`)로 오류 문장을 보여 줍니다.
2. `div.page-head`: 제출했으면 `h1` 옆에 `span`(`className`은 `pill green`) "제출함 · {제출 시각}"
3. 제출했으면 `EvaluationNotice` 아래에 `section`(`card empty`): `b` "동료평가를 제출했습니다", `p.sub` "제출 시각: {제출 시각}. 제출한 평가는 고칠 수 없습니다."
4. 입력 단계(`canInput`이고, 조원이 있고, `reviewing`이 `false`): 3주차의 `EvaluationTargets`와 `EvaluationTargetForm`을 그립니다. 폼과 같은 `section.crit-list` 안에서 폼 아래에 `div.crit`를 하나 더합니다.
   - 그 안에 `div`(`row between`). 왼쪽 `div`에는 문장을 둡니다.
     - `p.sub`: 남은 조원이 있으면 "조원 전원의 6개 항목을 모두 입력해야 다음으로 넘어갑니다. 남은 조원: 이서연, 박도윤". 남은 조원이 없으면 "입력 내용을 확인한 뒤 전원을 한 번에 제출합니다." 남은 조원의 이름은 `', '`로 잇습니다.
     - `p`(`sub small`): "임시 저장한 내용은 교수에게 보이지 않고, 제출하기 전까지 미제출로 남습니다."
     - `draftSavedAt`이 있으면 `p`(`sub small`): "임시 저장 시각: {저장 시각}"
   - 오른쪽 `div.row`에는 버튼 2개를 둡니다.
     - `button.btn` "임시 저장". `savingDraft`이면 `disabled`입니다.
     - `button`(`btn primary`) "입력 내용 확인". `savingDraft`이거나 남은 조원이 있으면 `disabled`입니다.
5. 확인 단계(`canInput`이고 `reviewing`이 `true`): `section.crit-list` 안에 둡니다.
   - `<EvaluationReview />`. 3주차까지 폼 아래에 있던 것을 여기로 옮깁니다.
   - `div.confirm`: `h2` "이 내용으로 전원의 평가를 제출할까요?", `p.sub` "제출한 평가는 고칠 수 없습니다.", `div.row` 안에 `button`(`btn primary`) "전원 제출"과 `button.btn` "돌아가서 고치기". 두 버튼 모두 `submitting`이면 `disabled`입니다.

**정답 확인**: student01(김민준)로 `/teams/3/evaluation`을 엽니다.

- 처음에는 "입력 내용 확인" 버튼이 눌리지 않습니다. 남은 조원에 "이서연, 박도윤"이 보입니다.
- 이서연의 6개 항목만 고르면 남은 조원이 "박도윤"으로 바뀝니다.
- 점수 몇 개를 고르고 "임시 저장"을 누르면 "임시 저장 시각"이 보입니다. 새로고침해도 고른 점수, 쓴 의견, 칩의 입력 상태가 그대로입니다.
- 전원의 6개 항목을 모두 고르면 "입력 내용 확인"이 눌립니다. 누르면 확인 화면이 나옵니다. "돌아가서 고치기"를 누르면 입력한 값이 그대로 있습니다.
- "전원 제출"을 누르면 "동료평가를 제출했습니다" 상자와 초록 꼬리표 "제출함"이 보입니다. 새로고침해도 같습니다.
- 확인이 끝나면 `git restore frontend/db.json`으로 되돌립니다. 되돌려야 다시 제출해 볼 수 있습니다.

## 5주차 — 실제 서버에 연결하기

branch 예: `yangwenya/w5-real-server`. 새로 만들 파일은 없습니다. 화면에 문제가 있을 때만 `EvaluationPage`를 고칩니다.

```
4주차까지: EvaluationPage ──src/api──▶ 가짜 API(.env.local의 주소)
이번 주:   EvaluationPage ──src/api──▶ 실제 서버(Spring)
```

**할 일**

1. `frontend/.env.local`을 지웁니다. 실제 서버를 켜는 방법은 `docs/getting-started.md`의 "실제 서버로 켜기"를 따릅니다.
2. `npm run dev`를 다시 켭니다.
3. 브라우저 개발자 도구의 Network 탭을 열어 둡니다. 아래 표의 계정으로 화면을 눌러 봅니다.
4. 화면이 데모와 다르면 내 코드를 고칩니다.
5. 요청 주소나 응답 모양이 `docs/api-draft.md`와 다르면 서버의 문제입니다. Network 탭을 캡처해서 단체방에 올립니다.

`src/api`의 함수는 바꾸지 않습니다. 같은 함수가 `.env.local`이 있으면 가짜 API를, 없으면 실제 서버를 부릅니다.

**정답 확인**

| 계정 | 주소와 할 일 | 보여야 하는 것 | Network 탭 |
|---|---|---|---|
| student01(김민준, 조장) | `/teams/3/evaluation` | 칩 2개(이서연, 박도윤) | `members/me`, `teams/3`, `teams/3/members`, `evaluations/mine`, `evaluations/draft`가 모두 200 |
| student02(이서연, 조원) | `/teams/3/evaluation` | 칩 2개(김민준, 박도윤) | 위와 같습니다. |
| student01 | `/teams/1/evaluation` | "아직 기록 단계입니다" 상자 | 모두 200 |
| professor | `/teams/3/evaluation` | "불러오지 못했습니다" 상자 | `evaluations/mine`과 `evaluations/draft`가 403 |
| student02 | 점수를 고르고 "임시 저장", 그다음 새로고침 | 저장한 점수와 의견이 남아 있습니다. | `PUT .../evaluations/draft`가 200 |
| student02 | 전원을 입력하고 "전원 제출" | "동료평가를 제출했습니다" 상자 | `POST .../evaluations`가 200 |

실제 서버에서 제출한 평가는 `git restore`로 되돌릴 수 없습니다. 시작 데이터로 돌아가려면 `backend/README.md`의 "개발 데이터베이스를 처음부터 다시 만들기"를 따릅니다.

## 6주차 — 평가 결과

branch 예: `yangwenya/w6-results`. 만들 파일 3개입니다. 2개는 새로 만들고, `EvaluationResultsPage`는 껍데기를 채웁니다.

이 화면은 과제를 만든 교수만 봅니다. 교수인지는 서버가 확인합니다. 조원이 이 주소를 열면 403 오류가 나옵니다.

```
GET /teams/{teamId} ──────────────────┐
GET /teams/{teamId}/members ──────────┤
GET .../evaluations/status ───────────┼──▶ EvaluationResultsPage(고른 조원 state)
GET /teams/{teamId}/evaluations ──────┘        ├──────────▶ EvaluationNotice
                                               ├──props──▶ EvaluationSubmissionList(제출 현황)
                                               ├ 조원 칩(page가 직접 그림)
                                               ├──props──▶ EvaluationResultList(고른 조원이 받은 평가만)
                                               └ 근거 패널 자리: 비워 둠(8주차)
"CSV 내려받기" ──▶ GET .../evaluations/export ──▶ saveBlob으로 파일 저장
```

이 화면의 API 3개(`status`, 평가 결과, `export`)는 팀 조장이 같은 주에 실제 서버로 옮깁니다. 실제 서버에 아직 없으면 가짜 API(`.env.local`)로 확인합니다.

### EvaluationSubmissionList — `frontend/src/components/EvaluationSubmissionList.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `submissions` | 조원별 제출 여부 배열. `GET /teams/{teamId}/evaluations/status`의 응답 그대로입니다. | `[{ teamMemberId: 11, name: '김민준', submitted: true, submittedAt: '2026-11-13T21:10:05' }, { teamMemberId: 12, name: '이서연', submitted: false, submittedAt: null }]` | `EvaluationResultsPage` |

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `initialOf(name)` | `src/format.js` | `'이서연'` → `'서연'` |
| `formatShortDateTime(dateTime)` | 같은 파일 | 제출 시각을 짧은 글로 바꿉니다. |

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4). 몇 명이 제출했는지 세지 않습니다. "3명 중 1명" 같은 글을 만들지 않습니다.

**내보내는 것 (그리는 모양)**

- `section`(`className`은 `card group`) 안에 `header.group-h`, 그 안에 `h2` "제출 현황"
- 조원마다 `div`(`log record-row`) 하나. `key`는 `teamMemberId`입니다.
  - `span`(`av sm`): 이름 뒤 두 글자
  - `span`(`log-text record-text`): 안에 `b` 이름, 그 뒤에 꼬리표. 제출했으면 `span`(`pill green`) "제출함", 아니면 `span`(`pill gray`) "미제출"
  - 제출했으면 맨 뒤에 `time`: 제출 시각(`formatShortDateTime`)

### EvaluationResultList — `frontend/src/components/EvaluationResultList.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `evaluations` | 고른 조원 한 명이 받은 평가 배열입니다. `GET /teams/{teamId}/evaluations`의 응답에서 `targetTeamMemberId`가 고른 조원인 줄만 남긴 것입니다. 거르는 일은 page가 합니다. | `[{ id: 1, evaluatorTeamMemberId: 11, evaluatorName: '김민준', targetTeamMemberId: 12, targetName: '이서연', goalSharing: 5, roleFulfillment: 4, ..., comment: '자료를 잘 정리해 줬습니다.', submittedAt: '2026-11-13T21:10:05' }]` | `EvaluationResultsPage` |

- `comment`는 쓰지 않았으면 `null`입니다.

**이미 있는 재료**: `EVALUATION_CRITERIA`(`src/constants/peerEvaluation.js`), `initialOf`, `formatShortDateTime`(`src/format.js`)

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 `evaluations` 하나입니다(F4). 점수를 더하거나 평균 내지 않습니다. 평가의 순서를 바꾸지 않습니다. 서버가 준 제출 순서 그대로 그립니다.

**내보내는 것 (그리는 모양)**

- 배열이 비었으면 `section`(`card empty`) 안에 `p.sub` "이 조원에 대해 제출된 평가가 아직 없습니다." 이것만 return 합니다.
- 아니면 `section.crit-list` 안에 평가마다 `div.crit` 하나. `key`는 평가의 `id`입니다.
  - `div`(`row between`): 왼쪽 `div.row` 안에 `span.av`(평가자 이름 뒤 두 글자)와 `h3` 평가자 이름. 오른쪽 `span`(`sub small`)에 제출 시각(`formatShortDateTime`)
  - `div.review-cells` 안에 항목마다 `div.review-cell`: `span` 항목 이름, `b` "{점수}점". 2주차 `EvaluationReview`와 같은 모양입니다.
  - `comment`가 `null`이 아니면 `div.memo`에 의견

### EvaluationResultsPage — `frontend/src/pages/EvaluationResultsPage.jsx` (6주차 부분)

**받는 것**

| 값 | 어디서 | 예 (professor로 3번 조를 열 때) |
|---|---|---|
| `teamId` | 주소의 값(`useParams()`) | `'3'` |
| 조 정보 | `GET /teams/{teamId}` | 3주차와 같습니다. |
| 조원 목록 | `GET /teams/{teamId}/members` | 김민준, 이서연, 박도윤 3명. 동료평가 화면과 달리 아무도 빼지 않습니다. |
| 제출 현황 | `GET /teams/{teamId}/evaluations/status` | `EvaluationSubmissionList`의 `submissions`와 같습니다. 시작 데이터에서는 3명 모두 `submitted: false`입니다. |
| 평가 결과 | `GET /teams/{teamId}/evaluations` | `EvaluationResultList`의 한 줄과 같은 모양의 배열입니다. 시작 데이터에서는 `[]`입니다. |
| CSV 파일 | `GET /teams/{teamId}/evaluations/export` | 글이 아니라 파일(Blob)입니다. |

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `getTeam`, `getTeamMembers` | `src/api/teams.js` | 조 정보와 조원 목록 |
| `getEvaluationSubmissions(teamId)` | `src/api/evaluations.js` | 제출 현황 |
| `getTeamEvaluations(teamId)` | 같은 파일 | 평가 결과 |
| `downloadEvaluationCsv(teamId)` | 같은 파일 | CSV 파일을 Blob으로 받습니다. |
| `saveBlob(blob, fileName)` | `src/saveBlob.js` | Blob을 브라우저의 "다운로드"로 저장합니다. |
| `EvaluationNotice` | 1주차에 만든 컴포넌트 | 안내 문구 |
| `Icon` | `src/components` | `name="download"`이면 내려받기 그림입니다. |
| `initialOf` | `src/format.js` | 칩의 이름 뒤 두 글자 |
| `TopBar`, `PageLoading`, `PageError` | `src/components` | 3주차와 같습니다. `TopBar`는 `children`에 받은 버튼을 오른쪽에 둡니다. |

**state**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `team` | `null` | 조 정보 |
| `members` | `[]` | 조원 목록 |
| `submissions` | `[]` | 제출 현황 |
| `evaluations` | `[]` | 평가 결과 전체 |
| `loading` | `true` | 불러오는 중이면 `true` |
| `error` | `null` | 불러오기 오류 문장 |
| `actionError` | `null` | CSV 내려받기 오류 문장 |
| `selectedTargetId` | `null` | 누른 칩의 조원 `id` |
| `exporting` | `false` | CSV를 받는 중이면 `true` |

**계산하는 값 (state로 두지 않음)**

| 이름 | 계산 방법 |
|---|---|
| `selectedTarget` | `members`에서 `id`가 `selectedTargetId`와 같은 조원입니다. 찾지 못하면 첫 조원(조장)입니다. 1주차와 같은 방법입니다. |
| `isEvaluationPhase` | `team.phase`가 `'EVALUATION'`이면 `true` |
| 고른 조원이 받은 평가 | `evaluations`에서 `targetTeamMemberId`가 `selectedTarget.id`와 같은 줄만 `filter`로 남깁니다. `EvaluationResultList`에 이 배열을 넘깁니다. |

이번 주에는 3주차처럼 "불러오는 중" return 아래에서 계산합니다. 8주차에 위로 옮깁니다.

**순서**

1. `useEffect`에서 `Promise.all`로 API 4개(조 정보, 조원 목록, 제출 현황, 평가 결과)를 부릅니다. `.then`, `.catch`, `.finally`는 3주차와 같습니다.
2. 칩을 누르면 `handleSelectTarget(조원의 id)`가 `selectedTargetId`를 바꿉니다.
3. "CSV 내려받기" 버튼의 함수(`handleExport`)
   - `actionError`를 비우고 `exporting`을 `true`로 바꿉니다.
   - `downloadEvaluationCsv(teamId)`를 부르고, 받은 Blob을 `saveBlob`으로 저장합니다.
   - 파일 이름은 "{과제 제목}-{조 이름}-동료평가.csv"입니다. 예: `발자국 평가 단계 과제-1조-동료평가.csv`
   - 실패하면 `actionError`에 넣습니다. 끝나면 `exporting`을 `false`로 바꿉니다.

**지키는 규칙**: 서버 호출은 `.then().catch().finally()`로 씁니다(F6). 합계, 평균, 순위, 건수를 만들지 않습니다. 받은 값을 그대로 보여 줍니다. 조원을 점수로 정렬하지 않습니다.

**내보내는 것 (그리는 모양)**

1. `TopBar`의 `crumbs`: `[과제 제목, 조 이름, '평가 결과']`. 평가 단계이면 `TopBar`의 `children`으로 `button.btn`을 넘깁니다. 안에 `<Icon name="download" />`와 글 "CSV 내려받기"를 둡니다. `exporting`이면 `disabled`입니다.
2. `actionError`가 있으면 `div.errband`(`role="alert"`)
3. `main.content` 안의 `div.page-head`에 `div` 하나. 그 안에 `h1` "평가 결과"와 `p` "평가자가 입력한 그대로 보여 줍니다. 합계, 평균, 순위는 계산하지 않습니다."
4. `<EvaluationNotice />`
5. 평가 단계가 아니면 `section`(`card empty`): `b` "아직 기록 단계입니다", `p.sub` "조 현황에서 평가를 시작하면 조원이 동료평가를 입력하고, 제출한 내용이 여기에 나옵니다."
6. 평가 단계이면 아래 3개를 차례로 그립니다.
   - `<EvaluationSubmissionList submissions={...} />`
   - `div.targets` 안에 조원마다 `button.target`(`type="button"`, `key`는 조원의 `id`). 고른 조원은 `className`이 `target on`입니다. 안에 `span.av`(이름 뒤 두 글자)와 `span`(이름). 누르면 `handleSelectTarget(조원의 id)`
     - 1주차의 `EvaluationTargets`를 쓰지 않습니다. 이 화면에는 입력 상태 꼬리표(`span.pill`)가 없기 때문입니다.
   - `<EvaluationResultList evaluations={고른 조원이 받은 평가} />`

근거 패널 자리는 비워 둡니다. 8주차에 `main.content`의 오른쪽에 넣습니다.

**정답 확인**

| 계정 | 주소와 할 일 | 보여야 하는 것 |
|---|---|---|
| professor | `/teams/3/evaluation-results` | 맨 위에 "발자국 평가 단계 과제", "1조", "평가 결과"와 "CSV 내려받기" 버튼. 제출 현황 3줄이 모두 "미제출"입니다. 칩 3개(김민준, 이서연, 박도윤) 중 김민준이 골라져 있습니다. "이 조원에 대해 제출된 평가가 아직 없습니다."가 보입니다. |
| student01 | `/teams/3/evaluation`에서 전원 제출(4주차 화면) | "동료평가를 제출했습니다" |
| professor | `/teams/3/evaluation-results` | 김민준 줄이 "제출함"과 제출 시각으로 바뀝니다. 이서연 칩을 누르면 김민준이 준 6개 점수와 의견이 보입니다. 박도윤 칩도 같습니다. 김민준 칩은 "아직 없습니다"입니다. |
| professor | "CSV 내려받기" | `발자국 평가 단계 과제-1조-동료평가.csv` 파일이 저장됩니다. 제목 줄 아래에 김민준이 준 평가 2줄이 있습니다. |
| professor | `/teams/1/evaluation-results` | "아직 기록 단계입니다" 상자만 보입니다. "CSV 내려받기" 버튼이 없습니다. |
| student01 | `/teams/3/evaluation-results` | "불러오지 못했습니다" 상자와 "과제를 만든 교수만 볼 수 있습니다" |

화면의 숫자는 평가자가 고른 점수뿐입니다. 합계와 평균이 보이면 틀린 것입니다. 확인이 끝나면 `git restore frontend/db.json`으로 되돌립니다.

## 7주차 — 근거 패널

branch 예: `yangwenya/w7-evidence`. 만들 파일 3개입니다. 3개 모두 새로 만들고, `EvaluationPage`를 이어서 채웁니다.

```
GET /teams/{teamId}/deliverables ───────────────────┐
GET /teams/{teamId}/members/{teamMemberId}/evidence ┴─▶ EvaluationPage(evidence, evidenceOpen, teamDeliverables)
                                                         └──props──▶ EvidenceSidePanel(기록 목록까지)
                                                                       └──props──▶ EvidencePanel(종류별 기록)
                                                                                     └──props──▶ EvidenceConfirmationList × 2
기록 이름을 누름 ──onSelectDeliverable 등──▶ EvidenceSidePanel ──onSelectRecord(종류, 기록)──▶ EvaluationPage
                                                                  (이번 주에는 아무것도 하지 않음. 8주차에 상세를 엽니다.)
```

근거 패널은 고른 조원의 기록을 있는 그대로 보여 줍니다. 건수를 세지 않습니다. 점수를 추천하지 않습니다. 점수는 평가자가 정합니다.

### EvidenceConfirmationList — `frontend/src/components/EvidenceConfirmationList.jsx` (새로 만듦)

근거 패널에서 완료확인 목록 한 구역을 그립니다. `EvidencePanel`이 이 컴포넌트를 두 번 씁니다(받은 확인, 남긴 확인).

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `title` | 구역의 제목 | `'이 조원의 기록에 남은 완료확인'` | `EvidencePanel` |
| `emptyText` | 확인이 없을 때의 문장 | `'다른 조원이 남긴 완료확인이 없습니다.'` | `EvidencePanel` |
| `confirmations` | 완료확인 배열. 아래 "완료확인 한 줄" | `evidence.receivedConfirmations` | `EvidencePanel` |
| `whoOf` | 함수입니다. 완료확인 한 줄을 받아서 줄 앞에 보여 줄 사람 이름을 돌려줍니다. | `(confirmation) => confirmation.confirmerName` | `EvidencePanel` |
| `onSelectDeliverable` | 산출물 이름을 누르면 부를 함수. 그 산출물을 넘깁니다. | `(deliverable) => ...` | `EvidencePanel` |
| `onSelectContribution` | 기여 항목 이름을 누르면 부를 함수. 그 기여 항목을 넘깁니다. | `(contribution) => ...` | `EvidencePanel` |

**완료확인 한 줄** (`docs/api-draft.md`의 "근거 패널")

```
{ id: 1, deliverable: { id: 3, fileName: '최종 보고서.txt', uploaderName: '이서연', ... }, contribution: null,
  confirmerMemberId: 2, confirmerName: '김민준', confirmedAt: '2026-10-25T09:00:00', canceledAt: null }
```

- `deliverable`과 `contribution` 중 하나만 값이 있습니다. 나머지는 `null`입니다. 값은 그 기록 전체입니다.
- 취소된 확인은 `canceledAt`에 시각이 있습니다.

**이미 있는 재료**: `initialOf`, `formatShortDateTime`(`src/format.js`)

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4). 취소된 확인도 빼지 않고 보여 줍니다. 건수를 세지 않습니다.

**`whoOf`를 함수로 받는 까닭**: 받은 확인에서는 확인한 조원의 이름을 보여 줍니다. 남긴 확인에서는 기록의 주인 이름을 보여 줍니다. 줄마다 어느 칸을 읽을지 부모가 함수로 정해 줍니다. 그래서 같은 컴포넌트를 두 구역에 씁니다.

**내보내는 것 (그리는 모양)**

- `div.sec` 안에 `h3` 제목(`title`)
- 배열이 비었으면 `p.sub`에 `emptyText`
- 완료확인마다 `div.log` 하나. `key`는 확인의 `id`입니다.
  - `span`(`av sm`): `whoOf(확인)`의 이름 뒤 두 글자
  - `span.log-text`: 안에 `whoOf(확인)`의 이름, 그 뒤에 아래 버튼과 꼬리표
    - `deliverable`이 `null`이 아니면 `button.cell-btn`(`type="button"`)에 산출물의 `fileName`. 누르면 `onSelectDeliverable(확인의 deliverable)`
    - `contribution`이 `null`이 아니면 `button.cell-btn`에 기여 항목의 `title`. 누르면 `onSelectContribution(확인의 contribution)`
    - `canceledAt`이 `null`이 아니면 `span`(`pill gray`) "취소됨"
  - 맨 뒤에 `time`: 확인한 시각(`formatShortDateTime(confirmedAt)`)

### EvidencePanel — `frontend/src/components/EvidencePanel.jsx` (새로 만듦)

근거 패널의 본문입니다. 한 조원의 기록을 종류별로 5구역에 그립니다.

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `evidence` | 한 조원의 근거 기록. `GET /teams/{teamId}/members/{teamMemberId}/evidence`의 응답 그대로입니다. 아래 "근거 기록의 모양" | 아래 | `EvidenceSidePanel` |
| `teamDeliverables` | 조 전체의 산출물 배열. 역할별 순번을 계산할 때 씁니다. | `GET /teams/{teamId}/deliverables`의 응답 | `EvidenceSidePanel` |
| `onSelectDeliverable` | 산출물 이름을 누르면 부를 함수. 그 산출물을 넘깁니다. | `(deliverable) => ...` | `EvidenceSidePanel` |
| `onSelectContribution` | 기여 항목 이름을 누르면 부를 함수. 그 기여 항목을 넘깁니다. | `(contribution) => ...` | `EvidenceSidePanel` |
| `onSelectReportPart` | 보고서 파트 이름을 누르면 부를 함수. 그 파트를 넘깁니다. | `(part) => ...` | `EvidenceSidePanel` |

**근거 기록의 모양** (`docs/api-draft.md`의 "근거 패널". 다섯 목록 모두 최근 것부터입니다.)

| 칸 | 한 줄의 모양 |
|---|---|
| `deliverables` | 이 조원이 올린 산출물. `{ id, roleName, fileName, fileSize, uploaderMemberId, uploaderName, uploadedAt, deletedAt }`. 삭제된 산출물도 나옵니다. |
| `contributions` | 이 조원이 맡은 기여 항목. `{ id, title, assigneeMemberId, assigneeName, createdAt, reportMemo, reportedAt, canceledAt }` |
| `receivedConfirmations` | 이 조원의 기록에 다른 조원이 남긴 완료확인. 모양은 `EvidenceConfirmationList`의 "완료확인 한 줄" |
| `givenConfirmations` | 이 조원이 다른 조원의 기록에 남긴 완료확인. 모양은 위와 같습니다. |
| `reportParts` | 이 조원이 맡은 보고서 파트. `{ id, reportId, reportTitle, title, assigneeMemberId, assigneeName, createdAt, canceledAt, versions }`. `versions`는 `[{ id, versionNo, createdAt }]`이고 최근 판부터입니다. 글(`content`)은 없습니다. |

`src/api/evidence.js`의 주석에는 `reportParts`가 적혀 있지 않습니다. 응답에는 `reportParts`가 있습니다. `docs/api-draft.md`를 따릅니다.

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `formatShortDateTime(dateTime)` | `src/format.js` | 시각을 짧은 글로 바꿉니다. |
| `roleColorClass(roleName)` | 같은 파일 | 역할 이름에 맞는 색 class를 돌려줍니다. |
| `sequenceOf(deliverables, target)` | 같은 파일 | 이 산출물이 같은 역할의 몇 번째 산출물인지 돌려줍니다. 첫 인자에 `teamDeliverables`를 넘깁니다. |
| `contributionStatusOf(contribution)` | 같은 파일 | `'보고 전'`, `'보고됨'`, `'취소됨'` 중 하나를 돌려줍니다. |
| `CONTRIBUTION_STATUS_PILLS` | 같은 파일 | 상태 이름마다 꼬리표 색 class입니다. |
| `EvidenceConfirmationList` | 이번 주에 만든 컴포넌트 | 완료확인 한 구역 |

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 위 표 그대로입니다(F4). 건수, 판의 개수, 글자 수를 세지 않습니다. 삭제되거나 취소된 기록도 빼지 않습니다.

**내보내는 것 (그리는 모양)**: 바깥은 빈 태그(`<>`)입니다. 그 안에 아래 5구역을 차례로 둡니다.

1. `div.sec`, `h3` "올린 산출물"
   - 비었으면 `p.sub` "올린 산출물이 없습니다."
   - 산출물마다 `div.log`. 그 안의 `span.log-text`에 아래를 둡니다.
     - `button.cell-btn`(`type="button"`). 누르면 `onSelectDeliverable(산출물)`. 안에 `span`으로 `fileName`. 삭제된 산출물(`deletedAt`이 `null`이 아님)이면 이 `span`의 `className`이 `struck`입니다.
     - `span`(`className`은 `role` + `roleColorClass(roleName)`의 값): 안에 `span.dot`, 그 뒤에 "{역할 이름} {순번}번째"
     - 삭제된 산출물이면 `span`(`pill gray`) "삭제됨"
   - `span.log-text` 뒤에 `time`: 올린 시각
2. `div.sec`, `h3` "맡은 기여 항목"
   - 비었으면 `p.sub` "맡은 기여 항목이 없습니다."
   - 기여 항목마다 `div` 하나. 그 안에 `div.log`를 둡니다.
     - `span.log-text` 안에 `button.cell-btn`. 누르면 `onSelectContribution(기여 항목)`. 안의 `span`은 취소된 항목이면 `struck`입니다. 그 뒤에 `span`(`pill` + 상태의 색 class)으로 상태 이름
     - `time`: 등록한 시각(`createdAt`)
   - `div.log` 아래에, `reportMemo`가 `null`이 아니면 `div.memo`로 보고 메모
3. `div.sec`, `h3` "맡은 보고서 파트"
   - 비었으면 `p.sub` "맡은 보고서 파트가 없습니다."
   - 있으면 `ul`(`role="list"`, `className`은 `evidence-parts`). 파트마다 `li` 하나
     - `div.log` 안의 `span.log-text`에 `button.cell-btn`. 누르면 `onSelectReportPart(파트)`. 안에 `span.sub`로 보고서 제목(`reportTitle`), 그 뒤 `span`으로 파트 제목. 취소된 파트면 파트 제목 `span`이 `struck`입니다. 취소된 파트면 버튼 뒤에 `span`(`pill gray`) "취소됨"
     - `time`(`dateTime`에 `createdAt`): 파트를 만든 시각
     - `div.log` 아래: `versions`가 비었으면 `p`(`sub small`) "아직 쓴 글이 없습니다." 있으면 `ul`(`role="list"`, `part-versions`) 안에 판마다 `li`(`sub small`): "{판 번호}판 · " 뒤에 `time`(`dateTime`에 판의 `createdAt`)으로 저장 시각
   - `role="list"`를 적는 까닭: 전역 CSS가 `ul`의 점을 없애면 Safari가 목록으로 읽지 않습니다. 목록이라고 다시 알려 줍니다.
4. `<EvidenceConfirmationList />` — 받은 확인
   - `title`: "이 조원의 기록에 남은 완료확인", `emptyText`: "다른 조원이 남긴 완료확인이 없습니다."
   - `confirmations`: `evidence.receivedConfirmations`
   - `whoOf`: 확인한 조원의 이름(`confirmerName`)을 돌려주는 함수
   - `onSelectDeliverable`, `onSelectContribution`: 받은 함수를 그대로 넘깁니다.
5. `<EvidenceConfirmationList />` — 남긴 확인
   - `title`: "이 조원이 남긴 완료확인", `emptyText`: "다른 조원의 기록에 남긴 완료확인이 없습니다."
   - `confirmations`: `evidence.givenConfirmations`
   - `whoOf`: 기록의 주인 이름을 돌려주는 함수. 산출물 확인이면 산출물의 `uploaderName`, 기여 항목 확인이면 기여 항목의 `assigneeName`입니다.
   - 나머지 두 함수는 4와 같습니다.

### EvidenceSidePanel — `frontend/src/components/EvidenceSidePanel.jsx` (7주차 부분)

오른쪽 상세 칸에 근거 패널을 엽니다. 이번 주에는 기록 목록까지만 그립니다. 기록을 눌렀을 때의 상세는 8주차에 더합니다.

**받는 것 (props)**: props는 `harness/contracts.json`의 16개를 모두 적습니다. 검사(F4)가 이름 16개를 모두 봅니다. 이번 주에는 아래 6개만 씁니다. 나머지 10개는 8주차 부분의 표에 있고, 8주차에 씁니다. 7주차의 page는 나머지 10개를 넘기지 않습니다.

나머지 10개를 받기만 하고 쓰지 않으면 `npm run lint`가 "is defined but never used"를 알립니다. 7주차 PR에서 이것을 어떻게 할지는 팀 조장이 정해서 단체방에 알립니다.

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `targetName` | 고른 조원의 이름 | `'이서연'` | `EvaluationPage` |
| `evidence` | 근거 기록. 불러오는 중이면 `null` | `EvidencePanel`의 `evidence` | `EvaluationPage` |
| `evidenceError` | 근거를 불러오다 난 오류 문장. 없으면 `null` | `null` | `EvaluationPage` |
| `teamDeliverables` | 조 전체의 산출물 | `EvidencePanel`과 같습니다. | `EvaluationPage` |
| `onClose` | 닫기 버튼을 누르면 부를 함수 | `() => ...` | `EvaluationPage` |
| `onSelectRecord` | 기록을 누르면 부를 함수. 기록의 종류와 기록을 넘깁니다. 종류는 `'deliverable'`, `'contribution'`, `'reportPart'` 중 하나입니다. | `(type, record) => ...` | `EvaluationPage` |

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `DetailPanel` | `src/components` (공통 부품) | 오른쪽 상세의 틀. `title`, `onClose`, `wide`, `children`을 받습니다. 제목 옆에 닫기 버튼을 그립니다. |
| `EvidencePanel` | 이번 주에 만든 컴포넌트 | 근거 기록 본문 |

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 `harness/contracts.json`과 같습니다(F4).

**내보내는 것 (그리는 모양)**

- `DetailPanel`: `title`은 "{조원 이름}의 근거 기록", `onClose`는 받은 `onClose`
- 그 안에
  - `evidenceError`가 있으면 `p.sub`에 오류 문장
  - 오류가 없고 `evidence`가 `null`이면 `p.sub` "불러오는 중..."
  - `evidence`가 있으면 `<EvidencePanel />`. `evidence`, `teamDeliverables`는 그대로 넘깁니다.
- 부모에게 알림: `EvidencePanel`이 보내는 세 알림을 `onSelectRecord` 하나로 모읍니다. 첫 값으로 종류를 붙입니다.
  - `onSelectDeliverable`에는 받은 산출물로 `onSelectRecord('deliverable', 산출물)`을 부르는 함수를 넘깁니다.
  - `onSelectContribution`은 `'contribution'`, `onSelectReportPart`는 `'reportPart'`로 같게 합니다.

### EvaluationPage — `frontend/src/pages/EvaluationPage.jsx` (7주차 부분)

**받는 것 더하기**

| 값 | 어디서 | 예 |
|---|---|---|
| 조 전체의 산출물 | `GET /teams/{teamId}/deliverables` | 3번 조: `[{ id: 3, roleName: '백엔드', fileName: '최종 보고서.txt', uploaderName: '이서연', ... }]` |
| 고른 조원의 근거 기록 | `GET /teams/{teamId}/members/{teamMemberId}/evidence` | `teamMemberId`는 고른 조원의 `id`입니다. 모양은 `EvidencePanel`의 "근거 기록의 모양" |

**이미 있는 재료 더하기**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `getDeliverables(teamId)` | `src/api/deliverables.js` | 조 전체의 산출물 |
| `getMemberEvidence(teamId, teamMemberId)` | `src/api/evidence.js` | 한 조원의 근거 기록 |
| `EvidenceSidePanel` | 이번 주에 만든 컴포넌트 | 오른쪽 근거 패널 |

**state 더하기**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `teamDeliverables` | `[]` | 조 전체의 산출물 |
| `evidenceOpen` | 화면 폭으로 정합니다. | 근거 패널을 열어 두었으면 `true`입니다. 창의 폭이 1261px 이상이면 처음부터 엽니다. 좁으면 패널이 폼을 가리므로 닫아 둡니다. 데모는 `useState`에 함수를 넘기고, 그 함수에서 `window.matchMedia('(min-width: 1261px)').matches`를 돌려줍니다. 그러면 처음 한 번만 계산합니다. |
| `evidence` | `null` | 고른 조원의 근거 기록 |
| `evidenceError` | `null` | 근거를 불러오다 난 오류 문장 |

**계산하는 값을 위로 옮기기**

- 근거를 불러오는 `useEffect`는 "불러오는 중" return보다 위에 있어야 합니다. React는 그릴 때마다 hook을 같은 순서로 불러야 하기 때문입니다.
- 이 `useEffect`가 고른 조원을 써야 합니다. 그래서 `targets`, `selectedTarget`, `canInput`을 return 위로 옮깁니다.
- 위에서는 불러오기 전에 `me`, `team`, `status`가 `null`입니다. `?.`를 써서 `null`일 때 오류가 나지 않게 합니다. 불러오기 전에는 `targets`가 빈 배열이고 `selectedTarget`이 `undefined`입니다.

**계산하는 값 더하기 (state로 두지 않음)**

| 이름 | 계산 방법 |
|---|---|
| `canOpenEvidence` | `canInput`이고, 확인 단계가 아니고(`reviewing`이 `false`), `selectedTarget`이 있으면 `true`입니다. |
| `showEvidence` | `canOpenEvidence`이고 `evidenceOpen`이면 `true`입니다. |
| `evidenceTargetId` | `showEvidence`이면 `selectedTarget.id`, 아니면 `null`입니다. 근거를 불러올 조원입니다. |

**순서**

1. 처음 불러오기의 `Promise.all`에 `getDeliverables(teamId)`를 더합니다. 받은 값을 `teamDeliverables`에 넣습니다.
2. 근거를 불러오는 `useEffect`를 하나 더 만듭니다. `teamId`나 `evidenceTargetId`가 바뀌면 다시 부릅니다.
   - `evidenceTargetId`가 `null`이면 아무것도 하지 않습니다.
   - `getMemberEvidence(teamId, evidenceTargetId)`를 부릅니다. 성공하면 `evidence`에 넣고 `evidenceError`를 비웁니다. 실패하면 `evidenceError`에 오류 문장을 넣습니다.
   - 조원을 빠르게 바꾸면 늦게 온 옛 응답이 다른 조원의 기록을 덮어쓸 수 있습니다. 그래서 `useEffect` 안에 `ignore` 변수를 `false`로 두고, 정리 함수(`useEffect`가 return 하는 함수)에서 `true`로 바꿉니다. `.then`과 `.catch`에서 `ignore`가 `true`이면 결과를 버립니다.
3. `handleSelectTarget(targetId)`를 만듭니다. `EvaluationTargets`의 `onSelect`에 이 함수를 넘깁니다.
   - 누른 조원이 지금 고른 조원(`selectedTarget.id`)과 같으면 아무것도 하지 않습니다. 근거를 비우면 번호가 그대로라서 다시 불러오지 않기 때문입니다.
   - `selectedTargetId`가 아니라 `selectedTarget.id`와 견줍니다. 처음에는 `selectedTargetId`가 `null`이어도 첫 조원이 골라져 있기 때문입니다.
   - 다르면 `selectedTargetId`를 바꾸고 `evidence`와 `evidenceError`를 `null`로 비웁니다. 이전 조원의 기록이 잠깐이라도 보이지 않게 합니다.
4. `handleCloseEvidence`: `evidenceOpen`을 `false`로 바꿉니다. 다시 열면 `evidenceTargetId`가 바뀌어 기록을 새로 불러옵니다.
5. `onSelectRecord`: 이번 주에는 아무것도 하지 않는 함수를 넘깁니다. 8주차에 채웁니다.

**지키는 규칙**: 서버 호출은 `.then().catch()`로 씁니다(F6). 기록의 건수를 세지 않습니다. 근거를 보고 점수를 대신 정해 주지 않습니다.

**내보내는 것 (그리는 모양)**

- `TopBar`와 `div.errband`는 그대로입니다.
- 그 아래를 `div` 하나로 감쌉니다. `showEvidence`이면 `className`이 `main-row detail-open`, 아니면 `main-row`입니다.
  - 안에 지금까지의 `main.content`
  - `main.content` 뒤에, `showEvidence`이면 `<EvidenceSidePanel />`. 이번 주의 props 6개를 넘깁니다. `targetName`에는 `selectedTarget.name`, `onClose`에는 `handleCloseEvidence`를 넘깁니다.
- `div.page-head`: `canOpenEvidence`이고 패널이 닫혀 있으면 `button.btn` "근거 기록 보기". 누르면 `evidenceOpen`을 `true`로 바꿉니다.

**정답 확인**: student01(김민준)로 `/teams/3/evaluation`을 엽니다. 브라우저 창의 폭을 1261px 이상으로 둡니다.

| 할 일 | 보여야 하는 것 |
|---|---|
| 처음 열기 | 오른쪽에 "이서연의 근거 기록" 패널이 열려 있습니다. |
| 패널 내용(이서연) | 올린 산출물 "최종 보고서.txt"와 꼬리표 "백엔드 1번째". 맡은 기여 항목 "자료 취합", 꼬리표 "보고됨", 아래에 메모 "자료를 모아 조 공유 폴더에 올렸습니다." 맡은 보고서 파트는 "맡은 보고서 파트가 없습니다." 남은 완료확인은 "박도윤 자료 취합", "김민준 최종 보고서.txt" 순서입니다. 남긴 완료확인은 "다른 조원의 기록에 남긴 완료확인이 없습니다." |
| 박도윤 칩 누르기 | "박도윤의 근거 기록"으로 바뀝니다. 산출물, 기여 항목, 보고서 파트, 남은 완료확인은 "없습니다" 문장입니다. 남긴 완료확인에 "이서연 자료 취합"이 보입니다. 앞의 이름은 기록의 주인(이서연)입니다. |
| 닫기 버튼 누르기 | 패널이 사라지고 제목 옆에 "근거 기록 보기" 버튼이 보입니다. 누르면 다시 열립니다. |
| 창을 좁히고 새로고침 | 패널이 닫힌 채로 시작합니다. |
| "입력 내용 확인" 누르기 | 확인 단계에서는 패널과 "근거 기록 보기" 버튼이 모두 사라집니다. |
| 기록 이름 누르기 | 이번 주에는 아무 일도 일어나지 않습니다. |
| `/teams/1/evaluation` 열기 | 기록 단계라서 패널이 없습니다. |

시작 데이터에는 보고서 파트가 없습니다. 보고서 파트 줄은 8주차의 정답 확인에서 함께 봅니다.

## 8주차 — 근거 패널 끼우기

branch 예: `yangwenya/w8-evidence-detail`. 새로 만들 파일은 없습니다. `EvidenceSidePanel`, `EvaluationPage`, `EvaluationResultsPage`를 이어서 채웁니다.

```
EvidencePanel에서 기록을 누름 ──▶ page의 handleSelectRecord(종류, 기록) ──▶ selectedRecord state
   ├ 산출물이나 기여 항목 ──▶ GET /deliverables/{id}/confirmations 또는 GET /contributions/{id}/confirmations ──▶ recordConfirmations
   └ 보고서 파트 ─────────▶ GET /report-parts/{partId}/versions ──▶ partVersions

EvidenceSidePanel(selectedRecord의 종류에 따라 하나를 그림)
   ├ null ──────────▶ EvidencePanel(7주차의 기록 목록)
   ├ 'deliverable' ─▶ DeliverableDetail(김효민)
   ├ 'contribution' ▶ ContributionDetail(김효민)
   └ 'reportPart' ──▶ ReportPartDetail + ReportPartVersionList(팀 조장)

EvaluationResultsPage ──props──▶ EvidenceSidePanel  (6주차의 빈자리에 넣음)
```

**먼저 확인할 것**: 다른 사람이 만든 컴포넌트 4개가 `main`에 있어야 합니다. `git switch main`과 `git pull`로 받은 뒤에 branch를 만듭니다.

| 컴포넌트 | 만든 사람 | 카드 |
|---|---|---|
| `DeliverableDetail` | 김효민(4주차) | [김효민의 카드](hyomin.md) |
| `ContributionDetail` | 김효민(7주차) | [김효민의 카드](hyomin.md) |
| `ReportPartDetail`, `ReportPartVersionList` | 팀 조장(4주차) | 카드가 없습니다. 파일 맨 위의 주석과 `harness/contracts.json`을 읽습니다. |

아직 없는 컴포넌트가 있으면 그 자리는 비워 둡니다. 단체방에 언제 합쳐지는지 묻습니다.

### EvidenceSidePanel — `frontend/src/components/EvidenceSidePanel.jsx` (8주차 부분)

**받는 것 더하기 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `selectedRecord` | 연 기록. `{ type: 종류, record: 기록 }`입니다. 종류는 `'deliverable'`, `'contribution'`, `'reportPart'` 중 하나입니다. 열지 않았으면 `null` | `{ type: 'deliverable', record: { id: 3, fileName: '최종 보고서.txt', ... } }` | page |
| `recordConfirmations` | 연 산출물이나 기여 항목의 완료확인 이력 | `[{ id: 1, confirmerName: '김민준', confirmedAt: '...', canceledAt: null, ... }]` | page |
| `partVersions` | 연 보고서 파트의 판 목록. 최근 판부터입니다. 불러오는 중이면 `null` | `[{ id: 9, versionNo: 2, content: '## 3. 구현 ...', createdAt: '...' }]` | page |
| `viewedVersionId` | 고른 판의 `id`. 고르지 않았으면 `null` | `null` | page |
| `currentMemberId` | 로그인한 회원 번호 | `2` | page |
| `isMember` | 조원이 보면 `true`, 교수가 보면 `false` | `true` | page |
| `onBack` | "← 근거 기록으로"를 누르면 부를 함수 | `() => ...` | page |
| `onDownload` | 산출물의 내려받기를 누르면 부를 함수. 그 산출물을 넘깁니다. | `(deliverable) => ...` | page |
| `downloading` | 내려받는 중이면 `true` | `false` | page |
| `onViewVersion` | 판 번호를 누르면 부를 함수. 그 판의 `id`를 넘깁니다. | `(versionId) => ...` | page |

**이미 있는 재료 더하기**: 위 "먼저 확인할 것"의 컴포넌트 4개

**다른 사람의 컴포넌트에 넘기는 props** (`harness/contracts.json`과 데모 기준)

| 컴포넌트 | 넘기는 것 | 넘기지 않는 것 |
|---|---|---|
| `DeliverableDetail` | `deliverable`(연 기록), `deliverables`(`teamDeliverables`), `currentMemberId`, `isMember`, `isRecording`(`false`), `onDownload`, `downloading`, `confirmations`(`recordConfirmations`) | `onDelete`, `onConfirm`, `onCancelConfirmation`, `confirmationBusy` |
| `ContributionDetail` | `contribution`(연 기록), `currentMemberId`, `isMember`, `isRecording`(`false`), `isRecordingLeader`(`false`), `confirmations`(`recordConfirmations`) | `memo`, `onMemoChange`, `onReport`, `onCancel`, `busy`, `onConfirm`, `onCancelConfirmation`, `confirmationBusy` |
| `ReportPartDetail` | `part`(연 기록), `isRecordingLeader`(`false`) | `onCancel`, `busy` |
| `ReportPartVersionList` | `versions`(`partVersions`), `viewedVersion`(아래 계산), `onView`(`onViewVersion`) | 없음 |

평가 단계의 화면입니다. 그래서 `isRecording`과 `isRecordingLeader`에 `false`를 넘깁니다. 그러면 삭제, 완료확인, 보고, 취소 버튼이 나오지 않습니다. 그 버튼에 쓰는 함수는 넘기지 않습니다.

**계산하는 값 (보고서 파트를 열었을 때)**

- `viewedVersion`: 보고 있는 판입니다. `partVersions`가 `null`이면 `undefined`입니다. 아니면 `partVersions`에서 `id`가 `viewedVersionId`와 같은 판이고, 찾지 못하면 첫 판(최신 판)입니다. 보고서 화면과 같은 방법입니다.

**지키는 규칙**: `useState`와 API 호출을 쓰지 않습니다(F1). props 이름은 `harness/contracts.json`과 같습니다(F4). 다른 사람의 컴포넌트 파일을 고치지 않습니다. props가 맞지 않으면 단체방에 말합니다.

**내보내는 것 (그리는 모양)**: `selectedRecord`에 따라 넷 중 하나를 return 합니다.

1. `selectedRecord`가 `null`: 7주차와 같습니다.
2. 종류가 `'reportPart'`: `DetailPanel`(`title`은 파트 제목, `onClose`, `wide`). 보고서 파트는 글이 길어서 넓게 엽니다. 안에 차례로 둡니다.
   - `div` 안에 `button.btn` "← 근거 기록으로". 누르면 `onBack()`
   - `p.sub` "보고서 “{보고서 제목}”의 파트입니다."
   - `<ReportPartDetail />`
   - `partVersions`가 `null`이면 `p.sub` "판을 불러오는 중입니다." 아니면 `<ReportPartVersionList />`
3. 종류가 `'deliverable'`: `DetailPanel`(`title`은 `fileName`, `onClose`). 안에 "← 근거 기록으로" 버튼과 `<DeliverableDetail />`
4. 나머지(`'contribution'`): `DetailPanel`(`title`은 기여 항목의 `title`, `onClose`). 안에 "← 근거 기록으로" 버튼과 `<ContributionDetail />`

### EvaluationPage — `frontend/src/pages/EvaluationPage.jsx` (8주차 부분)

`EvidenceSidePanel`의 새 props를 이 화면에서 넘깁니다.

**받는 것 더하기**

| 값 | 어디서 | 예 |
|---|---|---|
| 산출물의 완료확인 이력 | `GET /deliverables/{deliverableId}/confirmations` | 완료확인 응답의 배열. 최근 것부터입니다. |
| 기여 항목의 완료확인 이력 | `GET /contributions/{contributionId}/confirmations` | 위와 같습니다. |
| 파트의 판 목록 | `GET /report-parts/{partId}/versions` | `[{ id: 9, versionNo: 2, content: '...', createdAt: '...' }]`. 글이 없으면 `[]` |
| 산출물 파일 | `GET /deliverables/{deliverableId}/download` | 파일(Blob) |

**이미 있는 재료 더하기**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `getDeliverableConfirmations(deliverableId)`, `getContributionConfirmations(contributionId)` | `src/api/confirmations.js` | 완료확인 이력 |
| `getReportPartVersions(partId)` | `src/api/reports.js` | 파트의 판 목록 |
| `downloadDeliverable(deliverableId)` | `src/api/deliverables.js` | 산출물 파일을 Blob으로 받습니다. |
| `saveBlob(blob, fileName)` | `src/saveBlob.js` | 6주차와 같습니다. |

**state 더하기**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `selectedRecord` | `null` | 근거 패널에서 연 기록. `{ type, record }` |
| `recordConfirmations` | `[]` | 연 기록의 완료확인 이력 |
| `partVersions` | `null` | 연 보고서 파트의 판 목록. 불러오는 중이면 `null` |
| `viewedVersionId` | `null` | 고른 판의 `id` |
| `downloading` | `false` | 산출물을 내려받는 중이면 `true` |

**순서**

1. `handleSelectRecord(type, record)`를 만듭니다. 7주차에 넘긴 빈 함수 대신 이 함수를 `onSelectRecord`에 넘깁니다.
   - `actionError`를 비웁니다. 이전 기록의 값이 남지 않게 `recordConfirmations`를 `[]`로, `partVersions`와 `viewedVersionId`를 `null`로 비웁니다.
   - `selectedRecord`에 `{ type, record }`를 넣습니다.
2. 완료확인 이력을 불러오는 `useEffect`를 만듭니다. `selectedRecord`가 바뀌면 다시 부릅니다.
   - `selectedRecord`가 `null`이거나 보고서 파트이면 아무것도 하지 않습니다. 보고서 파트에는 완료확인이 없습니다.
   - 종류가 `'deliverable'`이면 `getDeliverableConfirmations`, 아니면 `getContributionConfirmations`를 기록의 `id`로 부릅니다.
   - 성공하면 `recordConfirmations`에 넣고, 실패하면 `actionError`에 넣습니다. 7주차처럼 `ignore`로 늦게 온 응답을 버립니다.
3. 판 목록을 불러오는 `useEffect`를 하나 더 만듭니다. `selectedRecord`가 바뀌면 다시 부릅니다.
   - `selectedRecord`가 `null`이거나 보고서 파트가 아니면 아무것도 하지 않습니다.
   - `getReportPartVersions(파트의 id)`를 부릅니다. 성공하면 `partVersions`에 넣고, 실패하면 `actionError`에 넣습니다. `ignore`도 씁니다.
4. `handleDownload(deliverable)`를 만듭니다.
   - `actionError`를 비우고 `downloading`을 `true`로 바꿉니다.
   - `downloadDeliverable(산출물의 id)`로 받은 Blob을 `saveBlob`으로 저장합니다. 파일 이름은 산출물의 `fileName`입니다.
   - 실패하면 `actionError`에 넣습니다. 끝나면 `downloading`을 `false`로 바꿉니다.
5. 7주차의 `handleSelectTarget`과 `handleCloseEvidence`에서 `selectedRecord`도 `null`로 비웁니다. 조원을 바꾸거나 패널을 닫으면 연 기록을 닫습니다.

**내보내는 것 (그리는 모양)**: `EvidenceSidePanel`에 아래 props를 더 넘깁니다.

| props | 넘기는 값 |
|---|---|
| `selectedRecord`, `recordConfirmations`, `partVersions`, `viewedVersionId`, `downloading` | 같은 이름의 state |
| `currentMemberId` | `me.id` |
| `isMember` | `true` |
| `onBack` | `selectedRecord`를 `null`로 바꾸는 함수 |
| `onDownload` | `handleDownload` |
| `onViewVersion` | `viewedVersionId`를 바꾸는 함수(`setViewedVersionId`) |

### EvaluationResultsPage — `frontend/src/pages/EvaluationResultsPage.jsx` (8주차 부분)

6주차에 비워 둔 자리에 근거 패널을 넣습니다. 만드는 방법은 `EvaluationPage`의 7주차 부분, 8주차 부분과 같습니다. state, `useEffect` 3개, 함수(`handleSelectRecord`, `handleDownload`, `handleCloseEvidence`)를 같은 모양으로 만듭니다. 아래는 다른 점만 적습니다.

**받는 것 더하기**: 처음 불러오기의 `Promise.all`에 `getMe()`와 `getDeliverables(teamId)`를 더합니다. 내 정보는 `currentMemberId`에 씁니다. 교수의 회원 번호는 `1`입니다.

**state 더하기**: `me`, `teamDeliverables`, `evidenceOpen`, `evidence`, `evidenceError`, `selectedRecord`, `recordConfirmations`, `partVersions`, `viewedVersionId`, `downloading`. 처음 값과 뜻은 `EvaluationPage`와 같습니다.

**계산하는 값**

| 이름 | 계산 방법 | `EvaluationPage`와 다른 점 |
|---|---|---|
| `selectedTarget` | 6주차와 같습니다. | 찾는 목록이 `targets`가 아니라 `members`(조원 전원)입니다. |
| `isEvaluationPhase` | `team?.phase`가 `'EVALUATION'`이면 `true` | |
| `showEvidence` | 평가 단계이고, `evidenceOpen`이고, `selectedTarget`이 있으면 `true` | 입력 단계와 확인 단계가 없어서 `canInput`과 `reviewing`을 보지 않습니다. |
| `evidenceTargetId` | `showEvidence`이면 `selectedTarget.id`, 아니면 `null` | 같습니다. |

`selectedTarget`과 `isEvaluationPhase`를 "불러오는 중" return 위로 옮깁니다. 까닭은 7주차와 같습니다. 불러오기 전에는 `members`가 빈 배열이라서 `selectedTarget`이 `undefined`입니다.

**순서에서 다른 점**

- 6주차의 `handleSelectTarget`을 `EvaluationPage` 7주차와 같게 바꿉니다. 지금 고른 조원이면 아무것도 하지 않습니다. 다른 조원이면 `evidence`, `evidenceError`, `selectedRecord`를 비웁니다.

**내보내는 것 (그리는 모양)**

- `TopBar`와 `div.errband` 아래를 `div`(`main-row` 또는 `main-row detail-open`)로 감쌉니다. `EvaluationPage`와 같습니다.
- `div.page-head`: 제목 `div` 뒤에, 평가 단계이고 패널이 닫혀 있으면 `button.btn` "근거 기록 보기"
- `main.content` 뒤에, `showEvidence`이면 `<EvidenceSidePanel />`. props는 `EvaluationPage`와 같고, `isMember`만 `false`입니다.

**정답 확인**: 가짜 API로 확인합니다. 창의 폭을 1261px 이상으로 둡니다.

| 계정 | 주소와 할 일 | 보여야 하는 것 |
|---|---|---|
| professor | `/teams/3/evaluation-results` | 오른쪽에 "김민준의 근거 기록". 남긴 완료확인에 "이서연 최종 보고서.txt"가 보이고, 나머지 구역은 "없습니다" 문장입니다. |
| professor | 이서연 칩 → "최종 보고서.txt" 누르기 | 패널 제목이 "최종 보고서.txt"로 바뀝니다. "← 근거 기록으로" 버튼, 내려받기 버튼이 보입니다. 삭제 버튼과 완료확인 버튼은 없습니다. |
| professor | 내려받기 누르기 | "최종 보고서.txt" 파일이 저장됩니다. |
| professor | "← 근거 기록으로" → "자료 취합" 누르기 | 기여 항목 상세가 열립니다. 보고, 취소, 완료확인 버튼은 없습니다. |
| professor | 상세를 연 채로 박도윤 칩 누르기 | 상세가 닫히고 "박도윤의 근거 기록" 목록이 보입니다. |
| student01 | `/teams/3/evaluation` → 이서연의 "최종 보고서.txt" 누르기 | 같은 상세가 열립니다. 조원도 완료확인 버튼이 없습니다. 평가 단계이기 때문입니다. |

완료확인 이력과 안내 문장("교수는 이력만 봅니다." 등)은 김효민의 `ConfirmationPanel`이 그립니다. 김효민의 8주차가 합쳐진 뒤에 보입니다.

**보고서 파트 확인**: 시작 데이터에는 보고서가 없습니다. 가짜 API에서 아래 순서로 만들어 봅니다. 실제 서버에서는 평가 시작을 되돌릴 수 없으니 하지 않습니다.

1. student01(1번 조 조장)로 `/teams/1/reports`에서 보고서를 등록하고, 파트를 하나 만들어 이서연에게 맡깁니다.
2. student02(이서연)로 그 파트의 글을 두 번 저장합니다. 판이 2개 생깁니다.
3. professor로 `/assignments/1`에서 "평가 시작"을 누릅니다.
4. professor로 `/teams/1/evaluation-results`를 열고 이서연 칩을 누릅니다.
   - "맡은 보고서 파트"에 보고서 제목과 파트 제목, 그 아래 "2판 · 시각", "1판 · 시각"이 보입니다.
   - 파트를 누르면 넓은 상세가 열립니다. "2판 (최신)"의 글이 보입니다. 판 목록에서 1판을 누르면 1판의 글로 바뀝니다. 파트 취소 버튼은 없습니다.
5. 확인이 끝나면 `git restore frontend/db.json`으로 되돌립니다.
