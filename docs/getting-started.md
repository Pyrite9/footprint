# 실행 안내

- 발자국을 내 컴퓨터에서 켜는 방법, 켜기 전에 확인할 것, 비밀값을 모은 문서
- 맨 위 `README.md`의 "실행 방법"은 이 문서를 줄인 것임

## 실행 방법 두 가지

| | 언제 | 무엇이 필요한가 | 안내 |
|---|---|---|---|
| 가짜 API로 화면만 | 화면을 만들 때. 서버가 아직 없어도 됨 | Node.js 24 | `frontend/README.md`의 "A. 가짜 API로 실행" |
| 실제 서버로 | 서버를 만들 때, 화면을 실제 서버에 연결할 때 | Docker Desktop, Java 21, Node.js 24 | 아래 "실제 서버로 켜기" |

## 실제 서버로 켜기

- DB와 MinIO만 Docker로 켜고, 백엔드와 화면은 내 컴퓨터에서 실행함
  - DB·MinIO: `infra` 폴더에서 `docker compose up -d`
  - 백엔드: `backend/README.md`
  - 화면: `frontend/README.md`의 "B. 실제 백엔드로 실행"
- 화면: http://localhost:5173 — 주소는 `127.0.0.1`이 아니라 `localhost`로 열 것. 백엔드와 구글 로그인이 기본으로 이 주소만 허용함(바꾸려면 환경 변수 `CORS_ALLOWED_ORIGINS`)
- 백엔드: http://127.0.0.1:8080 — Postman과 상태 확인용. 화면은 개발 서버를 거쳐 `/api`로 부름
- MinIO 콘솔: http://localhost:9001 — 계정은 `infra/.env`(없으면 `infra/.env.example`의 기본값)
- 시작 계정과 시작 데이터: `backend/README.md`의 "시작 계정"부터. 비밀번호는 모두 `pass1234`
- 끄기: `infra` 폴더에서 `docker compose down`. 데이터는 volume에 남음

### 켜기 전에 확인할 것

- 학습 저장소(`footprint-study`)나 데모(`footprint-demo`)의 infra가 켜져 있으면 먼저 끌 것. 포트(5432, 9000, 9001)가 같음
- 데모의 백엔드(8080)와 화면 개발 서버(5173)도 끌 것. 같은 포트를 씀
- `infra/.env`는 없어도 됨. 없으면 `infra/.env.example`과 같은 기본값을 씀

### 비밀값

- 저장소에 들어 있는 비밀값은 모두 개발용 기본값(`change-me` 등)
- 접속 가능한 주소에 올릴 때는 `JWT_SECRET`, `POSTGRES_PASSWORD`, `MINIO_ROOT_PASSWORD`를 환경 변수로 반드시 바꿀 것
- 운영 설정(`SPRING_PROFILES_ACTIVE=prod`)으로 켜면 셋 중 하나라도 공개된 기본값이거나 비었을 때, 또는 `PROFESSOR_EMAILS`가 비었을 때 백엔드가 켜지지 않음. 로그에는 바꿔야 할 이름만 나오고 값은 나오지 않음. 켜는 법과 환경 변수 표는 `backend/README.md`의 "운영 설정으로 켜기"
- 환경 변수 없이 켜면 개발 설정이라 검사하지 않음. 조원은 할 일이 없음

## 서버를 다시 켜도 기록이 남음

- 테이블은 Flyway가 `backend/src/main/resources/db/migration`의 SQL 파일로 만들고, Hibernate는 Entity와 맞는지 확인만 함(`ddl-auto: validate`)
- 시작 데이터는 빈 데이터베이스에서 한 번만 들어감. 실행해 보는 사람은 준비 작업 없이 바로 흐름을 볼 수 있음
- 시작 데이터 상태로 돌아가는 방법은 `backend/README.md`의 "개발 데이터베이스를 처음부터 다시 만들기"
