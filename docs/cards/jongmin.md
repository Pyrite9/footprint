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
