# 이종민 (`jongmin`) 입출력 카드

[카드를 읽는 법](README.md)

서버 파일은 모두 `backend/src/main/java/com/footprint/backend/` 아래에 있습니다. 아래 표의 폴더 이름은 그 아래 폴더입니다.

요청 하나가 지나가는 길은 항상 같습니다.

```
Postman ──▶ Controller ──▶ Service ──▶ Repository ──▶ DB
        ◀── DTO(record) ◀── Entity ◀──
```

- Controller는 Service만 부릅니다(B1).
- Service는 Entity를 돌려줍니다. DTO로 바꾸는 일은 Controller가 `XxxResponse.from(entity)`로 합니다(B2).
- 부품은 생성자로 받습니다. 필드는 `private final`입니다(B3).

## 1주차 — 과제 목록 조회

branch 예: `jongmin/w1-list`. API 1개: `GET /assignments`

### 약속 (`docs/api-draft.md`의 "GET /assignments")

- 교수는 자기가 만든 과제를 만든 순서의 최신순으로 받습니다.
- 학생은 조원으로 참여한 과제를 조에 참여한 순서의 최신순으로 받습니다.
- 볼 과제가 없으면 빈 배열 `[]`입니다.
- token이 없으면 401입니다. 이 401은 `security`가 이미 처리합니다. 내가 만들 것은 없습니다.

### 받는 것

| 무엇 | 어떻게 받나 | 예 |
|---|---|---|
| 로그인한 회원 번호 | Controller 메서드의 매개변수 `@AuthenticationPrincipal Long memberId`. token을 풀어서 Spring이 넣어 줍니다. | 교수 token이면 `1` |

요청 body와 주소의 값은 없습니다.

### 만들 파일 3개

| 파일 | 폴더 | 만들 것 |
|---|---|---|
| `AssignmentResponse.java` | `dto` | `record AssignmentResponse(Long id, String title, LocalDate startDate, LocalDate endDate, AssignmentPhase phase, LocalDateTime evaluationStartedAt)`와 `static AssignmentResponse from(Assignment assignment)` |
| `AssignmentService.java` | `service` | `public List<Assignment> findAllForMember(Long memberId)` |
| `AssignmentController.java` | `controller` | `@RestController`, `@RequestMapping("/assignments")`, `@GetMapping public List<AssignmentResponse> findAll(@AuthenticationPrincipal Long memberId)` |

### 이미 있는 재료

**생성자로 받을 부품** (이번 주에 필요한 것만 받습니다. 다음 주에 더합니다.)

| 부품 | 쓸 메서드 | 돌려주는 것 |
|---|---|---|
| `MemberService` | `findById(Long id)` | `Member`. 없으면 404를 던집니다. |
| `AssignmentRepository` | `findByProfessorIdOrderByIdDesc(Long professorId)` | 그 교수가 만든 과제 목록(최신순) |
| `TeamMemberRepository` | `findByMemberIdOrderByIdDesc(Long memberId)` | 그 회원의 조 참여 기록 목록. 조 참여 번호가 큰 것(나중에 참여한 것)부터 |

**Entity에서 꺼낼 값** (`entity` 폴더. `@Getter`가 붙어 있어서 `getXxx()`로 꺼냅니다.)

| Entity | 꺼낼 값 |
|---|---|
| `Member` | `getMemberType()` → `MemberType.PROFESSOR` 또는 `MemberType.STUDENT` |
| `TeamMember` | `getTeam()` → `Team` |
| `Team` | `getAssignment()` → `Assignment` |
| `Assignment` | `getId()`, `getTitle()`, `getStartDate()`, `getEndDate()`, `getPhase()`, `getEvaluationStartedAt()` |

### 처리

1. 회원을 찾습니다.
2. 교수이면 그 교수가 만든 과제 목록을 돌려줍니다.
3. 학생이면 조 참여 기록 목록을 가져와서, 기록마다 조 → 과제로 따라가 과제 목록을 만들어 돌려줍니다. 한 학생은 한 과제에서 한 조에만 있어서 같은 과제가 두 번 나오지 않습니다.
4. Controller는 받은 `List<Assignment>`를 `AssignmentResponse.from`으로 하나씩 바꿉니다(`stream().map(...).toList()`).

### 내보내는 것

200과 배열입니다. 날짜는 `"2026-11-02"`, 단계는 `"RECORDING"` 같은 글자로 나갑니다. Spring이 record를 JSON으로 바꿔 줍니다.

```json
[
  { "id": 1, "title": "발자국 데모 과제", "startDate": "2026-11-02", "endDate": "2026-12-11", "phase": "RECORDING", "evaluationStartedAt": null }
]
```

### 정답 확인 (Postman)

먼저 `POST /auth/login`으로 token을 받고, `Authorization` header에 `Bearer {token}`을 넣습니다.

- 만들기 전에 부르면 404 "없는 주소입니다"가 옵니다. 고장이 아닙니다. 아직 그 주소를 받는 Controller가 없다는 뜻입니다.
- 코드를 고친 뒤에는 서버를 끄고(`Ctrl+C`) `bootRun`으로 다시 켭니다. 다시 켜지 않으면 고치기 전의 코드가 돕니다.

| token | 와야 하는 것 |
|---|---|
| professor | 과제 2개. `id` 2가 먼저, `id` 1이 다음 |
| student01 | 과제 2개. `id` 2("발자국 평가 단계 과제")가 먼저 |
| student06 | 과제 1개. `id` 1 |
| token 없음 | 401 |

## 2주차 — 과제 상세 조회와 단계 검사

branch 예: `jongmin/w2-detail`. API 1개: `GET /assignments/{assignmentId}`

### 약속 (`docs/api-draft.md`의 "GET /assignments/{assignmentId}")

- 과제를 만든 교수는 조 전부를, 학생은 자기 조만 받습니다. 조는 조 `id` 순서입니다.

| 상태 | 언제 | 누가 처리하나 |
|---|---|---|
| 400 | `assignmentId`가 숫자가 아닐 때 | `exception`이 이미 처리합니다. |
| 401 | token이 없을 때 | `security`가 이미 처리합니다. |
| 403 | 과제를 만든 교수도 아니고 그 과제의 조원도 아닐 때 | `TeamAccessChecker`가 던집니다. |
| 404 | 없는 과제일 때 | 내가 `NotFoundException`을 던집니다. |

### 받는 것

| 무엇 | 어떻게 받나 | 예 |
|---|---|---|
| 과제 번호 | `@PathVariable Long assignmentId` | `/assignments/1`이면 `1` |
| 로그인한 회원 번호 | `@AuthenticationPrincipal Long memberId` | |

### 만들 파일

| 파일 | 폴더 | 만들 것 |
|---|---|---|
| `TeamSummaryResponse.java` | `dto` | `record TeamSummaryResponse(Long id, String name, String leaderName)`와 `static TeamSummaryResponse from(TeamMember leader)` |
| `AssignmentDetailResponse.java` | `dto` | `record AssignmentDetailResponse(Long id, String title, LocalDate startDate, LocalDate endDate, AssignmentPhase phase, LocalDateTime evaluationStartedAt, String professorName, List<TeamSummaryResponse> teams)`와 `static AssignmentDetailResponse from(Assignment assignment, List<TeamMember> leaders)` |
| `AssignmentService.java` | `service` | 메서드 2개 더하기: `public Assignment findById(Long assignmentId, Long memberId)`, `public List<TeamMember> findVisibleTeamLeaders(Assignment assignment, Long memberId)` |
| `AssignmentController.java` | `controller` | `@GetMapping("/{assignmentId}") public AssignmentDetailResponse findById(...)` |
| `AssignmentPhaseChecker.java` | `service` | 코드는 이미 있습니다. 이미 있는 주석은 지우고, 클래스와 메서드마다 내 말로 다시 씁니다. 코드는 바꾸지 않습니다. |

왜 조 목록을 "조장 기록"(`TeamMember`)으로 받나요? 조마다 조장이 한 명이라서 조장 기록 하나가 조 하나입니다. 조장 기록에서 조 이름(`getTeam().getName()`)과 조장 이름(`getMember().getName()`)을 함께 꺼낼 수 있습니다.

### 이미 있는 재료

**생성자에 더할 부품**: `TeamAccessChecker`

| 부품 | 쓸 메서드 | 하는 일 |
|---|---|---|
| `AssignmentRepository` | `findById(Long id)` | `Optional<Assignment>`. 없으면 `.orElseThrow(() -> new NotFoundException("..."))`. 이 메서드는 `AssignmentRepository.java`에 적혀 있지 않습니다. 상속한 `JpaRepository`에 들어 있습니다. |
| `TeamAccessChecker` | `checkAssignmentAccess(Assignment, Long memberId)` | 만든 교수도 조원도 아니면 403을 던집니다. |
| `TeamAccessChecker` | `isProfessorOf(Assignment, Long memberId)` | 이 과제를 만든 교수이면 `true` |
| `TeamAccessChecker` | `checkAssignmentMember(Assignment, Long memberId)` | 이 과제의 조원이면 그 조 참여 기록(`TeamMember`)을 돌려줍니다. |
| `TeamMemberRepository` | `findByTeamAssignmentIdAndLeaderTrueOrderByTeamId(Long assignmentId)` | 그 과제의 조장 기록 전부(조 `id` 순서) |
| `TeamMemberRepository` | `findByTeamIdAndLeaderTrue(Long teamId)` | 그 조의 조장 기록 하나(`Optional`) |

**Entity에서 꺼낼 값**: `Assignment.getProfessor().getName()`, `TeamMember.getTeam()`, `TeamMember.getMember().getName()`, `Team.getId()`, `Team.getName()`

### 처리

1. `findById`: 과제를 찾고(없으면 404), `checkAssignmentAccess`로 권한을 확인한 뒤 과제를 돌려줍니다.
2. `findVisibleTeamLeaders`
   - 만든 교수이면: 그 과제의 조장 기록 전부를 돌려줍니다.
   - 아니면: `checkAssignmentMember`로 내 조 참여 기록을 받고, 내 조의 조장 기록 하나만 담은 목록(`List.of(...)`)을 돌려줍니다.
3. Controller: 1과 2를 차례로 부르고 `AssignmentDetailResponse.from(assignment, leaders)`로 바꿉니다.

권한 확인은 Service에서 합니다. Controller에서 하지 않습니다.

### 내보내는 것

```json
{
  "id": 1, "title": "발자국 데모 과제", "startDate": "2026-11-02", "endDate": "2026-12-11",
  "phase": "RECORDING", "evaluationStartedAt": null,
  "professorName": "이교수",
  "teams": [
    { "id": 1, "name": "1조", "leaderName": "김민준" },
    { "id": 2, "name": "2조", "leaderName": "강지우" }
  ]
}
```

### 정답 확인 (Postman)

| token | 주소 | 와야 하는 것 |
|---|---|---|
| professor | `/assignments/1` | 200, `teams`에 조 2개 |
| student02 | `/assignments/1` | 200, `teams`에 1조 하나 |
| student06 | `/assignments/1` | 200, `teams`에 2조 하나 |
| student06 | `/assignments/2` | 403 |
| professor | `/assignments/999` | 404 |
| professor | `/assignments/abc` | 400 |

### AssignmentPhaseChecker 읽기

- 메서드 3개(`checkRecording`, `checkEvaluation`, `checkEvidenceOpen`)가 무엇을 확인하고 언제 400을 던지는지 내 말로 적습니다.
- 누가 이 메서드를 부르는지 `main`에서 찾아봅니다. 예: 팀 조장이 1주차에 데모에서 옮기는 산출물 Service. 장호진이 2주차에 만드는 초대 코드 발급도 `checkRecording`을 부릅니다. 아직 `main`에 없으면 데모(`footprint-demo`)에서 찾습니다.
- `docs/api-draft.md`에서 "검사 순서는 권한 → 단계임" 줄을 찾습니다. 그 문서에는 규칙만 있고 이유는 없습니다. 왜 권한을 먼저 확인하는 것이 좋은지 내 말로 적습니다.

## 3주차 — 과제 생성

branch 예: `jongmin/w3-create`. API 1개: `POST /assignments`

### POST /assignments — 과제 생성

#### 약속 (`docs/api-draft.md`의 "POST /assignments")

- 교수가 과제, 조, 조장을 한 번에 만듭니다. 조 개수는 `leaderEmails`의 길이입니다. 조 이름은 순서대로 "1조", "2조"입니다.
- 조장은 그 조의 첫 번째 조원으로 함께 등록합니다. 역할명은 비워 둡니다. 역할은 장호진의 역할 지정 API에서 넣습니다.
- 과제는 기록 단계(`RECORDING`)로 시작합니다. 응답에는 조 목록을 넣지 않습니다.
- 검사를 모두 통과한 뒤에 저장합니다. 하나의 트랜잭션이라서 중간에 실패해도 일부만 남지 않습니다.

| 상태 | 언제 | 누가 처리하나 |
|---|---|---|
| 400 | `title`이 비었거나 255자를 넘을 때, 날짜가 없거나 형식이 틀렸을 때, `leaderEmails`가 없거나 빈 배열일 때 | 요청 DTO의 입력값 검사(`@Valid`)가 걸러 냅니다. 메시지는 `exception`이 이미 만듭니다. |
| 400 | 종료일이 시작일보다 앞일 때 | 내가 `InvalidInputException`을 던집니다. |
| 400 | 같은 이메일이 두 번 있을 때 | 내가 `InvalidInputException`을 던집니다. |
| 400 | 가입하지 않은 이메일이거나 학생이 아닌 이메일일 때. 메시지에 그 이메일을 넣습니다. | 내가 `InvalidInputException`을 던집니다. |
| 401 | token이 없을 때 | `security`가 이미 처리합니다. |
| 403 | 교수가 아닌 회원이 부를 때 | 내가 `ForbiddenException`을 던집니다. |

#### 받는 것

| 무엇 | 어떻게 받나 | 예 |
|---|---|---|
| 요청 body | `@Valid @RequestBody AssignmentCreateRequest request` | 아래 JSON |
| 로그인한 회원 번호 | `@AuthenticationPrincipal Long memberId` | 교수 token이면 `1` |

```json
{
  "title": "3주차 시험 과제",
  "startDate": "2026-12-01",
  "endDate": "2026-12-20",
  "leaderEmails": ["student04@example.com", "student07@example.com"]
}
```

#### 만들 파일

| 파일 | 폴더 | 만들 것 |
|---|---|---|
| `AssignmentCreateRequest.java` | `dto` | `record AssignmentCreateRequest(String title, LocalDate startDate, LocalDate endDate, List<String> leaderEmails)`. 칸마다 입력값 검사를 붙입니다: `title`은 `@NotBlank`와 `@Size(max = 255)`, 날짜 둘은 `@NotNull`, `leaderEmails`는 `@NotEmpty` |
| `AssignmentService.java` | `service` | 메서드 더하기: `@Transactional public Assignment create(String title, LocalDate startDate, LocalDate endDate, List<String> leaderEmails, Long memberId)`. 안에서 쓰는 `private` 메서드 2개: `checkProfessor(Member member)`, `findLeaders(List<String> leaderEmails)` |
| `AssignmentController.java` | `controller` | `@PostMapping public AssignmentResponse create(@AuthenticationPrincipal Long memberId, @Valid @RequestBody AssignmentCreateRequest request)`. 요청의 칸을 하나씩 꺼내 Service에 넘기고, 돌려받은 `Assignment`를 `AssignmentResponse.from`으로 바꿉니다. |

응답 DTO는 1주차의 `AssignmentResponse`를 그대로 씁니다. 새로 만들지 않습니다.

#### 이미 있는 재료

**생성자에 더할 부품**: `MemberRepository`, `TeamRepository`

| 부품 | 쓸 메서드 | 하는 일 |
|---|---|---|
| `MemberService` | `findById(Long id)` | 로그인한 회원을 찾습니다. 없으면 404입니다. |
| `MemberRepository` | `findByEmail(String email)` | `Optional<Member>`. 조장 이메일로 회원을 찾습니다. 없으면 입력이 틀린 것이라서 404가 아니라 400을 던집니다. 그래서 `MemberService`가 아니라 Repository를 직접 부릅니다. |
| `AssignmentRepository` | `save(Assignment)` | 저장한 과제를 돌려줍니다. `id`가 채워져 있습니다. `JpaRepository`에 들어 있는 메서드입니다. |
| `TeamRepository` | `save(Team)` | 저장한 조를 돌려줍니다. |
| `TeamMemberRepository` | `save(TeamMember)` | 저장한 조 참여 기록을 돌려줍니다. |

**Entity 생성자** (`entity` 폴더. 생성자를 불러서 새 행을 만듭니다.)

| Entity | 생성자 | 메모 |
|---|---|---|
| `Assignment` | `new Assignment(title, startDate, endDate, professor)` | 단계는 생성자가 `RECORDING`으로 넣습니다. |
| `Team` | `new Team(assignment, name)` | 초대 코드는 비어 있습니다. 조장이 나중에 발급합니다. |
| `TeamMember` | `new TeamMember(team, member, true)` | 세 번째 값 `true`가 조장이라는 뜻입니다. |

**꺼낼 값**: `Member.getMemberType()` → `MemberType.PROFESSOR` 또는 `MemberType.STUDENT`. 두 날짜의 앞뒤는 `LocalDate`의 `isBefore(...)`로 비교합니다.

#### 처리

1. `create`
   1. 로그인한 회원을 찾고 `checkProfessor`로 교수인지 확인합니다. 교수가 아니면 403 "교수만 과제를 만들 수 있습니다"입니다.
   2. 종료일이 시작일보다 앞이면 400 "종료일이 시작일보다 앞입니다"를 던집니다.
   3. `findLeaders`로 조장 이메일을 모두 검사하고 회원 목록을 받습니다. 저장하기 전에 검사를 끝냅니다.
   4. 과제를 저장합니다.
   5. 조장 목록을 순서대로 돌면서 조("1조", "2조")를 저장하고, 그 조에 조장 기록을 저장합니다.
   6. 저장한 과제를 돌려줍니다.
2. `findLeaders`
   - 이미 본 이메일을 `Set`에 모읍니다. 같은 이메일이 다시 나오면 400 "같은 이메일을 두 조의 조장으로 지정할 수 없습니다: (이메일)"입니다.
   - 회원이 없으면 400 "가입하지 않은 이메일입니다: (이메일)"입니다.
   - 학생이 아니면 400 "학생이 아닌 회원은 조장이 될 수 없습니다: (이메일)"입니다.
   - 통과한 회원을 받은 순서대로 목록에 담아 돌려줍니다.
3. `@Transactional`은 과제, 조, 조장 저장을 하나로 묶습니다. 중간에 예외가 나면 앞에서 저장한 것도 모두 취소됩니다.

`@Valid`는 Controller 메서드보다 먼저 돕니다. 그래서 학생 token이라도 body가 비었으면 403보다 400이 먼저 나옵니다. 고장이 아닙니다.

#### 내보내는 것

200과 1주차와 같은 모양의 과제 하나입니다.

```json
{ "id": 3, "title": "3주차 시험 과제", "startDate": "2026-12-01", "endDate": "2026-12-20", "phase": "RECORDING", "evaluationStartedAt": null }
```

#### 정답 확인 (Postman)

method를 `POST`로 바꾸고, Body 탭에서 `raw`와 `JSON`을 고른 뒤 JSON을 넣습니다. 시작 데이터에는 과제가 2개 있어서 처음 만든 과제의 `id`는 3입니다.

| token | 보내는 body | 와야 하는 것 |
|---|---|---|
| professor | 위 "받는 것"의 JSON | 200. `id` 3, `phase` `"RECORDING"`, `evaluationStartedAt` null |
| professor | (확인) `GET /assignments/3` | 200. `teams`에 "1조"(조장 최서윤)와 "2조"(조장 조은우) |
| student01 | 위 "받는 것"의 JSON | 403 `FORBIDDEN` |
| professor | `{}` | 400 "입력값이 올바르지 않습니다. endDate: 값이 없습니다, leaderEmails: 비어 있습니다, startDate: 값이 없습니다, title: 비어 있습니다" |
| professor | `endDate`를 `"2026-11-30"`으로 바꾼 JSON | 400 "종료일이 시작일보다 앞입니다" |
| professor | `leaderEmails`를 `["student04@example.com", "student04@example.com"]`으로 바꾼 JSON | 400 "같은 이메일을 두 조의 조장으로 지정할 수 없습니다: student04@example.com" |
| professor | `leaderEmails`를 `["student04@example.com", "nobody@example.com"]`으로 바꾼 JSON | 400 "가입하지 않은 이메일입니다: nobody@example.com" |
| professor | `leaderEmails`를 `["professor@example.com"]`으로 바꾼 JSON | 400 "학생이 아닌 회원은 조장이 될 수 없습니다: professor@example.com" |
| professor | (확인) `GET /assignments` | 400이 난 요청의 과제는 목록에 없습니다. 검사에서 걸린 요청은 아무것도 저장하지 않습니다. |

## 4주차 — 평가 시작

branch 예: `jongmin/w4-evaluation`. API 1개: `POST /assignments/{assignmentId}/start-evaluation`

### POST /assignments/{assignmentId}/start-evaluation — 평가 시작

#### 약속 (`docs/api-draft.md`의 "POST /assignments/{assignmentId}/start-evaluation")

- 과제를 만든 교수가 과제를 기록 단계에서 평가 단계로 바꿉니다. 되돌릴 수 없습니다.
- 요청 body는 없습니다. 시작 시각은 서버가 기록합니다.
- 응답 모양은 `POST /assignments`의 응답과 같습니다.

| 상태 | 언제 | 누가 처리하나 |
|---|---|---|
| 400 | `assignmentId`가 숫자가 아닐 때 | `exception`이 이미 처리합니다. |
| 400 | 이미 평가 단계일 때 | 내가 `InvalidInputException`을 던집니다. |
| 401 | token이 없을 때 | `security`가 이미 처리합니다. |
| 403 | 과제를 만든 교수가 아닐 때(그 과제의 조장, 다른 교수 포함) | 내가 `ForbiddenException`을 던집니다. |
| 404 | 없는 과제일 때 | 내가 `NotFoundException`을 던집니다. |

#### 받는 것

| 무엇 | 어떻게 받나 | 예 |
|---|---|---|
| 과제 번호 | `@PathVariable Long assignmentId` | `/assignments/3/start-evaluation`이면 `3` |
| 로그인한 회원 번호 | `@AuthenticationPrincipal Long memberId` | |

#### 만들 파일

| 파일 | 폴더 | 만들 것 |
|---|---|---|
| `AssignmentService.java` | `service` | 메서드 더하기: `@Transactional public Assignment startEvaluation(Long assignmentId, Long memberId)` |
| `AssignmentController.java` | `controller` | `@PostMapping("/{assignmentId}/start-evaluation") public AssignmentResponse startEvaluation(@AuthenticationPrincipal Long memberId, @PathVariable Long assignmentId)` |

생성자에 더할 부품은 없습니다. 2주차까지 받은 부품으로 충분합니다.

#### 이미 있는 재료

| 부품 | 쓸 메서드 | 하는 일 |
|---|---|---|
| `AssignmentRepository` | `findById(Long id)` | `Optional<Assignment>`. 없으면 404를 던집니다. |
| `TeamAccessChecker` | `isProfessorOf(Assignment, Long memberId)` | 이 과제를 만든 교수이면 `true` |
| `Assignment` (Entity) | `getPhase()` | 지금 단계. `AssignmentPhase.RECORDING` 또는 `AssignmentPhase.EVALUATION` |
| `Assignment` (Entity) | `startEvaluation()` | 단계를 `EVALUATION`으로 바꾸고 지금 시각을 `evaluationStartedAt`에 넣습니다. |

`Assignment.java`의 `startEvaluation()`과 그 위 주석을 먼저 읽습니다. Entity의 값은 Entity 자기 메서드로만 바꿉니다. `@Setter`는 쓰지 않습니다(B3).

#### 처리

1. 과제를 찾습니다. 없으면 404 "과제가 없습니다. id=(번호)"입니다.
2. `isProfessorOf`가 `false`이면 403 "과제를 만든 교수만 평가를 시작할 수 있습니다"를 던집니다.
3. 단계가 이미 `EVALUATION`이면 400 "이미 평가 단계입니다"를 던집니다.
4. `assignment.startEvaluation()`을 부르고 과제를 돌려줍니다.
5. Controller는 `AssignmentResponse.from`으로 바꿔 돌려줍니다.

- 2번(권한)을 3번(단계)보다 먼저 합니다. 2주차에 적은 "권한 → 단계"의 이유와 같습니다.
- 3번은 `AssignmentPhaseChecker.checkRecording`을 쓰지 않고 단계를 직접 비교합니다. `checkRecording`의 메시지는 "조 운영과 과정 기록을 바꿀 수 없습니다"라서 이 상황에 맞지 않습니다.
- `save`를 부르지 않습니다. `@Transactional` 메서드 안에서 읽은 Entity의 값을 바꾸면, 메서드가 끝날 때 JPA가 바뀐 값을 찾아 DB에 저장합니다. 이것을 dirty checking이라고 부릅니다.

**알림은 넣지 않습니다.** 데모는 이 메서드에서 `NotificationService`의 `notifyEvaluationStarted(assignment)`를 부릅니다. 이 연결은 팀 조장이 7주차에 이 메서드에 더합니다. 그래서 7주차 전까지는 평가를 시작해도 알림이 생기지 않습니다. 생성자에 `NotificationService`도 받지 않습니다.

#### 내보내는 것

```json
{ "id": 3, "title": "3주차 시험 과제", "startDate": "2026-12-01", "endDate": "2026-12-20", "phase": "EVALUATION", "evaluationStartedAt": "2026-12-16T10:00:00" }
```

`evaluationStartedAt`은 부른 시각입니다. 초까지만 나옵니다.

#### 정답 확인 (Postman)

**1번 과제("발자국 데모 과제")로 시험하지 않습니다.** 평가 시작은 되돌릴 수 없습니다. 1번 과제가 평가 단계가 되면 다른 기능의 시험 데이터가 모두 막힙니다. 3주차에 만든 3번 과제로 시험합니다. 3번 과제가 없으면 3주차 "정답 확인"의 첫 줄을 먼저 부릅니다.

실수로 1번 과제를 바꿨으면 `backend/README.md`의 "개발 데이터베이스를 처음부터 다시 만들기"를 따릅니다.

| 순서 | token | 주소 | 와야 하는 것 |
|---|---|---|---|
| 1 | student04 | `POST /assignments/3/start-evaluation` | 403. 이 과제 1조의 조장이어도 교수가 아니라서 막힙니다. |
| 2 | professor | `POST /assignments/999/start-evaluation` | 404 |
| 3 | professor | `POST /assignments/abc/start-evaluation` | 400 "주소의 값이 올바르지 않습니다. assignmentId: 정수여야 합니다" |
| 4 | professor | `POST /assignments/3/start-evaluation` | 200. `phase` `"EVALUATION"`, `evaluationStartedAt`에 지금 시각 |
| 5 | professor | `GET /assignments/3` | 200. `phase` `"EVALUATION"` |
| 6 | professor | `POST /assignments/3/start-evaluation` | 400 "이미 평가 단계입니다" |
| 7 | professor | `POST /assignments/2/start-evaluation` | 400 "이미 평가 단계입니다". 시작 데이터의 2번 과제는 처음부터 평가 단계입니다. |

## 5주차 — 연결 문제 고치기

branch 예: `jongmin/w5-fix`. 새 파일은 없습니다. 이번 주에 팀 조장이 화면을 실제 서버에 이어 핵심 흐름을 처음 눌러 봅니다. 찾은 문제에 담당을 붙여 단체방에 올립니다.

### 할 일

1. 단체방에서 내 이름이 붙은 과제 API 문제를 찾습니다.
2. 문제마다 Postman으로 같은 요청을 보내 다시 일으킵니다.
3. 500이 나오면 서버를 켠 터미널의 로그를 봅니다. 응답에는 "서버에서 오류가 났습니다"만 나갑니다. 원인은 로그에만 있습니다. 로그에서 `Exception`이 처음 나오는 줄과, 그 아래에서 `com.footprint.backend`로 시작하는 첫 줄을 찾습니다. 그 줄이 내 코드에서 멈춘 곳입니다.
4. 응답 모양이 다르면 `docs/api-draft.md`의 그 API 절과 칸 이름을 하나씩 비교합니다. 칸 이름 하나가 달라도 화면에는 빈칸이 나옵니다.
5. 고친 뒤 아래 표를 처음부터 다시 부릅니다.

화면이 보내는 값이 api-draft와 다르면 내 코드를 고치지 않습니다. 단체방에 요청과 응답 캡처를 올립니다.

### 정답 확인 (Postman)

과제 API 4개(`GET /assignments`, `GET /assignments/{assignmentId}`, `POST /assignments`, `POST /assignments/{assignmentId}/start-evaluation`)를 다시 부릅니다. 1주차부터 4주차까지의 "정답 확인" 표를 다시 쓰고, 아래 줄을 꼭 확인합니다.

| token | 주소 | 와야 하는 것 |
|---|---|---|
| professor | `GET /assignments` | 200. 시작 데이터 2개와 내가 만든 과제. 최신순 |
| student02 | `GET /assignments/1` | 200. `teams`에 1조 하나 |
| student06 | `GET /assignments/2` | 403 |
| student01 | `POST /assignments` (3주차의 JSON) | 403 |
| professor | `POST /assignments` (`{}`) | 400과 틀린 칸 4개 |
| student04 | `POST /assignments/3/start-evaluation` | 403 |
| token 없음 | 위 4개 주소 아무거나 | 401 |

응답의 칸 이름, 날짜 모양(`"2026-11-02"`), 시각 모양(`"2026-12-16T10:00:00"`), 단계 글자(`"RECORDING"`)가 api-draft와 같아야 합니다.

## 6주차 — 기여 항목 API

branch 예: `jongmin/w6-contributions`. API 4개

- `POST /teams/{teamId}/contributions`
- `GET /teams/{teamId}/contributions`
- `POST /contributions/{contributionId}/report`
- `POST /contributions/{contributionId}/cancel`

기여 항목은 파일이 남지 않는 일(회의 진행, 자료 취합 등)의 기록입니다. 먼저 `entity/Contribution.java`의 클래스 주석을 읽습니다. 상태 열이 없습니다. `canceledAt`이 있으면 취소됨, `reportedAt`이 있으면 보고됨, 둘 다 없으면 보고 전입니다.

### 만들 파일 (API 4개 전체)

| 파일 | 폴더 | 만들 것 |
|---|---|---|
| `ContributionCreateRequest.java` | `dto` | `record ContributionCreateRequest(String title, Long teamMemberId)`. `title`은 `@NotBlank`와 `@Size(max = 255)`, `teamMemberId`는 `@NotNull` |
| `ContributionReportRequest.java` | `dto` | `record ContributionReportRequest(String memo)`. `memo`는 `@NotBlank`와 `@Size(max = 2000)` |
| `ContributionResponse.java` | `dto` | `record ContributionResponse(Long id, String title, Long assigneeMemberId, String assigneeName, LocalDateTime createdAt, String reportMemo, LocalDateTime reportedAt, LocalDateTime canceledAt)`와 `static ContributionResponse from(Contribution contribution)` |
| `ContributionService.java` | `service` | `create`, `findAll`, `report`, `cancel`. 안에서 쓰는 `private` 메서드 2개: `findTeam(Long teamId)`, `findContributionWithLock(Long contributionId)` |
| `ContributionController.java` | `controller` | `@RestController`. 주소가 `/teams/...`와 `/contributions/...` 두 갈래라서 클래스에 `@RequestMapping`을 붙이지 않습니다. 메서드마다 주소 전체를 적습니다. |

`assigneeMemberId`와 `assigneeName`은 담당 조원의 조 참여 기록(`getAssignee()`)에서 회원(`getMember()`)으로 따라가 꺼냅니다. 조 참여 번호가 아니라 회원 번호입니다.

### 이미 있는 재료 (API 4개 전체)

**생성자로 받을 부품**: `ContributionRepository`, `TeamRepository`, `TeamMemberRepository`, `TeamAccessChecker`, `AssignmentPhaseChecker`

| 부품 | 쓸 메서드 | 하는 일 |
|---|---|---|
| `TeamRepository` | `findById(Long id)` | `Optional<Team>`. 없으면 404 |
| `TeamMemberRepository` | `findById(Long id)` | `Optional<TeamMember>`. 담당 조원의 조 참여 기록 |
| `ContributionRepository` | `save(Contribution)` | 저장한 항목 |
| `ContributionRepository` | `findByTeamIdOrderByIdDesc(Long teamId)` | 한 조의 항목 목록. 최근에 등록한 것부터. 취소된 항목도 들어 있습니다. |
| `ContributionRepository` | `findWithLockById(Long id)` | `Optional<Contribution>`. 찾으면서 그 행을 잠급니다. 보고와 취소에 씁니다. |
| `TeamAccessChecker` | `checkLeader(Team, Long memberId)` | 그 조의 조장이 아니면 403 |
| `TeamAccessChecker` | `checkTeamAccess(Team, Long memberId)` | 그 조의 조원도, 그 과제를 만든 교수도 아니면 403 |
| `TeamAccessChecker` | `checkAssignee(Contribution, Long memberId)` | 담당 조원이 아니면 403 |
| `AssignmentPhaseChecker` | `checkRecording(Assignment)` | 기록 단계가 아니면 400 "평가 단계에서는 조 운영과 과정 기록을 바꿀 수 없습니다" |

**Entity**

| Entity | 쓸 것 |
|---|---|
| `Contribution` | 생성자 `new Contribution(team, assignee, title)`. 등록 시각은 생성자가 넣습니다. |
| `Contribution` | `isReported()`, `isCanceled()`, `report(String memo)`, `cancel()` |
| `Contribution` | `getId()`, `getTitle()`, `getTeam()`, `getAssignee()`, `getCreatedAt()`, `getReportMemo()`, `getReportedAt()`, `getCanceledAt()` |
| `Team` | `getId()`, `getAssignment()` |
| `TeamMember` | `getTeam()`, `getMember()` |

**알림은 넣지 않습니다.** 데모는 `create`에서 `notifyContributionAssigned`를, `report`에서 `notifyContributionReported`를 부릅니다. 이 연결은 팀 조장이 7주차에 더합니다. 생성자에 `NotificationService`도 받지 않습니다.

### POST /teams/{teamId}/contributions — 기여 항목 등록

#### 약속 (`docs/api-draft.md`의 "POST /teams/{teamId}/contributions")

- 조장이 항목명과 담당 조원 한 명을 정해 등록합니다. 조장 자신도 담당이 됩니다. 역할이 없는 조원도 됩니다.
- `title`은 앞뒤 공백을 지우고 저장합니다. 등록 시각은 서버가 기록합니다.
- 등록한 항목은 고칠 수 없습니다.

| 상태 | 언제 |
|---|---|
| 400 | 입력값이 틀렸을 때, 주소의 번호가 숫자가 아닐 때, 평가 단계일 때 |
| 401 | token이 없을 때 |
| 403 | 조장이 아닐 때(교수 포함) |
| 404 | 없는 조일 때, 담당이 이 조의 조원이 아닐 때 |

#### 받는 것

| 무엇 | 어떻게 받나 | 예 |
|---|---|---|
| 조 번호 | `@PathVariable Long teamId` | `/teams/1/contributions`이면 `1` |
| 로그인한 회원 번호 | `@AuthenticationPrincipal Long memberId` | |
| 요청 body | `@Valid @RequestBody ContributionCreateRequest request` | `{ "title": "발표 자료 취합", "teamMemberId": 2 }` |

`teamMemberId`는 회원 번호가 아니라 **조 참여 번호**입니다. 시작 데이터에서 1조의 조 참여 번호는 1(김민준)부터 5(정하준)까지, 2조는 6(강지우)부터 10(임지아)까지, 평가 단계 과제의 조(3번 조)는 11(김민준)부터 13(박도윤)까지입니다.

#### 처리 (`@Transactional public Contribution create(Long teamId, String title, Long assigneeId, Long memberId)`)

1. `findTeam`으로 조를 찾습니다. 없으면 404 "조가 없습니다. id=(번호)"입니다.
2. `checkLeader`로 조장인지 확인합니다.
3. `checkRecording`으로 그 조의 과제가 기록 단계인지 확인합니다.
4. `teamMemberRepository.findById(assigneeId)`로 담당 조원을 찾습니다. 그 기록의 조 번호가 `teamId`와 다르면 없는 것으로 봅니다. 둘 다 404 "이 조의 조원이 아닙니다. id=(번호)"입니다. `Optional`의 `filter(...)`를 쓰면 이어서 쓸 수 있습니다.
5. `new Contribution(team, assignee, title.trim())`을 저장하고 돌려줍니다.

Controller는 `request.title()`과 `request.teamMemberId()`를 꺼내 넘기고, 받은 항목을 `ContributionResponse.from`으로 바꿉니다.

#### 내보내는 것

200과 저장된 항목 하나입니다. 모양은 목록의 한 줄과 같습니다.

```json
{ "id": 3, "title": "발표 자료 취합", "assigneeMemberId": 3, "assigneeName": "이서연", "createdAt": "2026-12-16T10:00:00", "reportMemo": null, "reportedAt": null, "canceledAt": null }
```

### GET /teams/{teamId}/contributions — 기여 항목 목록

#### 약속 (`docs/api-draft.md`의 "GET /teams/{teamId}/contributions")

- 그 조의 조원과 그 과제를 만든 교수가 봅니다. 최근에 등록한 것부터 돌려줍니다.
- 취소된 항목도 빼지 않습니다. 평가 단계에서도 봅니다.

| 상태 | 언제 |
|---|---|
| 400 | 주소의 번호가 숫자가 아닐 때 |
| 401 | token이 없을 때 |
| 403 | 그 조의 조원도 그 과제를 만든 교수도 아닐 때 |
| 404 | 없는 조일 때 |

#### 받는 것

`@PathVariable Long teamId`, `@AuthenticationPrincipal Long memberId`. 요청 body는 없습니다.

#### 처리 (`public List<Contribution> findAll(Long teamId, Long memberId)`)

1. `findTeam`으로 조를 찾습니다.
2. `checkTeamAccess`로 권한을 확인합니다.
3. `findByTeamIdOrderByIdDesc(teamId)`의 결과를 돌려줍니다.

읽기만 하는 메서드라서 `@Transactional`을 붙이지 않습니다. 단계 검사도 하지 않습니다.

#### 내보내는 것

200과 배열입니다. 항목이 없으면 `[]`입니다.

### POST /contributions/{contributionId}/report — 완료 보고

#### 약속 (`docs/api-draft.md`의 "POST /contributions/{contributionId}/report")

- 담당 조원 본인이 기록 단계에서 한 번만 보고합니다. `memo`는 앞뒤 공백을 지우고 저장합니다. 보고 시각은 서버가 기록합니다.
- 메모는 보고한 뒤 고칠 수 없습니다.
- 보고 요청이 겹쳐도 항목 행을 잠가 하나만 저장됩니다. 나머지는 409입니다.

| 상태 | 언제 |
|---|---|
| 400 | 입력값이 틀렸을 때, 주소의 번호가 숫자가 아닐 때, 평가 단계일 때, 취소된 항목일 때 |
| 401 | token이 없을 때 |
| 403 | 담당 조원이 아닐 때(조장, 교수 포함) |
| 404 | 없는 항목일 때 |
| 409 | 이미 보고했을 때. `DuplicateException`을 던집니다. |

#### 받는 것

| 무엇 | 어떻게 받나 | 예 |
|---|---|---|
| 항목 번호 | `@PathVariable Long contributionId` | `/contributions/1/report`이면 `1` |
| 로그인한 회원 번호 | `@AuthenticationPrincipal Long memberId` | |
| 요청 body | `@Valid @RequestBody ContributionReportRequest request` | `{ "memo": "회의록을 정리해 조 공유 폴더에 올렸습니다." }` |

#### 처리 (`@Transactional public Contribution report(Long contributionId, String memo, Long memberId)`)

1. `findContributionWithLock`으로 항목을 찾으면서 잠급니다. 없으면 404 "기여 항목이 없습니다. id=(번호)"입니다.
2. `checkAssignee`로 담당 조원인지 확인합니다.
3. `checkRecording`으로 단계를 확인합니다. 과제는 `contribution.getTeam().getAssignment()`로 따라갑니다.
4. 취소된 항목이면 400 "취소된 항목은 보고할 수 없습니다"입니다.
5. 이미 보고했으면 409 "이미 완료 보고한 항목입니다"입니다.
6. `contribution.report(memo.trim())`을 부르고 항목을 돌려줍니다. `save`는 부르지 않습니다(4주차의 dirty checking).

왜 잠그나요? 같은 항목에 보고 요청 두 개가 동시에 오면, 둘 다 "아직 보고 안 함"으로 읽고 둘 다 저장할 수 있습니다. 잠그면 두 번째 요청은 첫 번째 트랜잭션이 끝날 때까지 기다립니다. 그다음에 읽으면 이미 보고된 상태라서 409가 됩니다. 잠금은 트랜잭션이 끝나면 풀립니다. 그래서 잠그는 메서드에는 `@Transactional`이 꼭 있어야 합니다.

#### 내보내는 것

200과 `reportMemo`, `reportedAt`이 채워진 항목입니다.

### POST /contributions/{contributionId}/cancel — 기여 항목 취소

#### 약속 (`docs/api-draft.md`의 "POST /contributions/{contributionId}/cancel")

- 조장이 기록 단계에서 보고 전 항목을 취소합니다. 요청 body는 없습니다. 취소 시각은 서버가 기록합니다.
- 행을 지우지 않습니다. 목록에 그대로 남고 `canceledAt`이 채워집니다.
- 보고와 취소가 겹쳐도 항목 행을 잠가 하나만 성공합니다. 조장이 바뀌면 새 조장이 취소합니다.

| 상태 | 언제 |
|---|---|
| 400 | 주소의 번호가 숫자가 아닐 때, 평가 단계일 때, 이미 취소됐을 때, 이미 보고한 항목일 때 |
| 401 | token이 없을 때 |
| 403 | 조장이 아닐 때(담당 조원, 교수 포함) |
| 404 | 없는 항목일 때 |

#### 받는 것

`@PathVariable Long contributionId`, `@AuthenticationPrincipal Long memberId`. 요청 body는 없습니다.

#### 처리 (`@Transactional public Contribution cancel(Long contributionId, Long memberId)`)

1. `findContributionWithLock`으로 항목을 찾으면서 잠급니다.
2. `checkLeader(contribution.getTeam(), memberId)`로 조장인지 확인합니다. 부를 때의 조장을 보므로 조장이 바뀌면 새 조장이 통과합니다.
3. `checkRecording`으로 단계를 확인합니다.
4. 이미 취소됐으면 400 "이미 취소된 항목입니다"입니다.
5. 이미 보고했으면 400 "보고한 항목은 취소할 수 없습니다"입니다.
6. `contribution.cancel()`을 부르고 항목을 돌려줍니다.

#### 내보내는 것

200과 `canceledAt`이 채워진 항목입니다.

### 정답 확인 (Postman)

시작 데이터의 기여 항목은 2건입니다. 1번 "회의록 정리"는 1조, 담당 박도윤(student03), 보고 전입니다. 2번 "자료 취합"은 평가 단계 과제의 조(3번 조), 담당 이서연(student02), 보고됨입니다. 새로 등록한 항목은 3번부터입니다. 위에서부터 차례로 부릅니다.

**등록과 목록**

| 순서 | token | 주소와 body | 와야 하는 것 |
|---|---|---|---|
| 1 | student02 | `POST /teams/1/contributions` `{ "title": "발표 자료 취합", "teamMemberId": 2 }` | 403. 조장이 아닙니다. |
| 2 | professor | 1번과 같음 | 403. 교수도 등록하지 않습니다. |
| 3 | student01 | `POST /teams/1/contributions` `{ "title": "", "teamMemberId": 2 }` | 400 "입력값이 올바르지 않습니다. title: 비어 있습니다" |
| 4 | student01 | `POST /teams/1/contributions` `{ "title": "발표 자료 취합", "teamMemberId": 6 }` | 404. 6번은 2조의 조원입니다. |
| 5 | student01 | `POST /teams/3/contributions` `{ "title": "발표 자료 취합", "teamMemberId": 12 }` | 400 "평가 단계에서는 조 운영과 과정 기록을 바꿀 수 없습니다" |
| 6 | student01 | `POST /teams/1/contributions` `{ "title": "  발표 자료 취합  ", "teamMemberId": 2 }` | 200. `title` `"발표 자료 취합"`(앞뒤 공백 없음), `assigneeMemberId` 3, `assigneeName` "이서연". 응답의 `id`를 적어 둡니다(새 DB이면 3). |
| 7 | student06 | `GET /teams/1/contributions` | 403 |
| 8 | student04 | `GET /teams/1/contributions` | 200. 첫 줄이 6번에서 등록한 항목, 다음 줄이 "회의록 정리" |
| 9 | professor | `GET /teams/1/contributions` | 200. 8번과 같음 |
| 10 | professor | `GET /teams/999/contributions` | 404 |

**완료 보고**

| 순서 | token | 주소와 body | 와야 하는 것 |
|---|---|---|---|
| 11 | student01 | `POST /contributions/1/report` `{ "memo": "회의록을 정리했습니다." }` | 403. 조장이어도 담당이 아닙니다. |
| 12 | student03 | `POST /contributions/1/report` `{ "memo": "" }` | 400 "입력값이 올바르지 않습니다. memo: 비어 있습니다" |
| 13 | student03 | `POST /contributions/1/report` `{ "memo": "회의록을 정리했습니다." }` | 200. `reportMemo`와 `reportedAt`이 채워짐 |
| 14 | student03 | 13번과 같음 | 409 "이미 완료 보고한 항목입니다" |
| 15 | student02 | `POST /contributions/2/report` `{ "memo": "다시 보고합니다." }` | 400 "평가 단계에서는 조 운영과 과정 기록을 바꿀 수 없습니다". 권한은 통과하고 단계에서 막힙니다. |
| 16 | student03 | `POST /contributions/999/report` `{ "memo": "회의록을 정리했습니다." }` | 404 |

**취소** (`{id}`는 6번에서 적어 둔 번호입니다)

| 순서 | token | 주소 | 와야 하는 것 |
|---|---|---|---|
| 17 | student02 | `POST /contributions/{id}/cancel` | 403. 담당 조원도 취소하지 않습니다. |
| 18 | student01 | `POST /contributions/{id}/cancel` | 200. `canceledAt`이 채워짐 |
| 19 | student01 | `POST /contributions/{id}/cancel` | 400 "이미 취소된 항목입니다" |
| 20 | student02 | `POST /contributions/{id}/report` `{ "memo": "정리했습니다." }` | 400 "취소된 항목은 보고할 수 없습니다" |
| 21 | student01 | `POST /contributions/1/cancel` | 400 "보고한 항목은 취소할 수 없습니다" |
| 22 | student01 | `POST /contributions/2/cancel` | 400 "평가 단계에서는 조 운영과 과정 기록을 바꿀 수 없습니다" |
| 23 | student02 | `GET /teams/1/contributions` | 200. 취소한 항목이 빠지지 않고 `canceledAt`과 함께 나옴 |

## 7주차 — 완료확인 API

branch 예: `jongmin/w7-confirmations`. API 5개

- `POST /deliverables/{deliverableId}/confirmations`
- `POST /contributions/{contributionId}/confirmations`
- `POST /confirmations/{confirmationId}/cancel`
- `GET /deliverables/{deliverableId}/confirmations`
- `GET /contributions/{contributionId}/confirmations`

완료확인은 같은 조의 다른 조원이 "이 기록을 확인했다"고 남기는 기록입니다. 먼저 `entity/Confirmation.java`의 클래스 주석을 읽습니다. 대상 열이 둘(`deliverable`, `contribution`)이고 한 행에는 둘 중 하나만 채웁니다. 생성자도 대상마다 하나씩 두 개입니다.

확인을 세지 않습니다. 건수를 응답에 넣거나 점수로 바꾸지 않습니다.

### 만들 파일 (API 5개 전체)

| 파일 | 폴더 | 만들 것 |
|---|---|---|
| `ConfirmationResponse.java` | `dto` | `record ConfirmationResponse(Long id, Long deliverableId, Long contributionId, Long confirmerMemberId, String confirmerName, LocalDateTime confirmedAt, LocalDateTime canceledAt)`와 `static ConfirmationResponse from(Confirmation confirmation)` |
| `ConfirmationService.java` | `service` | `confirmDeliverable`, `confirmContribution`, `cancel`, `findForDeliverable`, `findForContribution` |
| `ConfirmationController.java` | `controller` | `@RestController`. 6주차처럼 클래스에 `@RequestMapping`을 붙이지 않고 메서드마다 주소 전체를 적습니다. |

요청 body가 있는 API가 없어서 요청 DTO는 만들지 않습니다.

`from`에서 `getDeliverable()`이나 `getContribution()`은 `null`일 수 있습니다. `null`이면 번호도 `null`로 넣습니다. `null`에서 `getId()`를 부르면 500이 납니다.

### 이미 있는 재료 (API 5개 전체)

**생성자로 받을 부품**: `ConfirmationRepository`, `DeliverableRepository`, `ContributionRepository`, `TeamAccessChecker`, `AssignmentPhaseChecker`

| 부품 | 쓸 메서드 | 하는 일 |
|---|---|---|
| `DeliverableRepository` | `findWithLockById(Long id)` | 산출물을 찾으면서 잠급니다. 확인할 때 씁니다. |
| `DeliverableRepository` | `findById(Long id)` | 산출물을 찾습니다. 이력을 볼 때 씁니다. |
| `ContributionRepository` | `findWithLockById(Long id)`, `findById(Long id)` | 위와 같은 쓰임입니다. |
| `ConfirmationRepository` | `save(Confirmation)` | 저장한 확인 |
| `ConfirmationRepository` | `findWithLockById(Long id)` | 확인을 찾으면서 잠급니다. 취소에 씁니다. |
| `ConfirmationRepository` | `existsByDeliverableIdAndConfirmerIdAndCanceledAtIsNull(Long deliverableId, Long confirmerId)` | 이 조원의 유효한(취소하지 않은) 확인이 이 산출물에 이미 있으면 `true` |
| `ConfirmationRepository` | `existsByContributionIdAndConfirmerIdAndCanceledAtIsNull(Long contributionId, Long confirmerId)` | 기여 항목에 대해 위와 같음 |
| `ConfirmationRepository` | `findByDeliverableIdOrderByIdDesc(Long deliverableId)`, `findByContributionIdOrderByIdDesc(Long contributionId)` | 이력. 최근 것부터. 취소한 확인도 들어 있습니다. |
| `TeamAccessChecker` | `checkTeamMember(Team, Long memberId)` | 그 조의 조원이면 조 참여 기록을 돌려줍니다. 아니면 403. 교수도 막힙니다. |
| `TeamAccessChecker` | `checkTeamAccess(Team, Long memberId)` | 그 조의 조원도, 그 과제를 만든 교수도 아니면 403 |
| `TeamAccessChecker` | `checkConfirmer(Confirmation, Long memberId)` | 확인한 조원이 아니면 403 |
| `AssignmentPhaseChecker` | `checkRecording(Assignment)` | 기록 단계가 아니면 400 |

`existsBy...`의 `confirmerId`는 회원 번호가 아니라 확인하는 사람의 **조 참여 번호**입니다.

**Entity**

| Entity | 쓸 것 |
|---|---|
| `Confirmation` | 생성자 `new Confirmation(confirmer, deliverable)`, `new Confirmation(confirmer, contribution)`. 확인 시각은 생성자가 넣습니다. |
| `Confirmation` | `isCanceled()`, `cancel()`, `getId()`, `getConfirmer()`, `getDeliverable()`, `getContribution()`, `getConfirmedAt()`, `getCanceledAt()` |
| `Deliverable` | `getTeamMember()`(올린 조원의 조 참여 기록), `isDeleted()`, `getId()` |
| `Contribution` | `getTeam()`, `getAssignee()`, `isReported()`, `isCanceled()`, `getId()` |

산출물에는 조가 바로 붙어 있지 않습니다. `deliverable.getTeamMember().getTeam()`으로 따라갑니다.

알림은 없습니다. 데모의 `ConfirmationService`도 알림을 부르지 않습니다.

### POST /deliverables/{deliverableId}/confirmations — 산출물 완료확인

#### 약속 (`docs/api-draft.md`의 "POST /deliverables/{deliverableId}/confirmations")

- 올린 조원을 뺀 같은 조 조원이 기록 단계에서 확인합니다. 교수는 확인하지 않고 이력만 봅니다.
- 요청 body는 없습니다. 확인 시각은 서버가 기록합니다.
- 한 기록에 여러 조원이 확인할 수 있지만, 한 조원의 유효한 확인은 하나입니다. 요청이 겹쳐도 대상 행을 잠가 하나만 저장됩니다.

| 상태 | 언제 |
|---|---|
| 400 | 주소의 번호가 숫자가 아닐 때, 평가 단계일 때, 삭제된 산출물일 때 |
| 401 | token이 없을 때 |
| 403 | 그 조의 조원이 아닐 때(교수 포함), 자기가 올린 산출물일 때 |
| 404 | 없는 산출물일 때 |
| 409 | 이 조원의 유효한 확인이 이미 있을 때 |

#### 받는 것

`@PathVariable Long deliverableId`, `@AuthenticationPrincipal Long memberId`. 요청 body는 없습니다.

#### 처리 (`@Transactional public Confirmation confirmDeliverable(Long deliverableId, Long memberId)`)

1. `deliverableRepository.findWithLockById`로 산출물을 찾으면서 잠급니다. 없으면 404 "산출물이 없습니다. id=(번호)"입니다.
2. 조를 따라가 `checkTeamMember`로 확인하는 사람의 조 참여 기록(`confirmer`)을 받습니다.
3. 올린 조원의 조 참여 번호와 `confirmer`의 번호가 같으면 403 "자기가 올린 산출물은 확인할 수 없습니다"입니다. `Long` 번호는 `==`가 아니라 `equals`로 비교합니다.
4. `checkRecording`으로 단계를 확인합니다.
5. 삭제된 산출물이면 400 "삭제된 산출물은 확인할 수 없습니다"입니다.
6. `existsByDeliverableIdAndConfirmerIdAndCanceledAtIsNull`이 `true`이면 409 "이미 확인한 기록입니다"입니다.
7. `new Confirmation(confirmer, deliverable)`을 저장하고 돌려줍니다.

### POST /contributions/{contributionId}/confirmations — 기여 항목 완료확인

#### 약속 (`docs/api-draft.md`의 "POST /contributions/{contributionId}/confirmations")

- 담당 조원을 뺀 같은 조 조원이 기록 단계에서 **보고된** 항목을 확인합니다. 요청 body는 없습니다.
- 응답은 산출물 완료확인과 같은 모양입니다. `contributionId`에 값이 있고 `deliverableId`는 null입니다.

| 상태 | 언제 |
|---|---|
| 400 | 주소의 번호가 숫자가 아닐 때, 평가 단계일 때, 취소된 항목일 때, 보고 전 항목일 때 |
| 401 | token이 없을 때 |
| 403 | 그 조의 조원이 아닐 때(교수 포함), 자기가 맡은 항목일 때 |
| 404 | 없는 항목일 때 |
| 409 | 이 조원의 유효한 확인이 이미 있을 때 |

#### 받는 것

`@PathVariable Long contributionId`, `@AuthenticationPrincipal Long memberId`. 요청 body는 없습니다.

#### 처리 (`@Transactional public Confirmation confirmContribution(Long contributionId, Long memberId)`)

`confirmDeliverable`과 순서가 같습니다. 다른 곳만 적습니다.

1. `contributionRepository.findWithLockById`로 찾으면서 잠급니다. 없으면 404 "기여 항목이 없습니다. id=(번호)"입니다.
2. 조는 `contribution.getTeam()`입니다.
3. 담당 조원(`getAssignee()`)과 `confirmer`가 같으면 403 "자기가 맡은 항목은 확인할 수 없습니다"입니다.
4. 단계 확인 다음에, 취소된 항목이면 400 "취소된 항목은 확인할 수 없습니다", 보고 전이면 400 "보고 전 항목은 확인할 수 없습니다"입니다.
5. 유효한 확인이 이미 있으면 409, 없으면 `new Confirmation(confirmer, contribution)`을 저장하고 돌려줍니다.

### POST /confirmations/{confirmationId}/cancel — 완료확인 취소

#### 약속 (`docs/api-draft.md`의 "POST /confirmations/{confirmationId}/cancel")

- 확인한 조원 본인이 기록 단계에서 자기 확인을 취소합니다. 요청 body는 없습니다. 취소 시각은 서버가 기록합니다.
- 행을 지우지 않습니다. 이력에 남고 `canceledAt`이 채워집니다.
- 취소한 뒤 다시 확인할 수 있습니다. 다시 한 확인은 새 번호의 새 기록입니다.
- 삭제된 산출물의 확인도 취소할 수 있습니다. 그 뒤 다시 확인하지는 못합니다.

| 상태 | 언제 |
|---|---|
| 400 | 주소의 번호가 숫자가 아닐 때, 평가 단계일 때, 이미 취소했을 때 |
| 401 | token이 없을 때 |
| 403 | 확인한 조원이 아닐 때(올린 조원, 조장, 교수 포함) |
| 404 | 없는 확인일 때 |

#### 받는 것

`@PathVariable Long confirmationId`, `@AuthenticationPrincipal Long memberId`. 요청 body는 없습니다.

#### 처리 (`@Transactional public Confirmation cancel(Long confirmationId, Long memberId)`)

1. `confirmationRepository.findWithLockById`로 찾으면서 잠급니다. 없으면 404 "완료확인이 없습니다. id=(번호)"입니다.
2. `checkConfirmer`로 확인한 조원 본인인지 봅니다.
3. `checkRecording`으로 단계를 확인합니다. 과제는 `confirmation.getConfirmer().getTeam().getAssignment()`로 따라갑니다.
4. 이미 취소했으면 400 "이미 취소한 확인입니다"입니다.
5. `confirmation.cancel()`을 부르고 확인을 돌려줍니다.

산출물이 삭제됐는지는 보지 않습니다.

### GET /deliverables/{deliverableId}/confirmations, GET /contributions/{contributionId}/confirmations — 완료확인 이력

api-draft는 두 API를 한 절에 함께 적었습니다. 여기서도 함께 적습니다.

#### 약속 (`docs/api-draft.md`의 "GET /deliverables/{deliverableId}/confirmations"와 "GET /contributions/{contributionId}/confirmations")

- 그 조의 조원과 그 과제를 만든 교수가 봅니다. 최근 것부터 줍니다. 확인이 없으면 `[]`입니다.
- 취소한 확인도 빼지 않습니다. 삭제된 산출물의 이력도 줍니다. 평가 단계에도 줍니다.

| 상태 | 언제 |
|---|---|
| 400 | 주소의 번호가 숫자가 아닐 때 |
| 401 | token이 없을 때 |
| 403 | 그 조의 조원도, 그 과제를 만든 교수도 아닐 때 |
| 404 | 없는 산출물이나 항목일 때 |

#### 받는 것

주소의 번호(`@PathVariable Long deliverableId` 또는 `@PathVariable Long contributionId`)와 `@AuthenticationPrincipal Long memberId`

#### 처리

- `public List<Confirmation> findForDeliverable(Long deliverableId, Long memberId)`: 산출물을 `findById`로 찾고(없으면 404), 그 조로 `checkTeamAccess`를 부른 뒤 `findByDeliverableIdOrderByIdDesc`의 결과를 돌려줍니다.
- `public List<Confirmation> findForContribution(Long contributionId, Long memberId)`: 같은 순서로 기여 항목을 찾고 `findByContributionIdOrderByIdDesc`의 결과를 돌려줍니다.
- 읽기만 해서 잠그지 않습니다. `@Transactional`과 단계 검사도 없습니다.

### 내보내는 것 (API 5개 공통)

확인, 기여 항목 확인, 취소는 200과 확인 하나입니다. 이력 2개는 200과 그 배열입니다.

```json
{ "id": 3, "deliverableId": 1, "contributionId": null, "confirmerMemberId": 3, "confirmerName": "이서연", "confirmedAt": "2026-12-16T10:00:00", "canceledAt": null }
```

### 정답 확인 (Postman)

시작 데이터: 산출물 1번 "기획서.txt"는 김민준(student01)이, 2번 "API 명세.txt"는 이서연(student02)이 1조에 올렸습니다. 3번 "최종 보고서.txt"는 평가 단계 과제의 조에 이서연이 올렸습니다. 완료확인은 2건 있습니다. 1번은 김민준이 3번 산출물을, 2번은 박도윤이 2번 기여 항목을 확인한 기록입니다. 새 확인은 3번부터입니다.

6주차 정답 확인을 끝낸 DB를 씁니다. 1번 기여 항목은 박도윤이 보고한 상태여야 합니다. DB를 다시 만들었다면 student03으로 `POST /contributions/1/report`를 먼저 부르고, 12번 줄은 건너뜁니다.

**확인하기**

| 순서 | token | 주소 | 와야 하는 것 |
|---|---|---|---|
| 1 | student01 | `POST /deliverables/1/confirmations` | 403 "자기가 올린 산출물은 확인할 수 없습니다" |
| 2 | student06 | `POST /deliverables/1/confirmations` | 403. 다른 조입니다. |
| 3 | professor | `POST /deliverables/1/confirmations` | 403. 교수는 확인하지 않습니다. |
| 4 | student02 | `POST /deliverables/1/confirmations` | 200. `deliverableId` 1, `contributionId` null, `confirmerMemberId` 3, `confirmerName` "이서연". 응답의 `id`를 적어 둡니다. |
| 5 | student02 | `POST /deliverables/1/confirmations` | 409 "이미 확인한 기록입니다" |
| 6 | student03 | `POST /deliverables/3/confirmations` | 400 "평가 단계에서는 조 운영과 과정 기록을 바꿀 수 없습니다" |
| 7 | student02 | `POST /deliverables/999/confirmations` | 404 |
| 8 | student03 | `POST /contributions/1/confirmations` | 403 "자기가 맡은 항목은 확인할 수 없습니다" |
| 9 | student04 | `POST /contributions/1/confirmations` | 200. `contributionId` 1, `deliverableId` null, `confirmerName` "최서윤" |
| 10 | student01 | `POST /teams/1/contributions` `{ "title": "자료 조사", "teamMemberId": 5 }` (6주차 API) | 200. 보고 전 항목입니다. `id`를 적어 둡니다. |
| 11 | student02 | `POST /contributions/{10의 id}/confirmations` | 400 "보고 전 항목은 확인할 수 없습니다" |
| 12 | student03 | `POST /contributions/{6주차에 취소한 항목의 id}/confirmations` | 400 "취소된 항목은 확인할 수 없습니다" |
| 13 | student01 | `POST /contributions/2/confirmations` | 400 "평가 단계에서는 조 운영과 과정 기록을 바꿀 수 없습니다" |

**취소와 다시 확인** (`{id}`는 4번에서 적어 둔 번호입니다)

| 순서 | token | 주소 | 와야 하는 것 |
|---|---|---|---|
| 14 | student01 | `POST /confirmations/{id}/cancel` | 403. 올린 조원이자 조장이어도 막힙니다. |
| 15 | student02 | `POST /confirmations/{id}/cancel` | 200. `canceledAt`이 채워짐 |
| 16 | student02 | `POST /confirmations/{id}/cancel` | 400 "이미 취소한 확인입니다" |
| 17 | student02 | `POST /deliverables/1/confirmations` | 200. `id`가 4번과 다른 새 기록 |
| 18 | student01 | `POST /confirmations/1/cancel` | 400 "평가 단계에서는 조 운영과 과정 기록을 바꿀 수 없습니다" |
| 19 | student02 | `POST /confirmations/999/cancel` | 404 |

**이력**

| 순서 | token | 주소 | 와야 하는 것 |
|---|---|---|---|
| 20 | professor | `GET /deliverables/1/confirmations` | 200. 첫 줄이 17번의 확인(`canceledAt` null), 다음 줄이 15번에서 취소한 확인(`canceledAt` 있음) |
| 21 | student06 | `GET /deliverables/1/confirmations` | 403 |
| 22 | student02 | `GET /deliverables/3/confirmations` | 200. `confirmerName` "김민준"인 한 줄. 평가 단계에도 봅니다. |
| 23 | professor | `GET /contributions/2/confirmations` | 200. `confirmerName` "박도윤"인 한 줄 |
| 24 | student01 | `GET /contributions/{10의 id}/confirmations` | 200. `[]` |
| 25 | professor | `GET /contributions/999/confirmations` | 404 |

**삭제된 산출물** (팀 조장의 산출물 삭제 API가 `main`에 있을 때 확인합니다)

| 순서 | token | 주소 | 와야 하는 것 |
|---|---|---|---|
| 26 | student02 | `DELETE /deliverables/2` | 200. 이서연이 올린 산출물에 `deletedAt`이 채워집니다. |
| 27 | student01 | `POST /deliverables/2/confirmations` | 400 "삭제된 산출물은 확인할 수 없습니다" |

## 8주차 — 내 API 전체 점검

branch 예: `jongmin/w8-check`. 새 API는 없습니다. 내 API 13개를 다시 부르고, 데모의 테스트 하나를 옮깁니다.

### 할 일

1. 최신 `main`에서 내 branch를 새로 만듭니다. 7주차에 팀 조장이 내 `AssignmentService`와 `ContributionService`에 알림 호출을 더했습니다. 바뀐 줄을 먼저 읽습니다.
2. 아래 "점검 표"의 API를 모두 부릅니다. 응답을 `docs/api-draft.md`의 그 절과 칸 하나씩 비교합니다. 3주차부터 7주차까지의 "정답 확인" 표를 다시 써도 됩니다.
3. API마다 권한이 없는 token으로 불러 403이 나오는지 봅니다.
4. 알림이 생기는지 봅니다(아래 "알림 점검").
5. 데모의 테스트 하나를 옮기고 통과시킵니다(아래 "테스트 하나 옮기기").

### 점검 표

평가 시작은 되돌릴 수 없습니다. 점검용 과제를 `POST /assignments`로 새로 만들어서 씁니다.

| API | 성공하는 token | 403이 나와야 하는 token |
|---|---|---|
| `GET /assignments` | professor, student01 | 없음. 누구나 자기 목록을 봅니다. |
| `GET /assignments/2` | professor, student01 | student06 |
| `POST /assignments` | professor | student01 |
| `POST /assignments/{점검용 과제}/start-evaluation` | professor | 그 과제의 조장 |
| `POST /teams/1/contributions` | student01 | student02, professor |
| `GET /teams/1/contributions` | student02, professor | student06 |
| `POST /contributions/{보고 전 항목}/report` | 담당 조원 | student01(조장), professor |
| `POST /contributions/{보고 전 항목}/cancel` | student01 | 담당 조원, professor |
| `POST /deliverables/1/confirmations` | 1조에서 아직 확인하지 않은 조원(예: student05) | student01(올린 조원), student06, professor |
| `POST /contributions/{보고된 항목}/confirmations` | 담당이 아닌 1조 조원 | 담당 조원, professor |
| `POST /confirmations/{확인 번호}/cancel` | 확인한 조원 | 같은 조의 다른 조원, professor |
| `GET /deliverables/1/confirmations` | student02, professor | student06 |
| `GET /contributions/1/confirmations` | student02, professor | student06 |

### 알림 점검

팀 조장이 7주차에 연결한 알림이 내 API에서 생기는지 봅니다. 받는 회원의 token으로 `GET /notifications`를 부릅니다. 첫 줄이 가장 새 알림입니다.

| 내가 부르는 API | 알림을 받는 token | 첫 줄의 `type` |
|---|---|---|
| student01이 `POST /teams/1/contributions`에 `"teamMemberId": 4` | student04 | `CONTRIBUTION_ASSIGNED` |
| student01이 `POST /teams/1/contributions`에 `"teamMemberId": 1`(자기 자신) | student01 | 새 알림이 없습니다. 조장이 자신을 담당으로 정하면 만들지 않습니다. |
| student04가 첫 줄의 항목에 `POST /contributions/{id}/report` | student02 | `CONTRIBUTION_REPORTED` |
| professor가 `POST /assignments/{점검용 과제}/start-evaluation` | 그 과제의 조장 | `EVALUATION_STARTED` |

알림이 생기지 않으면 내 코드를 고치기 전에 단체방에 말합니다. 알림 연결은 팀 조장의 작업입니다.

### 테스트 하나 옮기기

옮길 테스트: 데모의 `backend/src/test/java/com/footprint/backend/ContributionRuleTests.java` 안의 **`onlyLeaderCreates`**

- 조원(student02), 다른 조 학생(student06), 교수가 기여 항목을 등록하면 셋 다 403인지 확인하는 테스트입니다. 6주차의 등록 API와 이번 주의 403 점검을 코드로 옮긴 것입니다.
- 파일 이름이 `Contribution`으로 시작해서 내가 만들 수 있는 파일입니다. 테스트 폴더에서도 담당 규칙이 같습니다. `PhaseRuleTests`나 `AccessRuleTests`는 이름이 맞지 않아서 내가 만들 수 없습니다.
- 데모 파일은 `git -C ../footprint-demo show origin/dev:backend/src/test/java/com/footprint/backend/ContributionRuleTests.java`로 읽습니다.

**만들 파일**

| 파일 | 폴더 | 옮길 것 |
|---|---|---|
| `ContributionRuleTests.java` | `backend/src/test/java/com/footprint/backend/` | 클래스 위 어노테이션 4개(`@SpringBootTest`, `@AutoConfigureMockMvc`, `@ActiveProfiles("test")`, `@Transactional`), 필드와 생성자, `@BeforeEach findSeedTeam()`, `@Test onlyLeaderCreates()`, 맨 아래의 `private createBody(...)`. 다른 `@Test` 메서드는 옮기지 않습니다. |

**이미 있는 재료**

| 재료 | 하는 일 |
|---|---|
| `TestApi`(같은 폴더에 이미 있음) | `login(email)`은 token을 돌려줍니다. `post(path, token, body)`는 MockMvc로 요청을 보냅니다. `TestApi.expectError(result, 403, "FORBIDDEN")`는 상태와 `code`를 확인합니다. |
| `TeamRepository.findByInviteCode("demo-team-1")` | 시작 데이터의 1조를 찾습니다. 조 번호를 코드에 직접 적지 않으려고 씁니다. |
| `TeamMemberRepository.findByTeamIdOrderByIdAsc(teamId)` | 1조의 조원 목록. 순서는 student01, student02, ...입니다. |

**읽는 법**

- `@SpringBootTest`와 `@AutoConfigureMockMvc`: 서버 전체를 띄우고, 실제 포트 대신 MockMvc로 요청을 보냅니다. Postman으로 한 일을 코드가 대신합니다.
- `@ActiveProfiles("test")`: 테스트용 스키마(`footprint_test`)를 씁니다. 내 개발 데이터는 바뀌지 않습니다.
- `@Transactional`: 테스트가 끝나면 DB 변경을 되돌립니다.
- 테스트 클래스는 JUnit이 만들어서, 생성자에 `@Autowired`를 붙여야 부품을 받습니다. B3 검사는 `src/main`만 봅니다. 이미 있는 테스트(`HealthRuleTests` 등)도 같은 모양입니다.

**정답 확인**

1. `infra`에서 `docker compose up -d`로 DB와 MinIO를 켭니다. 꺼져 있으면 테스트가 실패합니다.
2. `backend`에서 `.\gradlew.bat test --tests ContributionRuleTests`(macOS는 `./gradlew test --tests ContributionRuleTests`)를 실행합니다. `BUILD SUCCESSFUL`이 나와야 합니다.
3. 일부러 깨 봅니다. `ContributionService.create`의 `checkLeader` 줄을 잠시 지우고 다시 실행하면 실패해야 합니다. 실패 메시지를 읽은 뒤 줄을 되돌리고, 다시 통과하는지 봅니다.

시간이 남으면 같은 파일의 `leaderCreatesContribution`(앞뒤 공백을 지우고 저장하는지, 보낸 시각을 무시하는지)을 하나 더 옮깁니다.
