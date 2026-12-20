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

괄호 안의 번호(F1, B2 등)는 [개발 규약](../conventions.md)의 규칙 번호입니다.

## 상속(extends)은 거의 쓰지 않습니다

조원이 만드는 컴포넌트와 클래스는 부모 클래스를 상속하지 않습니다. "이 값은 어디서 오나요?"의 답은 항상 카드의 "받는 것" 칸에 있습니다.

- 화면의 컴포넌트는 부모 화면(page)이 넘기는 **props**로 값을 받습니다. 예: `<AssignmentList assignments={assignments} />`
- 화면(page)은 주소의 값(`useParams`)과 API 응답으로 값을 받습니다.
- 서버의 Service와 Controller는 Spring이 **생성자**로 넣어 주는 부품을 씁니다. 예: `public AssignmentService(AssignmentRepository assignmentRepository)`
- 서버의 Controller 메서드는 주소의 값(`@PathVariable`)과 로그인한 회원 번호(`@AuthenticationPrincipal`)를 매개변수로 받습니다.

상속이 하나 있습니다. `repository` 폴더의 Repository는 이미 `JpaRepository`를 상속합니다. 그래서 `findById`, `save` 같은 메서드는 파일에 적혀 있지 않아도 들어 있습니다. 조원은 Repository를 고치지 않고 부르기만 합니다.

## 같은 말로 부르는 것

| 말 | 뜻 |
|---|---|
| 회원 번호 | 회원(`Member`)의 `id`. API 응답에서는 `memberId`입니다. |
| 조 참여 기록 | 한 회원이 한 조에 들어간 기록(`TeamMember`). 역할과 조장 여부를 갖습니다. |
| 조 참여 번호 | 조 참여 기록의 `id`. 조원 목록 응답의 `id`입니다. 회원 번호와 다릅니다. |

## 카드 목록

| 주차 | 윤장현 (`yoon`) | 김효민 (`hyomin`) | 양원야 (`yangwenya`) | 이종민 (`jongmin`) | 장호진 (`hojinjang`) |
|---|---|---|---|---|---|
| 1주차 | [내 과제 목록](yoon.md#1주차--내-과제-목록) | [초대 링크 화면](hyomin.md#1주차--초대-링크-화면) | [안내 문구와 조원 칩](yangwenya.md#1주차--안내-문구와-조원-칩) | [과제 목록 조회](jongmin.md#1주차--과제-목록-조회) | [조와 조원 조회](hojinjang.md#1주차--조와-조원-조회) |
| 2주차 | [과제의 조 현황](yoon.md#2주차--과제의-조-현황) | [조 홈](hyomin.md#2주차--조-홈) | [점수 입력과 입력 내용 확인](yangwenya.md#2주차--점수-입력과-입력-내용-확인) | [과제 상세 조회와 단계 검사](jongmin.md#2주차--과제-상세-조회와-단계-검사) | [초대 코드와 합류 미리보기](hojinjang.md#2주차--초대-코드와-합류-미리보기) |
| 3주차 | [새 과제 만들기](yoon.md#3주차--새-과제-만들기) | [산출물 목록 두 탭](hyomin.md#3주차--산출물-목록-두-탭) | [동료평가 입력 단계](yangwenya.md#3주차--동료평가-입력-단계) | [과제 생성](jongmin.md#3주차--과제-생성) | [합류와 역할 지정](hojinjang.md#3주차--합류와-역할-지정) |
| 4주차 | [조원 목록과 초대 링크](yoon.md#4주차--조원-목록과-초대-링크) | [파일 올리기와 산출물 상세](hyomin.md#4주차--파일-올리기와-산출물-상세) | [동료평가 확인과 제출](yangwenya.md#4주차--동료평가-확인과-제출) | [평가 시작](jongmin.md#4주차--평가-시작) | [역할 변경과 역할 이력](hojinjang.md#4주차--역할-변경과-역할-이력) |
| 5주차 | [조원 상세와 역할](yoon.md#5주차--조원-상세와-역할) | [실제 서버에 연결하기](hyomin.md#5주차--실제-서버에-연결하기) | [실제 서버에 연결하기](yangwenya.md#5주차--실제-서버에-연결하기) | [연결 문제 고치기](jongmin.md#5주차--연결-문제-고치기) | [조장 교체](hojinjang.md#5주차--조장-교체) |
| 6주차 | [전체 기록](yoon.md#6주차--전체-기록) | [기여 항목 목록과 등록](hyomin.md#6주차--기여-항목-목록과-등록) | [평가 결과](yangwenya.md#6주차--평가-결과) | [기여 항목 API](jongmin.md#6주차--기여-항목-api) | [전체 기록 API](hojinjang.md#6주차--전체-기록-api) |
| 7주차 | [개인정보 고지](yoon.md#7주차--개인정보-고지) | [기여 항목 상세와 완료확인](hyomin.md#7주차--기여-항목-상세와-완료확인) | [근거 패널](yangwenya.md#7주차--근거-패널) | [완료확인 API](jongmin.md#7주차--완료확인-api) | [근거 기록 API](hojinjang.md#7주차--근거-기록-api) |
| 8주차 | [내 화면 전체 점검](yoon.md#8주차--내-화면-전체-점검) | [산출물 상세에 완료확인 끼우기](hyomin.md#8주차--산출물-상세에-완료확인-끼우기) | [근거 패널 끼우기](yangwenya.md#8주차--근거-패널-끼우기) | [내 API 전체 점검](jongmin.md#8주차--내-api-전체-점검) | [내 API 전체 점검](hojinjang.md#8주차--내-api-전체-점검) |

팀 조장이 만들거나 데모에서 옮기는 파일(보고서, 보드, 댓글, 알림, 진척 흐름, 공통 부품)은 카드가 없습니다. 컴포넌트 지도(`map/components.html`)에서 파일을 누르면 그 파일의 카드로 바로 갈 수 있습니다.

## 시작 데이터

카드의 예시 값은 시작 데이터입니다. 가짜 API와 실제 서버의 시작 데이터는 같습니다. 비밀번호는 모두 `pass1234`입니다.

| 과제 | 단계 | 조 | 조원 (앞이 조장) | 초대 코드 |
|---|---|---|---|---|
| 1번 "발자국 데모 과제" | 기록 단계 | 1번 "1조" | 김민준(student01), 이서연(student02), 박도윤(student03), 최서윤(student04), 정하준(student05) | `demo-team-1` |
| 1번 "발자국 데모 과제" | 기록 단계 | 2번 "2조" | 강지우(student06), 조은우(student07), 윤하은(student08), 장시우(student09), 임지아(student10) | `demo-team-2` |
| 2번 "발자국 평가 단계 과제" | 평가 단계 | 3번 "1조" | 김민준(student01), 이서연(student02), 박도윤(student03) | `demo-evaluation-1` |

- 학생 계정의 이메일은 `student01@example.com`부터 `student10@example.com`까지입니다. 카드의 `student01`은 이 이메일을 줄여 쓴 것입니다.
- 교수 계정은 `professor@example.com`(이교수)입니다. 카드에서는 `professor`로 줄여 씁니다. 두 과제를 모두 만든 교수입니다.
- 가짜 API의 token은 `mock-token-<회원 번호>`입니다. 회원 번호는 교수가 1, student01이 2, student10이 11입니다.
- 임지아(student10)는 개인정보 고지에 아직 동의하지 않았습니다. 로그인하면 고지 화면이 먼저 나옵니다.
- 가짜 API에서 데이터를 바꾸는 버튼을 누르면 `frontend/db.json`이 바뀝니다. 확인이 끝나면 `git restore frontend/db.json`으로 되돌립니다.

## 카드가 코드나 약속과 다를 때

- API 주소와 응답 모양은 `docs/api-draft.md`가 맞습니다. 카드가 다르면 카드가 틀린 것입니다.
- props 이름은 `harness/contracts.json`이 맞습니다.
- 다른 곳을 찾으면 단체방에 캡처를 올립니다. 팀 조장이 카드를 고칩니다.
