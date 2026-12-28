# 발자국 (footprint)

조별과제 과정기록 & 평가지원 서비스입니다. 영진전문대학교 캡스톤디자인 3조 결(結)이 만듭니다.

이 저장소는 데모(`footprint-demo`)를 보고 조원이 파트를 나눠 새로 만드는 저장소입니다.
뼈대(설정, 공통 부품, 로그인, 데이터 구조)는 데모에서 옮겨 두었습니다.
각 화면과 API는 담당 조원이 주차 로드맵에 맞춰 만듭니다.

## 화면 지도

내가 만들 화면, 컴포넌트, API와 주마다 할 일은 화면 지도에 있습니다.

- 화면 지도: https://pyrite9.github.io/footprint-study/map/
- 화면 지도에서 내 이름을 누르면 내 할 일만 보입니다.
- 1~8주차에 만들 파일마다 무엇을 받아서 무엇을 내보내는지는 [입출력 카드](docs/cards/README.md)에 있습니다.

## 폴더

| 폴더 | 내용 |
|---|---|
| `frontend` | 화면입니다. React(JavaScript)로 만듭니다. |
| `backend` | 서버입니다. Spring Boot 3로 만듭니다. |
| `infra` | 데이터베이스(PostgreSQL)와 파일 저장소(MinIO)를 켜는 Docker 설정입니다. |
| `docs` | 규약, API 약속, 데이터 구조, 실행 안내입니다. |
| `harness` | 규약을 자동으로 검사하는 도구입니다. |

## 실행 방법

필요한 프로그램입니다.

- 화면: Node.js 24
- 서버: Java 21, Docker Desktop

### 1. 가짜 API로 화면 켜기

서버 없이 화면만 만들 때 씁니다. 터미널을 2개 엽니다. 둘 다 `frontend` 폴더에서 실행합니다.

첫 번째 터미널에서 가짜 API를 켭니다. 처음 한 번은 `npm install`을 먼저 실행합니다.

```powershell
cd frontend
npm install
npm run mock
```

두 번째 터미널에서 화면을 켭니다. 첫 줄은 화면이 가짜 API를 보게 하는 설정이고, 처음 한 번만 실행합니다.

```powershell
Set-Content -Path .env.local -Value "VITE_API_URL=http://localhost:3001" -Encoding ascii
npm run dev
```

- `npm install`이 끝날 때 `npm audit fix`를 실행하라는 경고가 나와도 실행하지 않습니다. `package-lock.json`이 바뀌어 검사에 걸립니다.
- macOS는 첫 줄 대신 `echo "VITE_API_URL=http://localhost:3001" > .env.local`을 실행합니다.
- 브라우저에서 http://localhost:5173 을 엽니다.
- 가짜 API를 쓰면 `frontend/db.json` 파일이 바뀝니다. PR을 올리기 전에 `git restore frontend/db.json`으로 되돌립니다.

### 2. Docker로 데이터베이스를 켜고 서버 켜기

서버를 만들 때 씁니다. 먼저 `infra` 폴더에서 데이터베이스와 파일 저장소를 켭니다.

```powershell
cd infra
docker compose up -d
```

다음으로 `backend` 폴더에서 서버를 켭니다. 서버는 끌 때까지 터미널을 차지합니다.

```powershell
cd ..\backend
.\gradlew.bat bootRun
```

- macOS는 `cd ../backend`와 `./gradlew bootRun`을 실행합니다.
- 서버 주소는 http://127.0.0.1:8080 입니다.
- 화면을 실제 서버에 연결하려면 `frontend/.env.local`을 지우고 `npm run dev`를 다시 켭니다.
- 자세한 내용은 [docs/getting-started.md](docs/getting-started.md), [backend/README.md](backend/README.md), [frontend/README.md](frontend/README.md)에 있습니다.

### 3. 시작 계정

가짜 API와 실제 서버 모두 같은 시작 계정이 들어 있습니다. 비밀번호는 모두 `pass1234`입니다.

| 이메일 | 이름 | 회원 유형 |
|---|---|---|
| professor@example.com | 이교수 | 교수 |
| student01@example.com | 김민준 | 학생 |
| student02@example.com | 이서연 | 학생 |

- 로그인 화면 아래의 "시작 계정으로 로그인 (개발·백업용)"을 펼쳐서 로그인합니다.
- 나머지 계정(student03 ~ student10)은 [backend/README.md](backend/README.md)의 "시작 계정"에 있습니다.

## 규약과 검사

- 처음 받기부터 PR까지: [docs/git-guide.md](docs/git-guide.md). 처음 시작하는 조원은 이 문서부터 읽습니다.
- 규약: [docs/conventions.md](docs/conventions.md)
- API 주소와 응답 모양: [docs/api-draft.md](docs/api-draft.md)
- PR을 올리기 전에 저장소 맨 위 폴더에서 아래 명령을 실행합니다. "규약 검사를 통과했습니다."가 나오면 PR을 올립니다.

```powershell
git fetch origin
node harness/check.mjs
```

- 화면을 만든 조원은 `npm run lint --prefix frontend`도 실행합니다. `error`가 적힌 줄이 없으면 통과입니다.
