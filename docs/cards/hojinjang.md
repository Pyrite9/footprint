# 장호진 (`hojinjang`) 입출력 카드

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

## 1주차 — 조와 조원 조회

branch 예: `hojinjang/w1-team`. API 2개: `GET /teams/{teamId}`, `GET /teams/{teamId}/members`

**PR 하나에 API 2개를 담습니다.** 규약 C4는 "PR 하나에 API 하나"입니다. 그런데 이 두 API는 같은 파일(`TeamService`, `TeamController`)을 고칩니다. branch를 둘로 나누면 같은 파일을 두 branch가 고쳐서 conflict가 납니다. 그래서 장호진의 1주차와 2주차는 주마다 PR 하나에 담습니다. 팀 조장이 정한 예외입니다.

### 약속 (`docs/api-draft.md`의 "GET /teams/{teamId}", "GET /teams/{teamId}/members")

- 그 조의 조원과 그 과제를 만든 교수만 부를 수 있습니다.
- 조원 목록은 합류한 순서입니다. 조장이 맨 앞입니다.

| 상태 | 언제 | 누가 처리하나 |
|---|---|---|
| 400 | `teamId`가 숫자가 아닐 때 | `exception`이 이미 처리합니다. |
| 401 | token이 없을 때 | `security`가 이미 처리합니다. |
| 403 | 그 조의 조원도 아니고 그 과제를 만든 교수도 아닐 때 | `TeamAccessChecker`가 던집니다. |
| 404 | 없는 조일 때 | 내가 `NotFoundException`을 던집니다. |

### 받는 것

| 무엇 | 어떻게 받나 | 예 |
|---|---|---|
| 조 번호 | `@PathVariable Long teamId` | `/teams/1`이면 `1` |
| 로그인한 회원 번호 | `@AuthenticationPrincipal Long memberId`. token을 풀어서 Spring이 넣어 줍니다. | student01 token이면 `2` |

### 만들 파일 4개

| 파일 | 폴더 | 만들 것 |
|---|---|---|
| `TeamResponse.java` | `dto` | `record TeamResponse(Long id, String name, Long assignmentId, String assignmentTitle, AssignmentPhase phase, LocalDate startDate, LocalDate endDate)`와 `static TeamResponse from(Team team)` |
| `TeamMemberResponse.java` | `dto` | `record TeamMemberResponse(Long id, Long memberId, String name, String roleName, boolean leader)`와 `static TeamMemberResponse from(TeamMember teamMember)` |
| `TeamService.java` | `service` | `public Team findById(Long teamId, Long memberId)`, `public List<TeamMember> findMembers(Long teamId, Long memberId)` |
| `TeamController.java` | `controller` | `@RestController`, `@RequestMapping("/teams")`, GET 메서드 2개 |

`TeamResponse`에는 조의 값과 과제의 값이 함께 있습니다. 과제의 값은 `team.getAssignment()`에서 꺼내서 펼쳐 담습니다.

`TeamMemberResponse`의 `id`는 조 참여 번호이고 `memberId`는 회원 번호입니다. 둘을 섞지 않습니다. 화면은 역할 지정 주소에 `id`를 쓰고, 나를 찾을 때 `memberId`를 씁니다.

### 이미 있는 재료

**생성자로 받을 부품** (이번 주에 필요한 것만 받습니다. 다음 주에 더합니다.)

| 부품 | 쓸 메서드 | 하는 일 |
|---|---|---|
| `TeamRepository` | `findById(Long id)` | `Optional<Team>`. 없으면 `.orElseThrow(() -> new NotFoundException("..."))`. 이 메서드는 `TeamRepository.java`에 적혀 있지 않습니다. 상속한 `JpaRepository`에 들어 있습니다. |
| `TeamMemberRepository` | `findByTeamIdOrderByIdAsc(Long teamId)` | 그 조의 조 참여 기록 목록(합류한 순서) |
| `TeamAccessChecker` | `checkTeamAccess(Team team, Long memberId)` | 그 조의 조원도, 그 과제를 만든 교수도 아니면 403을 던집니다. |

**Entity에서 꺼낼 값** (`entity` 폴더. `@Getter`가 붙어 있어서 `getXxx()`로 꺼냅니다.)

| Entity | 꺼낼 값 |
|---|---|
| `Team` | `getId()`, `getName()`, `getAssignment()` |
| `Assignment` | `getId()`, `getTitle()`, `getPhase()`, `getStartDate()`, `getEndDate()` |
| `TeamMember` | `getId()`, `getMember()`, `getRoleName()`, `isLeader()`. `boolean`의 getter는 `get`이 아니라 `is`로 시작합니다. |
| `Member` | `getId()`, `getName()` |

### 처리

1. `findById`: 조를 찾고(없으면 404), `checkTeamAccess`로 권한을 확인한 뒤 조를 돌려줍니다.
2. `findMembers`: 먼저 `findById`를 불러 권한을 같은 방법으로 확인합니다. 그다음 조원 목록을 돌려줍니다.
3. Controller: 조는 `TeamResponse.from`으로, 조원 목록은 하나씩 `TeamMemberResponse.from`으로 바꿉니다(`stream().map(...).toList()`).

권한 확인은 Service에서 합니다. Controller에서 하지 않습니다.

### 내보내는 것

`GET /teams/1`

```json
{ "id": 1, "name": "1조", "assignmentId": 1, "assignmentTitle": "발자국 데모 과제", "phase": "RECORDING", "startDate": "2026-11-02", "endDate": "2026-12-11" }
```

`GET /teams/1/members` (5명 중 앞의 2명)

```json
[
  { "id": 1, "memberId": 2, "name": "김민준", "roleName": "기획", "leader": true },
  { "id": 2, "memberId": 3, "name": "이서연", "roleName": "백엔드", "leader": false }
]
```

### 정답 확인 (Postman)

먼저 `POST /auth/login`으로 token을 받고, `Authorization` header에 `Bearer {token}`을 넣습니다.

- 만들기 전에 부르면 404 "없는 주소입니다"가 옵니다. 고장이 아닙니다. 아직 그 주소를 받는 Controller가 없다는 뜻입니다.
- 코드를 고친 뒤에는 서버를 끄고(`Ctrl+C`) `bootRun`으로 다시 켭니다. 다시 켜지 않으면 고치기 전의 코드가 돕니다.

| token | 주소 | 와야 하는 것 |
|---|---|---|
| student02 (1조 조원) | `/teams/1`, `/teams/1/members` | 200. 조원 5명, 김민준이 맨 앞 |
| professor | `/teams/1` | 200 |
| student06 (2조) | `/teams/1`, `/teams/1/members` | 403 |
| student02 | `/teams/999` | 404 |
| student02 | `/teams/abc` | 400 |

## 2주차 — 초대 코드와 합류 미리보기

branch 예: `hojinjang/w2-invite`. API 3개를 PR 하나에 담습니다(1주차 처음의 예외와 같은 이유).

| API | 누가 | 하는 일 |
|---|---|---|
| `GET /teams/{teamId}/invite-code` | 그 조의 조장 | 지금 유효한 초대 코드를 봅니다. 발급한 적이 없으면 `null` |
| `POST /teams/{teamId}/invite-code` | 그 조의 조장 | 초대 코드를 새로 발급합니다. 이전 코드는 무효가 됩니다. 요청 body는 없습니다. |
| `GET /teams/join/{inviteCode}` | 학생 | 합류하기 전에 과제 제목, 조 이름, 조장 이름을 봅니다. 합류는 하지 않습니다. |

### 약속 (`docs/api-draft.md`)

**초대 코드 보기와 발급**

| 상태 | 언제 | 누가 처리하나 |
|---|---|---|
| 400 | `teamId`가 숫자가 아닐 때 | `exception`이 이미 처리합니다. |
| 400 | 발급만: 평가 단계일 때 | `AssignmentPhaseChecker.checkRecording`이 던집니다. |
| 401 | token이 없을 때 | `security`가 이미 처리합니다. |
| 403 | 그 조의 조장이 아닐 때(교수 포함) | `TeamAccessChecker.checkLeader`가 던집니다. |
| 404 | 없는 조일 때 | 내가 `NotFoundException`을 던집니다. |

**합류 미리보기**: 아래 순서로 검사합니다. 같은 순서는 나중 주에 만들 합류(`POST /teams/join`)와 같습니다. 미리보기가 200이면 합류도 성공합니다.

| 순서 | 검사 | 실패하면 |
|---|---|---|
| 1 | 초대 코드로 조를 찾습니다. | 404 "초대 코드가 올바르지 않습니다" |
| 2 | 학생인지 봅니다. | 403 "학생만 조에 합류할 수 있습니다" |
| 3 | 같은 과제의 조 참여 기록이 있는지 봅니다. 같은 조이면 통과(검사 4를 건너뜀), 다른 조이면 실패 | 409 "이미 이 과제의 다른 조에 있습니다" |
| 4 | 기록 단계인지 봅니다. | 400 "평가 단계에서는 조 운영과 과정 기록을 바꿀 수 없습니다" |

검사 2~4는 나중에 합류에서도 쓰므로 `private` 메서드 하나로 묶습니다. 예: `private boolean checkJoinable(Team team, Long memberId)`. 이미 그 조원이면 `true`, 새로 합류할 수 있으면 `false`를 돌려주고, 안 되면 예외를 던집니다.

### 받는 것

| 무엇 | 어떻게 받나 | 예 |
|---|---|---|
| 조 번호 | `@PathVariable Long teamId` | `1` |
| 초대 코드 | `@PathVariable String inviteCode`. 글자입니다. | `"demo-team-1"` |
| 로그인한 회원 번호 | `@AuthenticationPrincipal Long memberId` | |

### 만들 파일

| 파일 | 폴더 | 만들 것 |
|---|---|---|
| `InviteCodeResponse.java` | `dto` | `record InviteCodeResponse(String inviteCode)`와 `static InviteCodeResponse from(Team team)` |
| `TeamJoinPreviewResponse.java` | `dto` | `record TeamJoinPreviewResponse(String assignmentTitle, String teamName, String leaderName)`와 `static TeamJoinPreviewResponse from(TeamMember leader)` |
| `TeamService.java` | `service` | `public Team findInviteCode(Long teamId, Long memberId)`, `public Team issueInviteCode(Long teamId, Long memberId)`, `public TeamMember findJoinPreview(String inviteCode, Long memberId)` |
| `TeamController.java` | `controller` | `@GetMapping("/{teamId}/invite-code")`, `@PostMapping("/{teamId}/invite-code")`, `@GetMapping("/join/{inviteCode}")` |

미리보기는 왜 조장 기록(`TeamMember`)을 돌려주나요? 조장 기록 하나에서 과제 제목(`getTeam().getAssignment().getTitle()`), 조 이름(`getTeam().getName()`), 조장 이름(`getMember().getName()`)을 모두 꺼낼 수 있기 때문입니다.

미리보기 응답에는 조 번호, 조원 수, 조원 목록을 넣지 않습니다. 초대 코드를 아는 사람에게 필요한 최소만 줍니다.

### 이미 있는 재료

**생성자로 받는 부품**: 1주차의 세 부품에 `MemberService`, `AssignmentPhaseChecker`를 더합니다.

| 부품 | 쓸 메서드 | 하는 일 |
|---|---|---|
| `TeamAccessChecker` | `checkLeader(Team team, Long memberId)` | 그 조의 조장이 아니면 403을 던집니다. |
| `AssignmentPhaseChecker` | `checkRecording(Assignment assignment)` | 기록 단계가 아니면 400을 던집니다. |
| `TeamRepository` | `findByInviteCode(String inviteCode)` | `Optional<Team>`. 무효가 된 코드는 찾지 못합니다. |
| `TeamMemberRepository` | `findByTeamAssignmentIdAndMemberId(Long assignmentId, Long memberId)` | 그 과제에서 그 회원의 조 참여 기록(`Optional`) |
| `TeamMemberRepository` | `findByTeamIdAndLeaderTrue(Long teamId)` | 그 조의 조장 기록(`Optional`) |
| `MemberService` | `findById(Long id)` | `Member`. 없으면 404를 던집니다. |

**그 밖에 쓰는 것**

| 무엇 | 하는 일 |
|---|---|
| `Team.getInviteCode()` | 조의 지금 초대 코드. 발급한 적이 없으면 `null`. `InviteCodeResponse.from`에서 씁니다. |
| `Team.getAssignment()` | 조가 속한 과제. 단계 검사와 "같은 과제" 검사에 씁니다. |
| `TeamMember.getTeam()` | 조 참여 기록의 조. "같은 조인지"는 `getTeam().getId()`를 비교합니다. |
| `Member.getMemberType()` | `MemberType.STUDENT`인지 봅니다. |
| `Team.changeInviteCode(String inviteCode)` | 조의 초대 코드를 바꿉니다. |
| `UUID.randomUUID().toString()` | 짐작할 수 없는 무작위 글자. `java.util.UUID`에 있습니다. |

예외는 `exception` 폴더의 `NotFoundException`, `ForbiddenException`, `DuplicateException`을 씁니다(B4).

### 처리

1. `findInviteCode`: 조를 찾고(404) → `checkLeader`(403) → 조를 돌려줍니다.
2. `issueInviteCode`: 조를 찾고(404) → `checkLeader`(403) → `checkRecording`(400) → `changeInviteCode`로 새 UUID를 넣고 조를 돌려줍니다. 값을 바꾸는 메서드라서 `@Transactional`을 붙입니다. 붙이면 `save`를 따로 부르지 않아도 메서드가 끝날 때 저장됩니다.
3. `findJoinPreview`: 초대 코드로 조를 찾고(404) → `checkJoinable` → 그 조의 조장 기록을 돌려줍니다.

### 내보내는 것

```json
{ "inviteCode": "3f2b7c1e-8d4a-4c55-9b0e-2a6f1d9e7c10" }
```

```json
{ "assignmentTitle": "발자국 데모 과제", "teamName": "1조", "leaderName": "김민준" }
```

### 정답 확인 (Postman)

| token | 요청 | 와야 하는 것 |
|---|---|---|
| student01 (1조 조장) | `GET /teams/1/invite-code` | 200, `"demo-team-1"` |
| student02 (1조 조원) | `GET /teams/1/invite-code` | 403 |
| professor | `GET /teams/1/invite-code` | 403 |
| student01 | `POST /teams/1/invite-code` | 200, 새 UUID |
| student02 | `GET /teams/join/{새 UUID}` | 200, 발자국 데모 과제, 1조, 김민준 |
| student02 | `GET /teams/join/demo-team-1` | 404. 다시 발급해서 무효가 됨 |
| student06 (2조) | `GET /teams/join/{새 UUID}` | 409 |
| professor | `GET /teams/join/{새 UUID}` | 403 |
| student01 (평가 단계 1조의 조장) | `POST /teams/3/invite-code` | 400 |
| student04 (최서윤) | `GET /teams/join/demo-evaluation-1` | 400. 평가 단계 과제라서 새로 합류할 수 없음 |

발급하면 DB의 시작 데이터가 바뀝니다. 처음 상태로 되돌리는 방법은 `backend/README.md`의 "개발 데이터베이스를 처음부터 다시 만들기"에 있습니다.

## 3주차 — 합류와 역할 지정

branch 예: `hojinjang/w3-join-role`. API 2개를 PR 하나에 담습니다(1주차 처음의 예외와 같은 이유).

| API | 누가 | 하는 일 |
|---|---|---|
| `POST /teams/join` | 학생 | 초대 코드로 그 조에 조원으로 합류합니다. 역할은 비어 있습니다. |
| `POST /teams/{teamId}/members/{teamMemberId}/role` | 그 조의 조장 | 역할이 없는 조원 한 명(조장 자신 포함)에게 역할을 지정합니다. |

이번 주에 처음으로 요청 body를 받습니다. body는 `@RequestBody`로 받고, 그 모양은 요청 DTO(`record`)로 정합니다.

### 약속 (`docs/api-draft.md`의 "POST /teams/join", "POST /teams/{teamId}/members/{teamMemberId}/role")

### POST /teams/join — 초대 코드로 합류

| 상태 | 언제 | 누가 처리하나 |
|---|---|---|
| 400 | `inviteCode`가 비었을 때 | `@Valid`와 `@NotBlank`가 막고, `exception`이 응답을 만듭니다. |
| 400 | 평가 단계인 과제의 조에 새로 합류할 때 | 2주차의 `checkJoinable` 안에서 `checkRecording`이 던집니다. |
| 401 | token이 없을 때 | `security`가 이미 처리합니다. |
| 403 | 학생이 아닐 때 | `checkJoinable`이 던집니다. |
| 404 | 없는 초대 코드일 때(다시 발급되어 무효가 된 코드 포함) | 내가 `NotFoundException`을 던집니다. |
| 409 | 같은 과제의 다른 조에 이미 있을 때 | `checkJoinable`이 던집니다. |
| 409 | 같은 학생의 합류 요청 두 개가 거의 동시에 와서 DB의 unique 제약에 걸렸을 때. 메시지 "이미 이 과제의 조에 있습니다" | 내가 `DuplicateException`으로 바꿉니다. |

- 이미 그 조의 조원이면 오류가 아니라 200입니다. 아무것도 바꾸지 않고 그 조를 돌려줍니다. 아무것도 바꾸지 않으므로 평가 단계에서도 200입니다.
- 검사 순서는 2주차 합류 미리보기와 같습니다. 2주차에 만든 `checkJoinable`을 그대로 다시 씁니다.

### POST /teams/{teamId}/members/{teamMemberId}/role — 역할 지정

| 상태 | 언제 | 누가 처리하나 |
|---|---|---|
| 400 | `roleName`이 비었거나 255자를 넘을 때 | `@Valid`와 `@NotBlank`, `@Size`가 막습니다. |
| 400 | 주소의 번호가 숫자가 아닐 때 | `exception`이 이미 처리합니다. |
| 400 | 평가 단계일 때 | `AssignmentPhaseChecker.checkRecording`이 던집니다. |
| 401 | token이 없을 때 | `security`가 이미 처리합니다. |
| 403 | 그 조의 조장이 아닐 때(교수 포함) | `TeamAccessChecker.checkLeader`가 던집니다. |
| 404 | 없는 조이거나, 그 조의 조원이 아닌 `teamMemberId`일 때 | 내가 `NotFoundException`을 던집니다. |
| 409 | 이미 역할이 있는 조원일 때. 메시지 "이미 역할이 지정된 조원입니다" | 내가 `DuplicateException`을 던집니다. |

- 역할명의 앞뒤 공백은 지우고 저장합니다. `" 백엔드"`와 `"백엔드"`가 다른 역할로 나뉘지 않게 하려는 규칙입니다.
- 같은 역할을 여러 조원이 맡을 수 있습니다.
- 이미 역할이 있는 조원의 역할을 바꾸는 일은 4주차의 `PUT`입니다. 이번 주의 `POST`는 첫 지정만 합니다. 이미 있는 것을 다시 만들려고 하면 409로 답합니다.

### 받는 것

| 무엇 | 어떻게 받나 | 예 |
|---|---|---|
| 조 번호 | `@PathVariable Long teamId` | `1` |
| 조 참여 번호 | `@PathVariable Long teamMemberId`. 조원 목록 응답의 `id`입니다. 회원 번호가 아닙니다. | `2`(1조의 이서연) |
| 합류 요청 body | `@Valid @RequestBody TeamJoinRequest request`. 값은 `request.inviteCode()`로 꺼냅니다. | `{ "inviteCode": "demo-team-1" }` |
| 역할 지정 요청 body | `@Valid @RequestBody RoleAssignRequest request`. 값은 `request.roleName()`으로 꺼냅니다. | `{ "roleName": "백엔드" }` |
| 로그인한 회원 번호 | `@AuthenticationPrincipal Long memberId` | |

`@Valid`를 빼면 `@NotBlank`가 붙어 있어도 검사하지 않습니다. `@RequestBody` 앞에 항상 함께 붙입니다.

### 만들 파일

| 파일 | 폴더 | 만들 것 |
|---|---|---|
| `TeamJoinRequest.java` | `dto` | `record TeamJoinRequest(@NotBlank String inviteCode)` |
| `RoleAssignRequest.java` | `dto` | `record RoleAssignRequest(@NotBlank @Size(max = 255) String roleName)` |
| `TeamService.java` | `service` | `public Team join(String inviteCode, Long memberId)`, `public TeamMember assignRole(Long teamId, Long teamMemberId, String roleName, Long memberId)`. 도우미로 `private TeamMember findTeamMember(Long teamId, Long teamMemberId)`, `private Team findTeamWithLock(Long teamId)` |
| `TeamController.java` | `controller` | `@PostMapping("/join")`, `@PostMapping("/{teamId}/members/{teamMemberId}/role")` |

응답 DTO는 새로 만들지 않습니다. 합류는 1주차의 `TeamResponse`로, 역할 지정은 1주차의 `TeamMemberResponse`로 돌려줍니다. api-draft의 응답 모양이 그 둘과 같기 때문입니다.

`findTeamMember`는 4주차와 5주차에도 씁니다. 그래서 이번 주에 `private` 메서드로 따로 만듭니다.

### 이미 있는 재료

**생성자로 받는 부품**: 2주차의 부품을 그대로 씁니다. 새로 더할 부품은 없습니다.

| 부품 | 쓸 메서드 | 하는 일 |
|---|---|---|
| `TeamRepository` | `findWithLockById(Long id)` | `Optional<Team>`. 조를 찾으면서 그 행을 잠급니다. 잠금은 트랜잭션이 끝나면 풀립니다. |
| `TeamMemberRepository` | `findById(Long id)` | `Optional<TeamMember>`. `JpaRepository`에 들어 있습니다. |
| `TeamMemberRepository` | `saveAndFlush(TeamMember teamMember)` | 저장하고 INSERT를 바로 DB에 보냅니다. `JpaRepository`에 들어 있습니다. |
| `TeamAccessChecker` | `checkLeader(Team team, Long memberId)` | 그 조의 조장이 아니면 403을 던집니다. |
| `AssignmentPhaseChecker` | `checkRecording(Assignment assignment)` | 기록 단계가 아니면 400을 던집니다. |
| `MemberService` | `findById(Long id)` | `Member`. 새 조 참여 기록에 넣을 회원입니다. |

**그 밖에 쓰는 것**

| 무엇 | 하는 일 |
|---|---|
| `new TeamMember(team, member, false)` | 새 조 참여 기록. 세 번째 값은 조장 여부입니다. 합류한 학생은 조장이 아닙니다. |
| `TeamMember.getRoleName()` | 지금 역할명. 역할이 없으면 `null`입니다. |
| `TeamMember.assignRole(String roleName)` | 역할을 넣고 지정 시각(`roleAssignedAt`)도 지금 시각으로 기록합니다. |
| `TeamMember.getTeam().getId()` | 조원이 속한 조의 번호. 주소의 `teamId`와 같은지 비교합니다. |
| `DataIntegrityViolationException` | DB 제약에 걸렸을 때 Spring이 던지는 예외. `org.springframework.dao`에 이미 있습니다. 새 라이브러리가 아닙니다. |
| `@NotBlank`, `@Size` | `jakarta.validation.constraints`에 이미 있습니다. |

### 처리

1. `join`: 초대 코드로 조를 찾고(404) → `checkJoinable`을 부릅니다. `true`(이미 그 조의 조원)이면 아무것도 바꾸지 않고 그 조를 돌려줍니다. → `memberService.findById`로 회원을 찾습니다. → 새 조 참여 기록을 `saveAndFlush`로 저장합니다. → 그 조를 돌려줍니다. 값을 바꾸므로 `@Transactional`을 붙입니다.
2. `saveAndFlush`를 쓰는 이유: 두 요청이 거의 동시에 검사를 통과하면, 두 번째 저장은 DB의 unique 제약(`assignment_id`, `member_id`)에 걸립니다. 그냥 `save`를 쓰면 이 오류가 메서드가 끝난 뒤에 나서 잡을 수 없고 500이 됩니다. `saveAndFlush`는 INSERT를 그 줄에서 바로 보내므로, 그 줄을 `try`로 감싸 `DataIntegrityViolationException`을 잡고 `DuplicateException`(409)으로 바꿀 수 있습니다.
3. `assignRole`: `findTeamWithLock`으로 조를 찾고(404) → `checkLeader`(403) → `checkRecording`(400) → `findTeamMember`로 대상 조원을 찾습니다(404). → 역할이 이미 있으면 `DuplicateException`(409). → `roleName.trim()`으로 앞뒤 공백을 지우고 `assignRole`로 넣습니다. → 그 조원을 돌려줍니다. `@Transactional`을 붙입니다.
4. `findTeamMember`: `findById`로 찾은 조원의 조 번호가 주소의 `teamId`와 다르면 없는 것으로 봅니다(404). 다른 조의 조원 번호를 넣어서 그 조원의 역할을 바꾸지 못하게 하는 검사입니다.
5. 조를 잠그는 이유: 역할 지정, 4주차의 역할 변경, 5주차의 조장 교체는 같은 조원 행을 고칩니다. 요청이 겹치면 한쪽이 옛 값을 덮어쓸 수 있습니다. 조 행을 잠그면 같은 조의 요청이 한 번에 하나씩 처리됩니다.
6. Controller: 합류는 `TeamResponse.from`, 역할 지정은 `TeamMemberResponse.from`으로 바꿉니다.

### 내보내는 것

`POST /teams/join`

```json
{ "id": 4, "name": "1조", "assignmentId": 3, "assignmentTitle": "합류 시험 과제", "phase": "RECORDING", "startDate": "2026-12-14", "endDate": "2027-01-31" }
```

`POST /teams/{teamId}/members/{teamMemberId}/role`

```json
{ "id": 15, "memberId": 3, "name": "이서연", "roleName": "백엔드", "leader": false }
```

위 번호는 예입니다. 새 과제와 새 조의 번호는 DB 상태에 따라 다릅니다. 응답과 조원 목록에서 읽어서 씁니다.

### 정답 확인 (Postman)

시작 데이터의 학생 10명은 모두 1번 과제의 조에 이미 있습니다. 그래서 "새로 합류하는 200"을 보려면 새 과제가 필요합니다. 새 과제는 이종민의 3주차 `POST /assignments`로 만듭니다. 그 PR이 아직 main에 없으면 표의 1~3번 줄과 새 조를 쓰는 줄은 그 PR이 들어온 뒤에 확인합니다. 나머지 줄은 시작 데이터만으로 확인할 수 있습니다.

| 순서 | token | 요청 | 와야 하는 것 |
|---|---|---|---|
| 1 | professor | `POST /assignments`, body `{ "title": "합류 시험 과제", "startDate": "2026-12-14", "endDate": "2027-01-31", "leaderEmails": ["student01@example.com"] }` | 200. 새 과제. `GET /assignments/{새 과제 번호}`의 `teams[0].id`가 새 조의 번호 |
| 2 | student01 | `POST /teams/{새 조}/invite-code` | 200, 새 UUID |
| 3 | student02 | `POST /teams/join`, body `{ "inviteCode": "{새 UUID}" }` | 200, 새 조. `GET /teams/{새 조}/members`에 김민준과 이서연. 이서연의 `roleName`은 `null` |
| 4 | student02 | 3번과 같은 요청을 한 번 더 | 200, 같은 조. 조원 목록은 그대로 |
| 5 | student02 | `POST /teams/join`, body `{ "inviteCode": "demo-team-1" }` | 200, 1조. 이미 1조의 조원이라서 바뀌는 것이 없음 |
| 6 | student06 (2조) | body `{ "inviteCode": "demo-team-1" }` | 409 |
| 7 | professor | body `{ "inviteCode": "demo-team-1" }` | 403 |
| 8 | student02 | body `{ "inviteCode": "no-such-code" }` | 404 |
| 9 | student02 | body `{ "inviteCode": "" }` | 400 "입력값이 올바르지 않습니다. inviteCode: 비어 있습니다" |
| 10 | student04 (최서윤) | body `{ "inviteCode": "demo-evaluation-1" }` | 400. 평가 단계 과제라서 새로 합류할 수 없음 |
| 11 | student01 | `POST /teams/{새 조}/members/{이서연의 id}/role`, body `{ "roleName": " 백엔드 " }` | 200, `"roleName": "백엔드"`(앞뒤 공백이 지워짐) |
| 12 | student01 | 11번과 같은 요청을 한 번 더 | 409 |
| 13 | student02, professor | `POST /teams/{새 조}/members/{김민준의 id}/role`, body `{ "roleName": "기획" }` | 403 |
| 14 | student01 | `POST /teams/{새 조}/members/{김민준의 id}/role`, body `{ "roleName": "" }` | 400 "입력값이 올바르지 않습니다. roleName: 비어 있습니다" |
| 15 | student01 | `POST /teams/1/members/6/role`, body `{ "roleName": "기획" }` | 404. 6번은 2조의 조원 |
| 16 | student01 | `POST /teams/3/members/12/role`, body `{ "roleName": "기획" }` | 400. 평가 단계 |
| 17 | student01 | `POST /teams/1/members/2/role`, body `{ "roleName": "기획" }` | 409. 시작 데이터의 이서연은 이미 백엔드 |

- `{새 조}`, `{이서연의 id}`, `{김민준의 id}`는 `GET /teams/{새 조}/members` 응답의 `id`를 넣습니다.
- 2주차 확인에서 1조의 초대 코드를 다시 발급했으면 `demo-team-1`은 무효입니다(404). student01 token으로 `GET /teams/1/invite-code`를 불러 지금 코드를 읽고 그 코드를 씁니다.
- 새 조의 김민준에게는 역할을 지정하지 않고 남겨 둡니다. 4주차에 "아직 역할이 지정되지 않은 조원" 400을 확인할 때 씁니다.
- 16번은 3번 조의 조장인 student01이 불러도 400입니다. 단계 검사가 조원 찾기보다 먼저이기 때문입니다.

## 4주차 — 역할 변경과 역할 이력

branch 예: `hojinjang/w4-role-change`. API 2개를 PR 하나에 담습니다(1주차 처음의 예외와 같은 이유).

| API | 누가 | 하는 일 |
|---|---|---|
| `PUT /teams/{teamId}/members/{teamMemberId}/role` | 그 조의 조장 | 역할이 있는 조원(조장 자신 포함)의 역할을 바꾸고, 바뀌기 전 역할을 이력에 한 줄 남깁니다. |
| `GET /teams/{teamId}/members/{teamMemberId}/role-histories` | 그 조의 조원, 그 과제를 만든 교수 | 한 조원의 이전 역할을 최근에 바뀐 것부터 봅니다. 평가 단계에서도 볼 수 있습니다. |

### 약속 (`docs/api-draft.md`의 "PUT /teams/{teamId}/members/{teamMemberId}/role", "GET /teams/{teamId}/members/{teamMemberId}/role-histories")

### PUT /teams/{teamId}/members/{teamMemberId}/role — 역할 변경

| 상태 | 언제 | 누가 처리하나 |
|---|---|---|
| 400 | `roleName`이 비었거나 255자를 넘을 때, 주소의 번호가 숫자가 아닐 때 | `@Valid`와 `exception`이 처리합니다. |
| 400 | 평가 단계일 때 | `checkRecording`이 던집니다. |
| 400 | 아직 역할이 없는 조원일 때. 메시지 "아직 역할이 지정되지 않은 조원입니다" | 내가 `InvalidInputException`을 던집니다. |
| 400 | 지금과 같은 역할일 때. 메시지 "지금과 같은 역할입니다" | 내가 `InvalidInputException`을 던집니다. |
| 401 | token이 없을 때 | `security`가 이미 처리합니다. |
| 403 | 그 조의 조장이 아닐 때(교수 포함) | `checkLeader`가 던집니다. |
| 404 | 없는 조이거나, 그 조의 조원이 아닌 `teamMemberId`일 때 | 3주차의 `findTeamWithLock`, `findTeamMember`가 던집니다. |

- 역할명의 앞뒤 공백을 지운 뒤에 지금 역할과 비교하고 저장합니다.
- 이미 올린 산출물은 올릴 때의 역할명을 그대로 가집니다. 산출물이 역할명을 복사해 두기 때문에 이 API에서 따로 할 일은 없습니다.
- 바꾸면 조원 목록의 `roleName`이 새 역할명이 되고, `TeamMember`의 지정 시각도 바뀐 시각이 됩니다.

### GET /teams/{teamId}/members/{teamMemberId}/role-histories — 역할 이력

| 상태 | 언제 | 누가 처리하나 |
|---|---|---|
| 400 | 주소의 번호가 숫자가 아닐 때 | `exception`이 이미 처리합니다. |
| 401 | token이 없을 때 | `security`가 이미 처리합니다. |
| 403 | 그 조의 조원도, 그 과제를 만든 교수도 아닐 때 | `checkTeamAccess`가 던집니다. |
| 404 | 없는 조이거나, 그 조의 조원이 아닌 `teamMemberId`일 때 | 내가 `NotFoundException`을 던집니다. |

바뀐 적이 없으면 빈 배열 `[]`입니다. 오류가 아닙니다.

### 받는 것

| 무엇 | 어떻게 받나 | 예 |
|---|---|---|
| 조 번호, 조 참여 번호 | `@PathVariable Long teamId`, `@PathVariable Long teamMemberId` | `1`, `2` |
| 역할 변경 요청 body | `@Valid @RequestBody RoleChangeRequest request` | `{ "roleName": "데이터" }` |
| 로그인한 회원 번호 | `@AuthenticationPrincipal Long memberId` | |

### 만들 파일

| 파일 | 폴더 | 만들 것 |
|---|---|---|
| `RoleChangeRequest.java` | `dto` | `record RoleChangeRequest(@NotBlank @Size(max = 255) String roleName)` |
| `RoleHistoryResponse.java` | `dto` | `record RoleHistoryResponse(Long id, String previousRoleName, LocalDateTime changedAt)`와 `static RoleHistoryResponse from(RoleHistory roleHistory)` |
| `TeamService.java` | `service` | `public TeamMember changeRole(Long teamId, Long teamMemberId, String roleName, Long memberId)`, `public List<RoleHistory> findRoleHistories(Long teamId, Long teamMemberId, Long memberId)` |
| `TeamController.java` | `controller` | `@PutMapping("/{teamId}/members/{teamMemberId}/role")`, `@GetMapping("/{teamId}/members/{teamMemberId}/role-histories")` |

`RoleChangeRequest`는 3주차의 `RoleAssignRequest`와 모양이 같습니다. 그래도 따로 만듭니다. 규약 B5가 "요청 하나에 DTO 하나"이기 때문입니다.

역할 변경의 응답은 3주차처럼 `TeamMemberResponse`입니다.

### 이미 있는 재료

**생성자로 받는 부품**: 3주차의 부품에 `RoleHistoryRepository`를 더합니다.

| 부품 | 쓸 메서드 | 하는 일 |
|---|---|---|
| `RoleHistoryRepository` | `save(RoleHistory roleHistory)` | 이력 한 줄을 저장합니다. `JpaRepository`에 들어 있습니다. |
| `RoleHistoryRepository` | `findByTeamMemberIdOrderByIdDesc(Long teamMemberId)` | 한 조원의 이력을 `id`가 큰 것(최근에 저장한 것)부터 찾습니다. |
| `TeamAccessChecker` | `checkTeamAccess(Team team, Long memberId)` | 이력 조회의 권한 검사. 1주차와 같습니다. |

**Repository 메서드 이름 읽는 법**: `findByTeamMemberIdOrderByIdDesc`는 이름만으로 SQL이 정해집니다. `findBy` 다음의 `TeamMemberId`는 "`teamMember`의 `id`가 매개변수와 같은 것", `OrderByIdDesc`는 "`id`가 큰 것부터"입니다. 메서드 몸통이 없어도 Spring Data JPA가 이름을 읽고 만들어 줍니다. 이 메서드는 이미 있습니다. 새로 만들지 않고 이름을 읽어 보기만 합니다.

**Entity에서 꺼낼 값과 만들 값**

| 무엇 | 하는 일 |
|---|---|
| `new RoleHistory(target, target.getRoleName(), target.getRoleAssignedAt())` | 이력 한 줄. 바뀌기 전 역할명과 그 역할을 지정했던 시각을 담습니다. 바뀐 시각(`changedAt`)은 생성자가 지금 시각으로 넣습니다. |
| `TeamMember.getRoleAssignedAt()` | 지금 역할을 지정한 시각. 6주차 전체 기록에서 첫 지정 시각을 되찾을 때 이 값이 필요합니다. |
| `RoleHistory` | `getId()`, `getPreviousRoleName()`, `getChangedAt()` |

### 처리

1. `changeRole`: `findTeamWithLock`(404) → `checkLeader`(403) → `checkRecording`(400) → `findTeamMember`(404) → 역할이 `null`이면 `InvalidInputException`(400) → `roleName.trim()`이 지금 역할과 같으면 `InvalidInputException`(400) → **이력을 먼저 저장**합니다 → `assignRole`로 새 역할을 넣습니다 → 그 조원을 돌려줍니다. `@Transactional`을 붙입니다.
2. 이력을 먼저 저장하는 이유: `assignRole`을 먼저 부르면 이전 역할명과 이전 지정 시각이 새 값으로 덮여서 사라집니다.
3. 같은 역할이면 거절하는 이유: 바뀐 것이 없는데 이력이 쌓이면 기록이 거짓이 됩니다.
4. `findRoleHistories`: 조를 찾고(404) → `checkTeamAccess`(403) → `findTeamMember`(404) → `findByTeamMemberIdOrderByIdDesc`의 결과를 돌려줍니다. 단계 검사는 하지 않습니다. 평가 단계에서도 볼 수 있어야 합니다.
5. Controller: 이력 목록은 하나씩 `RoleHistoryResponse.from`으로 바꿉니다(`stream().map(...).toList()`).

### 내보내는 것

`PUT /teams/1/members/2/role`

```json
{ "id": 2, "memberId": 3, "name": "이서연", "roleName": "데이터", "leader": false }
```

`GET /teams/1/members/2/role-histories` (두 번 바꾼 뒤)

```json
[
  { "id": 2, "previousRoleName": "데이터", "changedAt": "2026-12-21T15:10:00" },
  { "id": 1, "previousRoleName": "백엔드", "changedAt": "2026-12-21T14:30:00" }
]
```

`changedAt`은 초까지입니다. 서버가 초 아래를 버리고 저장합니다.

### 정답 확인 (Postman)

| 순서 | token | 요청 | 와야 하는 것 |
|---|---|---|---|
| 1 | student01 (1조 조장) | `PUT /teams/1/members/2/role`, body `{ "roleName": "  데이터  " }` | 200, `"roleName": "데이터"` |
| 2 | student01 | `PUT /teams/1/members/2/role`, body `{ "roleName": "문서" }` | 200, `"roleName": "문서"` |
| 3 | student01 | `GET /teams/1/members/2/role-histories` | 200. 두 줄. 맨 앞이 `"데이터"`, 그다음이 `"백엔드"` |
| 4 | student01 | `GET /teams/1/members` | 이서연의 `roleName`이 `"문서"` |
| 5 | student01 | `PUT /teams/1/members/2/role`, body `{ "roleName": " 문서 " }` | 400 "지금과 같은 역할입니다". 이력은 그대로 두 줄 |
| 6 | student02, professor | `PUT /teams/1/members/2/role`, body `{ "roleName": "데이터" }` | 403 |
| 7 | student01 | `PUT /teams/1/members/6/role`, body `{ "roleName": "데이터" }` | 404. 6번은 2조의 조원 |
| 8 | student01 | `PUT /teams/1/members/2/role`, body `{ "roleName": "" }` | 400 "입력값이 올바르지 않습니다. roleName: 비어 있습니다" |
| 9 | student01 | `PUT /teams/3/members/12/role`, body `{ "roleName": "데이터" }` | 400. 평가 단계 |
| 10 | student01 | `PUT /teams/{3주차 새 조}/members/{김민준의 id}/role`, body `{ "roleName": "기획" }` | 400 "아직 역할이 지정되지 않은 조원입니다" |
| 11 | student03, professor | `GET /teams/1/members/2/role-histories` | 200 |
| 12 | student06 (2조) | `GET /teams/1/members/2/role-histories` | 403 |
| 13 | student01 | `GET /teams/1/members/6/role-histories` | 404 |
| 14 | student01 | `GET /teams/1/members/3/role-histories` | 200, `[]`. 박도윤은 바뀐 적이 없음 |
| 15 | student01 | `GET /teams/3/members/12/role-histories` | 200. 평가 단계에서도 볼 수 있음 |

10번은 3주차의 새 조가 있어야 확인할 수 있습니다. 시작 데이터의 조원은 모두 역할이 있습니다.

## 5주차 — 조장 교체

branch 예: `hojinjang/w5-leader`. API 2개를 PR 하나에 담습니다(1주차 처음의 예외와 같은 이유).

| API | 누가 | 하는 일 |
|---|---|---|
| `PUT /teams/{teamId}/leader` | 그 과제를 만든 교수 | 같은 조의 다른 조원을 새 조장으로 바꾸고, 이전 조장과 새 조장을 이력에 한 줄 남깁니다. |
| `GET /teams/{teamId}/leader-histories` | 그 조의 조원, 그 과제를 만든 교수 | 한 조의 조장 교체를 최근에 바뀐 것부터 봅니다. 평가 단계에서도 볼 수 있습니다. |

**단체방에 올라온 조 API의 문제도 이번 주에 고칩니다.** 1~4주차의 조 API를 화면 담당이 붙여 보면서 단체방에 올린 문제입니다. 고친 것은 commit을 따로 나누고, PR 설명에 무엇을 왜 고쳤는지 적습니다. 같은 파일(`TeamService`, `TeamController`)을 고치므로 이번 주 PR에 함께 담습니다.

### 약속 (`docs/api-draft.md`의 "PUT /teams/{teamId}/leader", "GET /teams/{teamId}/leader-histories")

### PUT /teams/{teamId}/leader — 조장 교체

| 상태 | 언제 | 누가 처리하나 |
|---|---|---|
| 400 | `teamMemberId`가 빠졌거나 숫자가 아닐 때, 주소의 번호가 숫자가 아닐 때 | `@Valid`와 `exception`이 처리합니다. |
| 400 | 평가 단계일 때 | `checkRecording`이 던집니다. |
| 400 | 이미 그 조의 조장일 때. 메시지 "이미 이 조의 조장입니다" | 내가 `InvalidInputException`을 던집니다. |
| 401 | token이 없을 때 | `security`가 이미 처리합니다. |
| 403 | 그 과제를 만든 교수가 아닐 때(그 조의 조장 포함). 메시지 "과제를 만든 교수만 조장을 바꿀 수 있습니다" | 내가 `ForbiddenException`을 던집니다. |
| 404 | 없는 조이거나, 그 조의 조원이 아닌 `teamMemberId`일 때 | `findTeamWithLock`, `findTeamMember`가 던집니다. |

- 이전 조장은 일반 조원으로 남습니다. 역할, 올린 산출물, 낸 평가는 그대로입니다.
- 역할이 없는 조원도 조장이 될 수 있습니다.
- 조장만 하는 일(초대 코드, 역할 지정·변경)은 바뀐 순간부터 새 조장이 합니다. 이미 발급한 초대 코드는 그대로 유효합니다.

### GET /teams/{teamId}/leader-histories — 조장 교체 이력

| 상태 | 언제 | 누가 처리하나 |
|---|---|---|
| 400 | 주소의 번호가 숫자가 아닐 때 | `exception`이 이미 처리합니다. |
| 401 | token이 없을 때 | `security`가 이미 처리합니다. |
| 403 | 그 조의 조원도, 그 과제를 만든 교수도 아닐 때 | `checkTeamAccess`가 던집니다. |
| 404 | 없는 조일 때 | 1주차의 `findById`가 던집니다. |

바뀐 적이 없으면 빈 배열 `[]`입니다.

### 받는 것

| 무엇 | 어떻게 받나 | 예 |
|---|---|---|
| 조 번호 | `@PathVariable Long teamId` | `1` |
| 조장 교체 요청 body | `@Valid @RequestBody LeaderChangeRequest request`. `request.teamMemberId()`는 새 조장의 조 참여 번호입니다. | `{ "teamMemberId": 2 }` |
| 로그인한 회원 번호 | `@AuthenticationPrincipal Long memberId` | professor token이면 `1` |

### 만들 파일

| 파일 | 폴더 | 만들 것 |
|---|---|---|
| `LeaderChangeRequest.java` | `dto` | `record LeaderChangeRequest(@NotNull Long teamMemberId)` |
| `LeaderHistoryResponse.java` | `dto` | `record LeaderHistoryResponse(Long id, String previousLeaderName, String newLeaderName, LocalDateTime changedAt)`와 `static LeaderHistoryResponse from(LeaderHistory leaderHistory)` |
| `TeamService.java` | `service` | `public TeamMember changeLeader(Long teamId, Long newLeaderId, Long memberId)`, `public List<LeaderHistory> findLeaderHistories(Long teamId, Long memberId)` |
| `TeamController.java` | `controller` | `@PutMapping("/{teamId}/leader")`, `@GetMapping("/{teamId}/leader-histories")` |

- `LeaderChangeRequest`는 숫자 하나라서 `@NotBlank`가 아니라 `@NotNull`을 씁니다. `@NotBlank`는 글자에만 씁니다.
- `LeaderHistoryResponse`는 이전 조장과 새 조장을 이름으로 펼쳐 담습니다. 이름은 `getPreviousLeader().getMember().getName()`처럼 꺼냅니다.
- 조장 교체의 응답은 새 조장 한 명이고, 모양은 `TeamMemberResponse`입니다.

### 이미 있는 재료

**생성자로 받는 부품**: 4주차의 부품에 `LeaderHistoryRepository`를 더합니다.

| 부품 | 쓸 메서드 | 하는 일 |
|---|---|---|
| `TeamAccessChecker` | `isProfessorOf(Assignment assignment, Long memberId)` | 그 과제를 만든 교수이면 `true`. 예외를 던지지 않습니다. |
| `TeamMemberRepository` | `findByTeamIdAndLeaderTrue(Long teamId)` | 지금 조장의 조 참여 기록(`Optional`) |
| `TeamMemberRepository` | `flush()` | 지금까지 바꾼 값을 DB에 바로 보냅니다. `JpaRepository`에 들어 있습니다. |
| `LeaderHistoryRepository` | `save(LeaderHistory leaderHistory)` | 이력 한 줄을 저장합니다. |
| `LeaderHistoryRepository` | `findByTeamIdOrderByIdDesc(Long teamId)` | 한 조의 교체 이력을 최근 것부터 찾습니다. |

**그 밖에 쓰는 것**

| 무엇 | 하는 일 |
|---|---|
| `TeamMember.isLeader()` | 조장이면 `true` |
| `TeamMember.stepDownAsLeader()` | 조장 표시를 뺍니다. 역할은 그대로입니다. |
| `TeamMember.becomeLeader()` | 조장으로 표시합니다. |
| `new LeaderHistory(team, previousLeader, newLeader)` | 이력 한 줄. 바뀐 시각은 생성자가 넣습니다. |
| `LeaderHistory` | `getId()`, `getPreviousLeader()`, `getNewLeader()`, `getChangedAt()` |

`checkProfessor`를 쓰지 않는 이유: 그 메서드의 메시지는 "과제를 만든 교수만 볼 수 있습니다"라서 이 API에 맞지 않습니다. 그래서 `isProfessorOf`로 묻고, `false`이면 내가 맞는 메시지로 `ForbiddenException`을 던집니다.

### 처리

1. `changeLeader`: `findTeamWithLock`(404) → 교수가 아니면 `ForbiddenException`(403) → `checkRecording`(400) → `findTeamMember`로 새 조장을 찾고(404) → 이미 조장이면 `InvalidInputException`(400) → `findByTeamIdAndLeaderTrue`로 이전 조장을 찾습니다(없으면 404) → 이전 조장을 내리고 → `flush` → 새 조장을 올리고 → 이력을 저장하고 → 새 조장을 돌려줍니다.
2. **한 요청에서 행 두 개를 바꿉니다.** 이전 조장 행과 새 조장 행입니다. 둘 중 하나만 바뀌면 조장이 없거나 둘이 됩니다. `@Transactional`을 붙이면 둘 다 바뀌거나 둘 다 바뀌지 않습니다.
3. `flush`를 부르는 이유: DB에는 "조장은 조마다 한 명"이라는 인덱스가 있습니다(`V2__add_partial_unique_indexes.sql`). JPA는 바뀐 값을 메서드가 끝날 때 한꺼번에 보냅니다. 새 조장의 UPDATE가 먼저 나가면 그 순간 조장이 둘이라 DB가 거절하고 500이 됩니다. 그래서 이전 조장을 내린 다음 `flush`로 그 UPDATE를 먼저 보내고, 그다음에 새 조장을 올립니다.
4. `findLeaderHistories`: 1주차의 `findById(teamId, memberId)`로 조와 권한을 확인합니다(404, 403). 그다음 `findByTeamIdOrderByIdDesc`의 결과를 돌려줍니다. 단계 검사는 하지 않습니다.
5. Controller: 새 조장은 `TeamMemberResponse.from`, 이력은 하나씩 `LeaderHistoryResponse.from`으로 바꿉니다.

### 내보내는 것

`PUT /teams/1/leader`, body `{ "teamMemberId": 2 }`

```json
{ "id": 2, "memberId": 3, "name": "이서연", "roleName": "문서", "leader": true }
```

`roleName`은 4주차에 바꾼 값이 그대로 남아 있으면 `"문서"`이고, DB를 처음 상태로 되돌렸으면 `"백엔드"`입니다.

`GET /teams/1/leader-histories`

```json
[
  { "id": 1, "previousLeaderName": "김민준", "newLeaderName": "이서연", "changedAt": "2026-12-28T15:10:00" }
]
```

### 정답 확인 (Postman)

| 순서 | token | 요청 | 와야 하는 것 |
|---|---|---|---|
| 1 | professor | `PUT /teams/1/leader`, body `{ "teamMemberId": 2 }` | 200, 이서연, `"leader": true` |
| 2 | student01 | `GET /teams/1/members` | 김민준 `"leader": false`, 이서연 `"leader": true`. 김민준의 `roleName`은 `"기획"` 그대로 |
| 3 | student01 | `GET /teams/1/leader-histories` | 200. 한 줄. 김민준 → 이서연 |
| 4 | student01 | `GET /teams/1/invite-code` | 403. 이제 조장이 아님 |
| 5 | student02 | `GET /teams/1/invite-code` | 200. 조장의 일이 새 조장에게 넘어감 |
| 6 | professor | `PUT /teams/1/leader`, body `{ "teamMemberId": 2 }` | 400 "이미 이 조의 조장입니다" |
| 7 | student02 (지금 1조 조장) | `PUT /teams/1/leader`, body `{ "teamMemberId": 1 }` | 403. 조장도 조장을 바꿀 수 없음 |
| 8 | professor | `PUT /teams/1/leader`, body `{ "teamMemberId": 6 }` | 404. 6번은 2조의 조원 |
| 9 | professor | `PUT /teams/999/leader`, body `{ "teamMemberId": 1 }` | 404 |
| 10 | professor | `PUT /teams/1/leader`, body `{}` | 400 "입력값이 올바르지 않습니다. teamMemberId: 값이 없습니다" |
| 11 | professor | `PUT /teams/1/leader`, body `{ "teamMemberId": "2" }` | 400 "요청 body의 형식이 올바르지 않습니다. teamMemberId: 정수여야 합니다" |
| 12 | professor | `PUT /teams/3/leader`, body `{ "teamMemberId": 12 }` | 400. 평가 단계 |
| 13 | student06 (2조) | `GET /teams/1/leader-histories` | 403 |
| 14 | professor | `GET /teams/1/leader-histories` | 200 |
| 15 | professor | `PUT /teams/1/leader`, body `{ "teamMemberId": 1 }` | 200. 김민준이 다시 조장. 이력은 두 줄이고 이서연 → 김민준이 맨 앞 |

15번으로 1조의 조장을 시작 데이터와 같게 되돌립니다. 다른 조원이 student01을 1조 조장으로 알고 시험하기 때문입니다.

## 6주차 — 전체 기록 API

branch 예: `hojinjang/w6-records`. API 1개: `GET /teams/{teamId}/records`

한 조에서 일어난 일을 종류와 상관없이 한 줄씩 펼쳐서, 최근 것부터 한 목록으로 돌려줍니다. 역할 이력, 조장 이력, 산출물, 기여 항목, 완료확인, 평가 시작, 보고서 등록, 보고서 파트 등록과 취소, 파트 글 저장을 모읍니다.

**지킬 규칙: 기록을 있는 그대로 돌려줍니다.**

- 건수, 합계, 점수, 순위, 진척률을 담지 않습니다. 응답에 그런 칸을 만들지 않고, 서버에서 세지도 않습니다.
- 평가 제출과 임시 저장은 담지 않습니다.
- 조원 합류와 초대 코드 발급은 시각을 저장하지 않아서 담지 않습니다. 파트 순서 바꾸기도 같은 이유로 담지 않습니다.
- 파트 글 저장 줄에 판 번호, 글, 글자 수를 담지 않습니다.

### 약속 (`docs/api-draft.md`의 "GET /teams/{teamId}/records")

| 상태 | 언제 | 누가 처리하나 |
|---|---|---|
| 400 | `teamId`가 숫자가 아닐 때 | `exception`이 이미 처리합니다. |
| 401 | token이 없을 때 | `security`가 이미 처리합니다. |
| 403 | 그 조의 조원도, 과제를 만든 교수도 아닐 때 | `checkTeamAccess`가 던집니다. |
| 404 | 없는 조일 때 | 내가 `NotFoundException`을 던집니다. |

단계 검사는 없습니다. 기록 단계와 평가 단계 모두 200입니다.

줄의 종류(`type`) 15가지와 종류마다 채우는 칸은 api-draft의 표에 있습니다. 그 표를 옆에 두고 만듭니다.

### 받는 것

| 무엇 | 어떻게 받나 | 예 |
|---|---|---|
| 조 번호 | `@PathVariable Long teamId` | `1` |
| 로그인한 회원 번호 | `@AuthenticationPrincipal Long memberId` | |

### 만들 파일

| 파일 | 폴더 | 만들 것 |
|---|---|---|
| `TeamRecords.java` | `service` | `record TeamRecords(LocalDateTime evaluationStartedAt, List<LeaderHistory> leaderHistories, List<Confirmation> confirmations, List<Contribution> contributions, List<Report> reports, List<ReportPart> reportParts, List<ReportPartVersion> reportPartVersions, List<Deliverable> deliverables, List<TeamMember> teamMembers, List<RoleHistory> roleHistories)`. 메서드는 없습니다. |
| `RecordService.java` | `service` | `public TeamRecords find(Long teamId, Long memberId)` |
| `RecordResponse.java` | `dto` | `record RecordResponse(String type, LocalDateTime occurredAt, Long teamMemberId, String memberName, Long targetTeamMemberId, String targetMemberName, String title, String roleName, String previousRoleName, Long deliverableId, Long contributionId, Long reportId, Long reportPartId, String reportTitle)`와 `static List<RecordResponse> listFrom(TeamRecords records)`. 종류별로 줄을 만드는 `private static` 도우미 메서드 |
| `RecordController.java` | `controller` | `@RestController`, `@GetMapping("/teams/{teamId}/records")` 하나 |

**왜 `TeamRecords`가 필요한가요?** 규약 B2는 "Service는 Entity를 돌려준다"입니다. 그런데 이 API는 Entity 아홉 종류의 목록과 평가 시작 시각을 함께 돌려줘야 합니다. 그래서 그 목록들을 하나로 묶는 `record`를 `service` 폴더에 만듭니다. 응답 DTO가 아니라 Entity 묶음이라서 `dto` 폴더가 아닙니다. 이름이 `Team`으로 시작해서 장호진의 담당 파일입니다.

**왜 `from`이 아니라 `listFrom`인가요?** 묶음 하나가 응답 한 줄이 아니라 여러 줄이 되기 때문입니다. 돌려주는 값이 `List<RecordResponse>`입니다.

`RecordController`에는 `@RequestMapping`을 붙이지 않고, `@GetMapping`에 주소 전체를 씁니다. 이 Controller의 API는 하나뿐입니다.

### 이미 있는 재료

**생성자로 받는 부품**: `TeamRepository`, `TeamAccessChecker`와 아래 Repository 9개입니다. 모두 이미 있습니다. 보고서 쪽 Entity와 Repository도 팀 조장이 이미 만들어 두었습니다.

| 부품 | 쓸 메서드 | 모으는 것 |
|---|---|---|
| `LeaderHistoryRepository` | `findByTeamIdOrderByIdDesc(Long teamId)` | 조장 교체 |
| `ConfirmationRepository` | `findByConfirmerTeamIdOrderByIdDesc(Long teamId)` | 이 조의 조원이 남긴 완료확인 |
| `ContributionRepository` | `findByTeamIdOrderByIdDesc(Long teamId)` | 기여 항목 |
| `ReportRepository` | `findByTeamIdOrderByIdDesc(Long teamId)` | 보고서 |
| `ReportPartRepository` | `findByReportTeamIdOrderByIdDesc(Long teamId)` | 이 조의 보고서들의 파트 |
| `ReportPartVersionRepository` | `findByPartReportTeamIdOrderByIdDesc(Long teamId)` | 그 파트들에 저장한 판 |
| `DeliverableRepository` | `findByTeamMemberTeamIdOrderByIdDesc(Long teamId)` | 산출물 |
| `TeamMemberRepository` | `findByTeamIdOrderByIdAsc(Long teamId)` | 조원(첫 역할 지정 줄을 만들 때 씁니다) |
| `RoleHistoryRepository` | `findByTeamMemberTeamIdOrderByIdDesc(Long teamId)` | 이 조 조원들의 역할 이력 |

평가 시작 시각은 `team.getAssignment().getEvaluationStartedAt()`입니다. 평가를 시작하지 않았으면 `null`입니다.

**Entity에서 꺼낼 값**

| Entity | 꺼낼 값 |
|---|---|
| `LeaderHistory` | `getNewLeader()`, `getPreviousLeader()`, `getChangedAt()` |
| `Confirmation` | `getConfirmer()`, `getDeliverable()`, `getContribution()`, `getConfirmedAt()`, `getCanceledAt()`. 산출물과 기여 항목 중 하나만 값이 있고 나머지는 `null`입니다. |
| `Contribution` | `getId()`, `getTitle()`, `getAssignee()`, `getCreatedAt()`, `getReportedAt()`, `getCanceledAt()` |
| `Report` | `getId()`, `getTitle()`, `getCreatedAt()` |
| `ReportPart` | `getId()`, `getTitle()`, `getReport()`, `getAssignee()`, `getCreatedAt()`, `getCanceledAt()` |
| `ReportPartVersion` | `getPart()`, `getCreatedAt()` |
| `Deliverable` | `getId()`, `getFileName()`, `getRoleName()`, `getTeamMember()`, `getUploadedAt()`, `getDeletedAt()` |
| `TeamMember` | `getId()`, `getMember().getName()`, `getRoleName()`, `getRoleAssignedAt()` |
| `RoleHistory` | `getTeamMember()`, `getPreviousRoleName()`, `getPreviousRoleAssignedAt()`, `getChangedAt()` |

### 처리

1. `RecordService.find`: 조를 찾고(404) → `checkTeamAccess`(403) → 위 목록 9개와 평가 시작 시각을 `TeamRecords`에 담아 돌려줍니다. 값을 바꾸지 않으므로 `@Transactional`은 붙이지 않습니다.
2. `RecordResponse.listFrom`: 빈 `ArrayList`를 만들고, 아래 순서로 줄을 넣습니다.
   1. 평가 시작(`evaluationStartedAt`이 `null`이 아닐 때만)
   2. 조장 교체. 새 조장을 `teamMemberId`에, 이전 조장을 `targetTeamMemberId`에 담습니다.
   3. 완료확인. 취소했으면 취소 줄을 먼저, 그다음 확인 줄을 넣습니다. 확인한 조원이 `teamMemberId`, 산출물을 올린 조원이나 기여 항목의 담당 조원이 `target`입니다.
   4. 기여 항목. 취소 줄, 보고 줄(있을 때만), 등록 줄 순서입니다. `teamMemberId`는 언제나 담당 조원입니다.
   5. 보고서. 파트 취소 줄 전부, 파트 글 저장 줄 전부(판마다 한 줄), 파트 등록 줄 전부, 보고서 등록 줄 전부 순서입니다. 보고서 등록 줄은 조원 칸을 비웁니다(`null`). 누가 만들었는지 저장하지 않기 때문입니다.
   6. 산출물. 삭제 줄(있을 때만), 업로드 줄 순서입니다.
   7. 역할. 조원마다 아래 "역할 줄 만들기"를 합니다.
3. 다 넣은 뒤 `occurredAt`이 늦은 것부터 정렬합니다. `Comparator.comparing`으로 `occurredAt`을 기준으로 정하고 `reversed()`로 뒤집습니다. `List.sort`는 시각이 같은 줄의 순서를 바꾸지 않습니다. 그래서 위에서 넣은 순서가 "시각이 같을 때의 순서"가 됩니다. api-draft의 "시각이 같으면 평가 시작, 조장 교체, 완료확인, 기여 항목, 보고서, 산출물, 역할 순"이 바로 이 넣는 순서입니다.
4. **역할 줄 만들기**: 역할 이력에는 "바뀌기 전 역할"만 있습니다. 그래서 지금 역할에서 출발해서 과거로 한 칸씩 갑니다.
   - 시작 값: 지금 역할명(`getRoleName()`)과 지금 지정 시각(`getRoleAssignedAt()`)
   - 그 조원의 이력을 최근 것부터 하나씩 봅니다. 이력 하나마다 `ROLE_CHANGED` 줄을 넣습니다. `roleName`은 지금 손에 든 역할명, `previousRoleName`은 그 이력의 이전 역할명, 시각은 그 이력의 `changedAt`입니다. 그다음 손에 든 역할명을 이력의 이전 역할명으로, 시각을 이력의 `previousRoleAssignedAt`으로 바꿉니다.
   - 끝까지 간 뒤 손에 든 역할명이 `null`이 아니면 `ROLE_ASSIGNED` 줄을 하나 넣습니다. 시각은 손에 든 시각입니다. 역할을 바꾸면 `TeamMember`의 지정 시각이 새 값으로 바뀌므로, 첫 지정 시각은 가장 오래된 이력에서 읽어야 합니다.
5. 값이 없는 칸은 `null`로 둡니다. 칸을 빼지 않습니다. `record`의 칸은 14개로 늘 같습니다.
6. Controller: Service가 돌려준 `TeamRecords`를 `RecordResponse.listFrom`에 넘기고, 그 결과를 돌려줍니다.

### 내보내는 것

```json
[
  { "type": "ROLE_CHANGED", "occurredAt": "2027-01-05T14:30:00", "teamMemberId": 2, "memberName": "이서연",
    "targetTeamMemberId": null, "targetMemberName": null, "title": null, "roleName": "데이터",
    "previousRoleName": "백엔드", "deliverableId": null, "contributionId": null,
    "reportId": null, "reportPartId": null, "reportTitle": null },
  { "type": "DELIVERABLE_UPLOADED", "occurredAt": "2026-12-16T10:00:00", "teamMemberId": 2, "memberName": "이서연",
    "targetTeamMemberId": null, "targetMemberName": null, "title": "API 명세.txt", "roleName": "백엔드",
    "previousRoleName": null, "deliverableId": 2, "contributionId": null,
    "reportId": null, "reportPartId": null, "reportTitle": null }
]
```

### 정답 확인 (Postman)

3~5주차에 Postman으로 바꾼 기록이 DB에 남아 있으면 줄이 더 나옵니다. 처음 상태에서 확인하려면 `backend/README.md`의 "개발 데이터베이스를 처음부터 다시 만들기"로 DB를 되돌립니다.

| token | 요청 | 와야 하는 것 (처음 상태의 DB) |
|---|---|---|
| student02 (1조) | `GET /teams/1/records` | 200. `DELIVERABLE_UPLOADED` 두 줄(기획서.txt 김민준 기획, API 명세.txt 이서연 백엔드), `CONTRIBUTION_CREATED` 한 줄(회의록 정리, 박도윤), `ROLE_ASSIGNED` 다섯 줄 |
| professor | `GET /teams/1/records` | 200. 위와 같음 |
| student01 | `GET /teams/3/records` | 200. 평가 단계에서도 볼 수 있음. `EVALUATION_STARTED`, `CONFIRMATION_CREATED` 두 줄(김민준이 최종 보고서.txt를, 박도윤이 자료 취합을 확인. 둘 다 `target`은 이서연), `CONTRIBUTION_REPORTED`와 `CONTRIBUTION_CREATED`(자료 취합), `DELIVERABLE_UPLOADED`(최종 보고서.txt), `ROLE_ASSIGNED` 세 줄 |
| student06 (2조) | `GET /teams/1/records` | 403 |
| student02 | `GET /teams/999/records` | 404 |
| student02 | `GET /teams/abc/records` | 400 |

이어서 기록을 하나씩 더하고, 그 줄이 맨 위에 오는지 봅니다.

| 먼저 할 일 | 다시 부를 때 맨 위에 와야 하는 줄 |
|---|---|
| student01이 `PUT /teams/1/members/2/role`, body `{ "roleName": "데이터" }` | `ROLE_CHANGED`, `roleName` "데이터", `previousRoleName` "백엔드". 이서연의 `ROLE_ASSIGNED` 줄은 "백엔드"와 처음 시각 그대로 |
| professor가 `PUT /teams/1/leader`, body `{ "teamMemberId": 2 }` | `LEADER_CHANGED`, `teamMemberId` 2(이서연), `targetTeamMemberId` 1(김민준) |
| 조장이 `POST /teams/1/reports`로 보고서를 등록(팀 조장의 보고서 API) | `REPORT_CREATED`, 조원 칸은 `null`, `reportId`와 `reportTitle`에 값이 있음 |

- 모든 줄에 칸 14개가 다 있는지 봅니다. 값이 없는 칸도 `null`로 나와야 합니다.
- 응답 어디에도 건수, 합계, 점수 칸이 없는지 봅니다.
- 시작 데이터는 거의 같은 시각에 들어갑니다. 그래서 처음 상태의 줄 순서는 "시각이 같을 때의 순서"를 따릅니다. 줄 순서는 새로 더한 기록으로 확인합니다.
- 조장 교체를 확인했으면 5주차 15번처럼 김민준을 다시 조장으로 되돌립니다.

## 7주차 — 근거 기록 API

branch 예: `hojinjang/w7-evidence`. API 1개: `GET /teams/{teamId}/members/{teamMemberId}/evidence`

평가할 때 옆에 띄우는 근거 패널의 서버입니다. 조원 한 명의 기록을 종류별 목록 다섯 개로 돌려줍니다: 올린 산출물, 맡은 기여 항목, 받은 완료확인, 남긴 완료확인, 맡은 보고서 파트(그 파트에 저장한 판 포함).

**지킬 규칙: 기록을 있는 그대로 돌려줍니다.**

- 건수, 합계, 점수, 순위, 진척률을 담지 않습니다. 응답에 그런 칸을 만들지 않고, 서버에서 세지도 않습니다.
- 동료평가와 임시 저장은 담지 않습니다.
- 보고서 파트의 글자 수와 판의 개수를 담지 않습니다. 판의 글(`content`)도 담지 않습니다. 글은 화면이 판 목록 API로 따로 불러옵니다.
- 조장이 한 보고서 등록과 파트 순서 바꾸기는 담지 않습니다.

### 약속 (`docs/api-draft.md`의 "GET /teams/{teamId}/members/{teamMemberId}/evidence")

**누가 언제 볼 수 있나**: 과제를 만든 교수는 단계와 상관없이 봅니다. 같은 조의 조원은 평가 단계에서만 봅니다. 자기 기록도 볼 수 있습니다.

| 상태 | 언제 | 누가 처리하나 |
|---|---|---|
| 400 | `teamId`나 `teamMemberId`가 숫자가 아닐 때 | `exception`이 이미 처리합니다. |
| 400 | 조원이 기록 단계에서 부를 때. 메시지 "근거 패널은 평가 단계에서 볼 수 있습니다" | `AssignmentPhaseChecker.checkEvidenceOpen`이 던집니다. |
| 401 | token이 없을 때 | `security`가 이미 처리합니다. |
| 403 | 그 조의 조원도, 과제를 만든 교수도 아닐 때 | `TeamAccessChecker.checkTeamMember`가 던집니다. |
| 404 | 없는 조이거나, 그 조의 조원이 아닌 `teamMemberId`일 때 | 내가 `NotFoundException`을 던집니다. |

**권한 검사와 단계 검사를 부르는 순서**: 교수인지 먼저 묻습니다(`isProfessorOf`). 교수이면 두 검사를 모두 건너뜁니다. 교수가 아니면 조원인지 검사(403)한 뒤에 단계를 검사(400)합니다. 이 순서라서 다른 조 학생이 기록 단계의 조를 부르면 400이 아니라 403이 옵니다. 권한이 없는 사람에게 그 조가 어느 단계인지 알려 주지 않습니다.

### 받는 것

| 무엇 | 어떻게 받나 | 예 |
|---|---|---|
| 조 번호 | `@PathVariable Long teamId` | `3` |
| 조 참여 번호 | `@PathVariable Long teamMemberId`. 조원 목록 응답의 `id`입니다. | `12`(평가 단계 1조의 이서연) |
| 로그인한 회원 번호 | `@AuthenticationPrincipal Long memberId` | |

### 만들 파일

| 파일 | 폴더 | 만들 것 |
|---|---|---|
| `TeamMemberEvidence.java` | `service` | `record TeamMemberEvidence(List<Deliverable> deliverables, List<Contribution> contributions, List<Confirmation> receivedConfirmations, List<Confirmation> givenConfirmations, List<ReportPart> reportParts, List<ReportPartVersion> reportPartVersions)`. 6주차의 `TeamRecords`와 같은 이유로 만드는 Entity 묶음입니다. |
| `EvidenceService.java` | `service` | `public TeamMemberEvidence find(Long teamId, Long teamMemberId, Long memberId)` |
| `EvidenceResponse.java` | `dto` | `record EvidenceResponse(List<DeliverableResponse> deliverables, List<ContributionResponse> contributions, List<EvidenceConfirmationResponse> receivedConfirmations, List<EvidenceConfirmationResponse> givenConfirmations, List<EvidenceReportPartResponse> reportParts)`와 `static EvidenceResponse from(TeamMemberEvidence evidence)` |
| `EvidenceConfirmationResponse.java` | `dto` | `record EvidenceConfirmationResponse(Long id, DeliverableResponse deliverable, ContributionResponse contribution, Long confirmerMemberId, String confirmerName, LocalDateTime confirmedAt, LocalDateTime canceledAt)`와 `static EvidenceConfirmationResponse from(Confirmation confirmation)` |
| `EvidenceReportPartResponse.java` | `dto` | `record EvidenceReportPartResponse(Long id, Long reportId, String reportTitle, String title, Long assigneeMemberId, String assigneeName, LocalDateTime createdAt, LocalDateTime canceledAt, List<EvidenceReportPartVersionResponse> versions)`와 `static EvidenceReportPartResponse from(ReportPart part, List<ReportPartVersion> allVersions)` |
| `EvidenceReportPartVersionResponse.java` | `dto` | `record EvidenceReportPartVersionResponse(Long id, int versionNo, LocalDateTime createdAt)`와 `static EvidenceReportPartVersionResponse from(ReportPartVersion version)` |
| `EvidenceController.java` | `controller` | `@RestController`, `@GetMapping("/teams/{teamId}/members/{teamMemberId}/evidence")` 하나 |

- `confirmerMemberId`와 `assigneeMemberId`는 **회원 번호**입니다(`getMember().getId()`). 조 참여 번호가 아닙니다. 주소의 `teamMemberId`와 섞지 않습니다.
- `EvidenceConfirmationResponse`의 `deliverable`과 `contribution`은 둘 중 하나만 값이 있고 나머지는 `null`입니다. `Confirmation`의 산출물이 `null`이면 `DeliverableResponse.from`을 부르지 않고 `null`을 넣습니다. 부르면 `NullPointerException`이 납니다.
- `EvidenceReportPartVersionResponse`에는 `content`를 넣지 않습니다.

### 이미 있는 재료

**다른 사람이 만든 응답 DTO**: 이 둘은 내가 만들지 않습니다. 7주차에는 main에 들어 있어야 합니다. 없으면 단체방에 묻습니다.

| DTO | 누가 | 쓰는 곳 |
|---|---|---|
| `DeliverableResponse.from(Deliverable)` | 팀 조장(1주차 산출물 서버) | `deliverables` 목록, 완료확인의 `deliverable` |
| `ContributionResponse.from(Contribution)` | 이종민(6주차 기여 항목 API) | `contributions` 목록, 완료확인의 `contribution` |

api-draft가 "모양은 산출물 목록과 같음", "모양은 기여 항목 목록과 같음"이라고 정했으므로 같은 DTO를 다시 씁니다.

**생성자로 받는 부품**

| 부품 | 쓸 메서드 | 하는 일 |
|---|---|---|
| `TeamRepository` | `findById(Long id)` | 조(`Optional`) |
| `TeamMemberRepository` | `findById(Long id)` | 대상 조원(`Optional`) |
| `TeamAccessChecker` | `isProfessorOf(Assignment assignment, Long memberId)`, `checkTeamMember(Team team, Long memberId)` | 교수인지 묻기, 그 조의 조원이 아니면 403 |
| `AssignmentPhaseChecker` | `checkEvidenceOpen(Assignment assignment)` | 평가 단계가 아니면 400 "근거 패널은 평가 단계에서 볼 수 있습니다" |
| `DeliverableRepository` | `findByTeamMemberIdOrderByIdDesc(Long teamMemberId)` | 그 조원이 올린 산출물(삭제된 것 포함) |
| `ContributionRepository` | `findByAssigneeIdOrderByIdDesc(Long assigneeId)` | 그 조원이 맡은 기여 항목(취소된 것 포함) |
| `ConfirmationRepository` | `findByDeliverableTeamMemberIdOrderByIdDesc(Long teamMemberId)` | 그 조원의 산출물에 받은 확인 |
| `ConfirmationRepository` | `findByContributionAssigneeIdOrderByIdDesc(Long teamMemberId)` | 그 조원의 기여 항목에 받은 확인 |
| `ConfirmationRepository` | `findByConfirmerIdOrderByIdDesc(Long confirmerId)` | 그 조원이 남긴 확인 |
| `ReportPartRepository` | `findByAssigneeIdOrderByIdDesc(Long teamMemberId)` | 그 조원이 맡은 보고서 파트(취소된 것 포함) |
| `ReportPartVersionRepository` | `findByPartAssigneeIdOrderByIdDesc(Long teamMemberId)` | 그 파트들에 저장한 판 |

`checkTeamAccess`를 쓰지 않는 이유: 교수일 때와 조원일 때 하는 일이 다릅니다. 교수는 단계 검사를 건너뛰어야 하므로, 교수인지 먼저 따로 물어야 합니다.

**Entity에서 꺼낼 값**

| Entity | 꺼낼 값 |
|---|---|
| `Confirmation` | `getId()`, `getDeliverable()`, `getContribution()`, `getConfirmer().getMember()`, `getConfirmedAt()`, `getCanceledAt()` |
| `ReportPart` | `getId()`, `getReport().getId()`, `getReport().getTitle()`, `getTitle()`, `getAssignee().getMember()`, `getCreatedAt()`, `getCanceledAt()` |
| `ReportPartVersion` | `getId()`, `getVersionNo()`, `getCreatedAt()`, `getPart().getId()` |

### 처리

1. `EvidenceService.find`: 조를 찾고(404) → 교수가 아니면 `checkTeamMember`(403) 다음 `checkEvidenceOpen`(400) → 대상 조원을 찾습니다. 조 번호가 주소와 다르면 404(3주차 `findTeamMember`와 같은 검사) → 목록을 모아 `TeamMemberEvidence`로 돌려줍니다.
2. **받은 확인**은 Repository 메서드 두 개의 결과를 합칩니다. 산출물에 받은 확인과 기여 항목에 받은 확인입니다. 합친 뒤 `id`가 큰 것부터 다시 정렬합니다. 각 목록은 정렬되어 있어도, 이어 붙인 목록은 정렬되어 있지 않기 때문입니다. `id`가 클수록 나중에 저장한 확인입니다.
3. `EvidenceResponse.from`: 산출물과 기여 항목은 하나씩 `DeliverableResponse.from`, `ContributionResponse.from`으로, 확인은 `EvidenceConfirmationResponse.from`으로 바꿉니다. 파트는 하나씩 `EvidenceReportPartResponse.from(part, 판 목록 전체)`로 바꿉니다.
4. `EvidenceReportPartResponse.from`: 판 목록 전체에는 그 조원의 다른 파트의 판도 섞여 있습니다. 판의 `getPart().getId()`가 이 파트의 `id`와 같은 것만 골라 `versions`에 담습니다. 판 목록이 최근 판부터이므로 고른 판도 최근 판부터입니다. 쓴 글이 없으면 `versions`는 빈 목록입니다.
5. 값을 바꾸지 않으므로 `@Transactional`은 붙이지 않습니다.
6. Controller: Service가 돌려준 `TeamMemberEvidence`를 `EvidenceResponse.from`으로 바꿔 돌려줍니다.

### 내보내는 것

`GET /teams/3/members/12/evidence` (처음 상태의 DB. 완료확인 안의 기록은 줄였습니다.)

```json
{
  "deliverables": [
    { "id": 3, "roleName": "백엔드", "fileName": "최종 보고서.txt", "fileSize": 44, "uploaderMemberId": 3,
      "uploaderName": "이서연", "uploadedAt": "2026-12-16T10:00:00", "deletedAt": null }
  ],
  "contributions": [
    { "id": 2, "title": "자료 취합", "assigneeMemberId": 3, "assigneeName": "이서연", "createdAt": "2026-12-16T10:00:00",
      "reportMemo": "자료를 모아 조 공유 폴더에 올렸습니다.", "reportedAt": "2026-12-16T10:00:00", "canceledAt": null }
  ],
  "receivedConfirmations": [
    { "id": 2, "deliverable": null, "contribution": { "id": 2, "title": "자료 취합" }, "confirmerMemberId": 4,
      "confirmerName": "박도윤", "confirmedAt": "2026-12-16T10:00:00", "canceledAt": null },
    { "id": 1, "deliverable": { "id": 3, "fileName": "최종 보고서.txt" }, "contribution": null, "confirmerMemberId": 2,
      "confirmerName": "김민준", "confirmedAt": "2026-12-16T10:00:00", "canceledAt": null }
  ],
  "givenConfirmations": [],
  "reportParts": []
}
```

### 정답 확인 (Postman)

평가 단계 1조(3번 조)의 조 참여 번호는 김민준 11, 이서연 12, 박도윤 13입니다. 처음 상태의 DB로 확인합니다(6주차 정답 확인의 첫 문단).

| token | 요청 | 와야 하는 것 |
|---|---|---|
| student01 (3번 조) | `GET /teams/3/members/12/evidence` | 200. 위 "내보내는 것"과 같음. 받은 확인은 박도윤의 것(id 2)이 앞 |
| student01 | `GET /teams/3/members/11/evidence` | 200. `givenConfirmations`에 최종 보고서.txt의 확인 하나. 나머지 목록은 `[]` |
| student02 | `GET /teams/3/members/12/evidence` | 200. 자기 기록도 볼 수 있음 |
| professor | `GET /teams/3/members/12/evidence` | 200 |
| professor | `GET /teams/1/members/2/evidence` | 200. 기록 단계여도 교수는 봄. `deliverables`에 API 명세.txt |
| student01 (1조) | `GET /teams/1/members/2/evidence` | 400 "근거 패널은 평가 단계에서 볼 수 있습니다" |
| student06 (2조) | `GET /teams/3/members/12/evidence` | 403 |
| student06 | `GET /teams/1/members/2/evidence` | 403. 기록 단계의 조여도 400이 아니라 403(권한 검사가 먼저) |
| student01 | `GET /teams/3/members/1/evidence` | 404. 1번은 1조의 조원 |
| student01 | `GET /teams/999/members/1/evidence` | 404 |
| student01 | `GET /teams/3/members/abc/evidence` | 400 |

**보고서 파트 확인**: 평가 단계의 조에는 보고서를 새로 만들 수 없습니다. 그래서 기록 단계의 1조와 교수 token으로 봅니다. 보고서 API는 팀 조장의 3주차 작업입니다.

1. student01이 `POST /teams/1/reports`로 보고서를 만들고, `POST /reports/{보고서}/parts`로 이서연(조 참여 번호 2)이 맡은 파트를 만듭니다.
2. student02가 `POST /report-parts/{파트}/versions`로 글을 두 번 저장합니다.
3. professor가 `GET /teams/1/members/2/evidence`를 부릅니다. `reportParts`에 그 파트 하나가 있고, `versions`에 판 두 개가 `versionNo` 2, 1 순서로 있어야 합니다.
4. 판에 `content` 칸이 없고, 파트에 판의 개수나 글자 수 칸이 없는지 봅니다.
5. professor가 `GET /teams/1/members/3/evidence`를 부르면 `reportParts`는 `[]`입니다. 박도윤은 파트를 맡지 않았습니다.

## 8주차 — 내 API 전체 점검

branch 예: `hojinjang/w8-check`. 새 API는 없습니다. 1~7주차에 만든 API 13개를 다시 부르고, 데모의 테스트 하나를 옮깁니다.

### 할 일 1 — api-draft와 하나씩 비교하기

먼저 DB를 처음 상태로 되돌립니다(`backend/README.md`의 "개발 데이터베이스를 처음부터 다시 만들기"). 그다음 각 주의 "정답 확인" 표를 처음부터 다시 따라 합니다. 응답마다 api-draft의 그 절과 아래를 비교합니다.

- 상태 코드와 오류의 `code`, `message`가 같은가
- 칸 이름이 글자 하나까지 같은가(`leader`와 `isLeader`, `memberId`와 `id`)
- 값이 없는 칸이 빠지지 않고 `null`로 나오는가
- 목록의 순서가 같은가(합류한 순서, 최근 것부터)
- 기록과 근거 응답에 건수, 합계, 점수 칸이 없는가

다른 곳을 찾으면 api-draft가 맞습니다. 내 코드를 고칩니다. api-draft가 틀렸다고 생각되면 고치지 말고 단체방에 올립니다.

### 할 일 2 — 권한이 없는 token으로 403 확인하기

| API | 403이 나와야 하는 token |
|---|---|
| `GET /teams/1`, `GET /teams/1/members` | student06 |
| `GET /teams/1/invite-code`, `POST /teams/1/invite-code` | student02, professor |
| `GET /teams/join/demo-team-1` | professor |
| `POST /teams/join`, body `{ "inviteCode": "demo-team-1" }` | professor |
| `POST /teams/1/members/2/role`, `PUT /teams/1/members/2/role` | student02, professor |
| `GET /teams/1/members/2/role-histories` | student06 |
| `PUT /teams/1/leader` | student01(1조 조장) |
| `GET /teams/1/leader-histories` | student06 |
| `GET /teams/1/records` | student06 |
| `GET /teams/3/members/12/evidence` | student06 |

token 없이 부르면 13개 모두 401인지도 봅니다. 할 일 1에서 1조의 초대 코드를 다시 발급했으면 `demo-team-1` 대신 지금 코드를 씁니다.

### 할 일 3 — 데모의 테스트 하나 옮기기

**옮길 테스트**: 데모 저장소의 `backend/src/test/java/com/footprint/backend/RoleChangeRuleTests.java`에 있는 `leaderChangesRoleAndHistoryRemains`

- 내 API 세 개(`PUT .../role`, `GET .../role-histories`, `GET /teams/{teamId}/members`)만 부릅니다. 다른 사람의 API가 없어도 돌아갑니다.
- 파일 이름이 `Role`로 시작해서 내 담당 파일입니다.

**만들 파일**: `backend/src/test/java/com/footprint/backend/RoleChangeRuleTests.java`. 데모 파일 전체를 복사하지 않습니다. 아래만 옮깁니다.

| 옮길 것 | 하는 일 |
|---|---|
| 클래스 위의 어노테이션 4개: `@SpringBootTest`, `@AutoConfigureMockMvc`, `@ActiveProfiles("test")`, `@Transactional` | 서버 전체를 테스트 설정으로 띄우고, 가짜 요청을 보낼 `MockMvc`를 준비합니다. `@Transactional`은 테스트가 끝나면 DB 변경을 되돌립니다. |
| 생성자 | `MockMvc`, `TeamRepository`, `TeamMemberRepository`를 받고 `new TestApi(mockMvc)`를 만듭니다. |
| `@BeforeEach findSeedTeam()` | 테스트마다 먼저 돌아서, 시작 데이터 1조에서 이서연의 역할 주소와 이력 주소를 만들어 둡니다. |
| `@Test leaderChangesRoleAndHistoryRemains()` | 역할을 두 번 바꾸고 이력 두 줄과 조원 목록을 확인합니다. |
| `private` 도우미 `memberPath`, `roleBody` | 주소와 요청 body 글자를 만듭니다. |

이미 있는 재료: `TestApi.java`가 footprint의 같은 폴더에 이미 있습니다. `login`, `put`, `get`, `expectError`를 씁니다. 고치지 않습니다.

**테스트 읽는 법**

| 코드에 보이는 것 | 뜻 |
|---|---|
| `api.login("student01@example.com")` | 로그인해서 token을 받습니다. Postman의 로그인과 같습니다. |
| `api.put(주소, token, body)` | Postman에서 PUT을 보내는 것과 같습니다. 서버를 켜지 않고 `MockMvc`가 요청을 흉내 냅니다. |
| `.andExpect(status().isOk())` | 상태가 200이어야 합니다. 아니면 테스트가 실패합니다. |
| `jsonPath("$.roleName").value("데이터")` | 응답 JSON의 `roleName`이 "데이터"여야 합니다. `$`는 응답 전체, `$[0]`은 목록의 첫 줄입니다. |
| `jsonPath("$", hasSize(2))` | 응답 목록이 두 줄이어야 합니다. |

**테스트 코드의 `@Autowired`**: 테스트 클래스는 JUnit이 만듭니다. 그래서 생성자로 부품을 받으려면 생성자에 `@Autowired`를 붙여야 합니다. 규약 B3은 `src/main`의 코드에 적용합니다. `harness/check.mjs`도 `src/test`는 검사하지 않습니다.

**주석**: 데모의 주석을 복사하지 않습니다. 클래스와 메서드 위의 주석은 내가 이해한 대로 내 말로 씁니다.

**돌리는 법**

1. Docker의 PostgreSQL과 MinIO가 켜져 있어야 합니다. 서버(`bootRun`)는 켜지 않아도 됩니다.
2. `backend` 폴더에서 `.\gradlew.bat test --tests RoleChangeRuleTests`(macOS는 `./gradlew test --tests RoleChangeRuleTests`)를 실행합니다.
3. `BUILD SUCCESSFUL`이 나오면 통과입니다.
4. 기대값 하나(예: `"백엔드"`)를 일부러 다른 글자로 바꾸고 다시 돌려 봅니다. 실패하고 무엇이 달랐는지 나오는지 봅니다. 확인한 뒤 되돌립니다.

테스트는 개발 DB가 아니라 `footprint_test` 스키마를 씁니다. 테스트가 끝나면 변경도 되돌립니다. 그래서 Postman으로 바꾼 개발 DB에는 영향이 없습니다.

시간이 남으면 같은 파일의 `historiesFollowTeamAccess`(이력의 403, 404, 401 확인)를 하나 더 옮깁니다.
