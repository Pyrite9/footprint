# 양원야 (`yangwenya`) 입출력 카드

[카드를 읽는 법](README.md)

1주차와 2주차에는 서버를 부르지 않습니다. `EvaluationPage` 안에 조원 데이터를 상수로 적고, 컴포넌트를 그리는 일만 합니다. 서버에서 불러오는 일은 나중 주에 더합니다.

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

**내보내는 것 (그리는 모양)**: `ul.notices` 안에 문구마다 `li` 하나. 문구를 직접 쓰지 않고 상수에서 가져옵니다.

### EvaluationTargets — `frontend/src/components/EvaluationTargets.jsx` (새로 만듦)

**받는 것 (props)**

| 이름 | 값의 모양 | 예 | 누가 넘기나 |
|---|---|---|---|
| `targets` | 평가할 조원 배열. `GET /teams/{teamId}/members`의 응답 모양에서 나를 뺀 것 | `[{ id: 2, memberId: 3, name: '이서연', roleName: '백엔드', leader: false }]` | `EvaluationPage` |
| `inputs` | 조원별 입력값. 열쇠는 조원의 `id` | 아래 "입력값의 모양" | `EvaluationPage` |
| `selectedId` | 지금 고른 조원의 `id` | `2` | `EvaluationPage`의 state |
| `onSelect` | 칩을 누르면 부를 함수. 누른 조원의 `id`를 넘깁니다. | `(targetId) => ...` | `EvaluationPage` |

**입력값의 모양** (조원 한 명)

```
{ goalSharing: null, roleFulfillment: null, encouragement: null,
  onlineCommunication: null, offlineCommunication: null, progressCheck: null, comment: '' }
```

- 점수 열쇠 6개는 `EVALUATION_CRITERIA`의 `key`와 같습니다.
- 아직 고르지 않은 점수는 `null`, 고른 점수는 `1` ~ `5`입니다.

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `EVALUATION_CRITERIA` | `src/constants/peerEvaluation.js` | 항목 6개. 항목마다 `key`, `name`, `score5`, `score3`, `score1` |
| `initialOf(name)` | `src/format.js` | `'이서연'` → `'서연'` |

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

- 평가할 조원: 1조에서 김민준을 뺀 4명입니다. 모양은 위 `targets`와 같습니다.

| `id` | `memberId` | `name` | `roleName` | `leader` |
|---|---|---|---|---|
| 2 | 3 | 이서연 | 백엔드 | `false` |
| 3 | 4 | 박도윤 | 프론트엔드 | `false` |
| 4 | 5 | 최서윤 | 디자인 | `false` |
| 5 | 6 | 정하준 | 발표 | `false` |

- 입력값: 4명 모두 점수가 `null`, 의견이 `''`인 객체입니다. 열쇠는 조원의 `id`(2, 3, 4, 5)입니다. 상태가 "미입력"으로 보입니다. 칸 하나를 미리 `5`로 적어 두면 "입력 중"도 볼 수 있습니다.

**state**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `selectedTargetId` | `null` | 고른 조원의 `id` |

처음에 아무도 고르지 않았으면 첫 조원을 고른 것으로 봅니다. 이 값은 계산할 수 있어서 state로 두지 않습니다.

**내보내는 것 (그리는 모양)**: 껍데기의 `div.page-head` 아래에 `<EvaluationNotice />`, 그 아래에 `<EvaluationTargets ... />`

**정답 확인**: 아무 학생 계정으로 `/teams/1/evaluation`을 엽니다.

- 안내 문구 2줄이 보입니다.
- 칩 4개가 보이고, 첫 칩이 골라져 있습니다.
- 다른 칩을 누르면 그 칩이 골라집니다.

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
| `onScoreChange` | 점수를 누르면 부를 함수. 항목 열쇠와 점수를 넘깁니다. | `(key, score) => ...` | `EvaluationPage` |
| `onCommentChange` | 의견을 바꾸면 부를 함수. 바뀐 글을 넘깁니다. | `(comment) => ...` | `EvaluationPage` |

**이미 있는 재료**

| 재료 | 있는 곳 | 하는 일 |
|---|---|---|
| `EVALUATION_CRITERIA` | `src/constants/peerEvaluation.js` | 항목 6개 |
| `SCORE_OPTIONS` | 같은 파일 | `[5, 4, 3, 2, 1]` |
| `describeScore(criterion, score)` | 같은 파일 | 2점은 "3점과 1점의 중간", 4점은 "5점과 3점의 중간" |

**내보내는 것**

- 항목마다 `div.crit` 하나
  - `h3` 항목 이름
  - `div.scores`(`role="group"`) 안에 점수마다 `button.score`. 고른 점수는 `className`이 `score on`이고 `aria-pressed`가 `true`입니다. 2점이나 4점을 골랐으면 버튼 뒤에 `span.sub`로 `describeScore`의 글
  - `div.anchors` 안에 `span` 3개: 5점, 3점, 1점의 기준 문장. 각각 앞에 `b`로 "5점", "3점", "1점". 고른 점수와 같은 줄은 `className="hit"`
- 마지막 `div.crit`: `label.field` "서술 의견(선택, 2000자까지)", 안에 `textarea.input`(`maxLength={2000}`, `rows={3}`)
- 부모에게 알림: 점수 버튼을 누르면 `onScoreChange(항목 key, 점수)`, 의견을 바꾸면 `onCommentChange(새 글)`

이 컴포넌트는 입력값을 직접 바꾸지 않습니다. 부모에게 알리기만 합니다. 바꾸는 일은 `EvaluationPage`가 합니다.

### EvaluationReview — `frontend/src/components/EvaluationReview.jsx` (새로 만듦)

**받는 것 (props)**: `targets`, `inputs`. 1주차의 `EvaluationTargets`와 같은 모양입니다.

**이미 있는 재료**: `EVALUATION_CRITERIA`, `initialOf`

**내보내는 것 (그리는 모양)**: 조원마다 `div.crit` 하나

- `div.row` 안에 `span.av`(이름 뒤 두 글자), `h3` 이름
- `div.review-cells` 안에 항목마다 `div.review-cell`: `span` 항목 이름, `b` "{점수}점"
- 의견이 빈 글이 아니면 `div.memo`에 의견

점수를 더하거나 평균 내지 않습니다. 입력한 그대로 보여 줍니다.

### EvaluationPage — `frontend/src/pages/EvaluationPage.jsx` (2주차 부분)

**state 더하기**

| 이름 | 처음 값 | 뜻 |
|---|---|---|
| `inputs` | 1주차의 상수 입력값 | 조원별 입력값. 이제 바뀌므로 state입니다. |

**바꾸는 함수 2개** (page 안에 만듭니다)

| 함수 | 받는 것 | 하는 일 |
|---|---|---|
| `handleScoreChange(targetId, key, score)` | 조원 id, 항목 열쇠, 점수 | 그 조원의 그 항목만 바꾼 새 `inputs`를 넣습니다. |
| `handleCommentChange(targetId, comment)` | 조원 id, 새 글 | 그 조원의 의견만 바꾼 새 `inputs`를 넣습니다. |

객체 state는 고치지 않고 새로 만들어 넣습니다. 바깥 객체(`inputs`)와 그 조원의 객체를 둘 다 새로 만들어야 React가 바뀐 것을 압니다. 펼침 문법(`...`)을 씁니다.

**내보내는 것 (그리는 모양)**

1. `<EvaluationNotice />`
2. `<EvaluationTargets ... />`
3. `section.crit-list` 안에 `<EvaluationTargetForm ... />`. `onScoreChange`에는 고른 조원의 id를 붙여서 `handleScoreChange`를 부르는 함수를 넘깁니다. `key`에 고른 조원의 id를 줍니다. 조원을 바꾸면 새 폼으로 그려집니다.
4. `section.crit-list` 안에 `<EvaluationReview targets={...} inputs={inputs} />`. 데모에서는 "입력 내용 확인" 버튼을 누른 뒤에 보이지만, 이번 주에는 폼 아래에 항상 보여 줘도 됩니다. 아직 고르지 않은 점수는 "점"만 보입니다. 데모는 6개를 다 고른 뒤에만 확인 부분을 열어서 이 모양이 나오지 않습니다.

**정답 확인**: 학생 계정으로 `/teams/1/evaluation`을 엽니다.

- 점수 버튼을 누르면 그 버튼이 골라지고, 칩의 상태가 "입력 중"으로 바뀝니다. 6개를 다 고르면 "입력함"이 됩니다.
- 다른 조원 칩을 눌렀다가 돌아와도 고른 점수가 남아 있습니다.
- 확인 부분에 같은 점수와 의견이 보입니다.
