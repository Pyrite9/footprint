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
