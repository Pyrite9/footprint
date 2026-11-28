# 입출력 카드

내가 만들 파일 하나가 **무엇을 받아서, 무엇을 써서, 무엇을 내보내는지** 적은 표입니다.
코드는 적지 않았습니다. 코드는 내가 씁니다. 카드는 길을 잃지 않게 하는 지도입니다.

## 카드를 읽는 법

파일 하나는 함수 하나와 같습니다.

```
받는 것(매개변수)  →  이미 있는 재료(몸통에서 부르는 것)  →  내보내는 것(return)
```

카드마다 아래 네 칸이 있습니다.

| 칸 | 화면(React) | 서버(Spring) |
|---|---|---|
| 받는 것 | 부모 화면이 넘기는 props, 주소의 값(`useParams`), API 응답 | 주소의 값(`@PathVariable`), 로그인한 회원 번호(`@AuthenticationPrincipal Long memberId`), 생성자로 받는 부품 |
| 이미 있는 재료 | `src/api`의 함수, `src/constants`의 상수, `format.js`의 함수, 공통 부품 | Repository 메서드, `TeamAccessChecker`, `AssignmentPhaseChecker`, Entity의 getter |
| 내보내는 것 | 화면에 그리는 모양, 부모에게 알리는 함수(`on...`) | 응답 DTO, 상태 코드 |
| 정답 확인 | 어느 계정으로 어느 주소를 열면 무엇이 보여야 하는지 | 어느 token으로 어느 주소를 부르면 무엇이 와야 하는지 |

"이미 있는 재료"는 새로 만들지 않습니다. 이미 저장소에 있으니 `import` 해서 씁니다.

## 상속(extends)은 쓰지 않습니다

이 저장소의 화면과 서버는 부모 클래스를 상속하지 않습니다. 값을 받는 길은 두 가지뿐입니다.

- 화면: 부모 화면(page)이 컴포넌트에 **props**로 넘깁니다. 예: `<AssignmentList assignments={assignments} />`
- 서버: Spring이 **생성자**로 부품을 넣어 줍니다. 예: `public AssignmentService(AssignmentRepository assignmentRepository)`

그래서 "이 값은 어디서 오나요?"의 답은 항상 카드의 "받는 것" 칸에 있습니다.

## 카드 목록

| 담당 | 1주차 | 2주차 |
|---|---|---|
| 윤장현 (`yoon`) | [내 과제 목록](yoon.md#1주차--내-과제-목록) | [과제의 조 현황](yoon.md#2주차--과제의-조-현황) |
| 김효민 (`hyomin`) | [초대 링크 화면](hyomin.md#1주차--초대-링크-화면) | [조 홈](hyomin.md#2주차--조-홈) |
| 양원야 (`yangwenya`) | [안내 문구와 조원 칩](yangwenya.md#1주차--안내-문구와-조원-칩) | [점수 입력과 입력 내용 확인](yangwenya.md#2주차--점수-입력과-입력-내용-확인) |
| 이종민 (`jongmin`) | [과제 목록 조회](jongmin.md#1주차--과제-목록-조회) | [과제 상세 조회와 단계 검사](jongmin.md#2주차--과제-상세-조회와-단계-검사) |
| 장호진 (`hojinjang`) | [조와 조원 조회](hojinjang.md#1주차--조와-조원-조회) | [초대 코드와 합류 미리보기](hojinjang.md#2주차--초대-코드와-합류-미리보기) |

## 시작 데이터

카드의 예시 값은 시작 데이터입니다. 가짜 API와 실제 서버의 시작 데이터는 같습니다. 비밀번호는 모두 `pass1234`입니다.

| 과제 | 단계 | 조 | 조원 (앞이 조장) | 초대 코드 |
|---|---|---|---|---|
| 1번 "발자국 데모 과제" | 기록 단계 | 1번 "1조" | 김민준(student01), 이서연(student02), 박도윤(student03), 최서윤(student04), 정하준(student05) | `demo-team-1` |
| 1번 "발자국 데모 과제" | 기록 단계 | 2번 "2조" | 강지우(student06), 조은우(student07), 윤하은(student08), 장시우(student09), 임지아(student10) | `demo-team-2` |
| 2번 "발자국 평가 단계 과제" | 평가 단계 | 3번 "1조" | 김민준(student01), 이서연(student02), 박도윤(student03) | `demo-evaluation-1` |

- 교수 계정은 `professor@example.com`(이교수)입니다. 두 과제를 모두 만든 교수입니다.
- 임지아(student10)는 개인정보 고지에 아직 동의하지 않았습니다. 로그인하면 고지 화면이 먼저 나옵니다.
- 가짜 API에서 데이터를 바꾸는 버튼을 누르면 `frontend/db.json`이 바뀝니다. 확인이 끝나면 `git restore frontend/db.json`으로 되돌립니다.

## 카드가 코드나 약속과 다를 때

- API 주소와 응답 모양은 `docs/api-draft.md`가 맞습니다. 카드가 다르면 카드가 틀린 것입니다.
- props 이름은 `harness/contracts.json`이 맞습니다.
- 다른 곳을 찾으면 단체방에 캡처를 올립니다. 팀 조장이 카드를 고칩니다.
