# 저장소 작업 설명서

새 저장소(`github.com/Pyrite9/footprint`)를 받고, 내 branch를 만들고, PR을 올리는 순서를 적은 문서입니다.
모든 명령은 그대로 복사해서 씁니다. 순서를 바꾸지 않습니다.
명령을 실행한 뒤에는 "확인" 줄에 적힌 결과가 나왔는지 봅니다. 다른 결과가 나오면 다음 단계로 가지 않고 "4. 실수했을 때"를 봅니다.

- 명령은 Windows에서는 PowerShell, macOS에서는 터미널에 입력합니다. VS Code나 IntelliJ 안의 터미널에서 입력해도 같습니다.
- Git이 보여 주는 문장은 영어로 나옵니다. 이 문서에는 영어 문장을 그대로 적었습니다.

## 0. 이 문서에서 쓰는 말

| 말 | 뜻 |
|---|---|
| 저장소 | 코드를 모아 두는 곳입니다. GitHub에 있는 것이 원본입니다. |
| clone | GitHub의 저장소를 내 컴퓨터로 처음 받는 것입니다. 한 번만 합니다. |
| branch | 원본을 건드리지 않고 따로 작업하는 가지입니다. 일 하나에 branch 하나를 만듭니다. |
| commit | 바꾼 내용을 내 컴퓨터에 기록하는 것입니다. |
| push | 내 컴퓨터의 기록을 GitHub에 올리는 것입니다. |
| PR | 내 branch를 `main`에 합쳐 달라고 요청하는 것입니다. |
| merge | 팀 조장이 PR을 `main`에 합치는 것입니다. |

## 1. 처음 한 번만 하는 일

### 1-1. 프로그램이 있는지 확인합니다

아래 명령을 한 줄씩 실행합니다.

```powershell
git --version
node -v
java -version
docker --version
```

- 확인: `git version ...`, `v24...`, `21...`, `Docker version ...`이 나옵니다.
- 화면만 만드는 조원은 `git`과 `node`만 있으면 됩니다. 서버를 만드는 조원은 네 개 모두 필요합니다.
- 없는 프로그램이 있으면 단체방에 캡처를 올립니다.

### 1-2. Git에 내 이름과 이메일을 등록합니다

commit에 누가 썼는지 남기는 설정입니다. 학습 저장소(`footprint-study`)에서 이미 했으면 확인만 합니다.

```powershell
git config --global user.name "내 GitHub 아이디"
git config --global user.email "내 GitHub 계정의 이메일"
```

- 따옴표 안을 내 값으로 바꿉니다. 따옴표는 지우지 않습니다.
- 확인: `git config --global user.email`을 실행하면 내 이메일이 나옵니다.
- 이메일은 GitHub 계정에 등록된 이메일과 같아야 합니다. 다르면 GitHub에서 commit이 내 것으로 보이지 않습니다.

### 1-3. 저장소 초대를 수락합니다

1. 브라우저에서 GitHub에 내 계정으로 로그인합니다.
2. https://github.com/Pyrite9/footprint/invitations 를 엽니다.
3. "Accept invitation" 버튼을 누릅니다.

- 확인: https://github.com/Pyrite9/footprint 가 열리고, 위쪽에 "Code" 탭이 보입니다.
- 수락하지 않으면 5단계의 push가 `403` 또는 `Permission denied`로 실패합니다.
- 초대가 보이지 않으면 단체방에 내 GitHub 아이디를 적습니다.

### 1-4. 저장소를 내 컴퓨터로 받습니다 (clone)

먼저 저장소를 둘 폴더를 정합니다.

- 경로에 한글과 띄어쓰기가 없어야 합니다. Java와 Node.js 도구가 한글 경로에서 오류를 내는 일이 있습니다.
- 학습 저장소(`footprint-study`) 폴더 안에 받지 않습니다. 저장소 안에 저장소가 생기면 두 저장소가 모두 꼬입니다.
- 이 문서는 Windows는 `C:\dev`, macOS는 홈 폴더의 `dev`를 예로 씁니다.

Windows

```powershell
mkdir C:\dev
cd C:\dev
git clone https://github.com/Pyrite9/footprint.git
cd footprint
```

macOS

```bash
mkdir -p ~/dev
cd ~/dev
git clone https://github.com/Pyrite9/footprint.git
cd footprint
```

- `mkdir`에서 "already exists"가 나오면 폴더가 이미 있는 것입니다. 그대로 다음 줄을 실행합니다.
- GitHub 로그인 창이 뜨면 내 계정으로 로그인합니다.
- 확인: `git status`를 실행하면 `On branch main`과 `Your branch is up to date with 'origin/main'.`이 나옵니다.

### 1-5. 실행해 봅니다

저장소 맨 위의 `README.md`에서 "실행 방법"을 따라 합니다. 화면을 만드는 조원은 "가짜 API로 화면 켜기"만 하면 됩니다.

- 확인: http://localhost:5173 에서 시작 계정으로 로그인하면 "내 과제" 제목이 보입니다.
- 지금 화면은 껍데기입니다. 제목만 있는 것이 정상입니다.
- `npm install`이 끝날 때 `vulnerabilities`와 `npm audit fix`가 적힌 경고가 나와도 그대로 둡니다. `npm audit fix`는 실행하지 않습니다. 실행하면 팀 조장의 파일(`package-lock.json`)이 바뀌어 검사(C2)에 걸립니다.

## 2. 매주 작업 순서

일 하나(화면 하나 또는 API 하나)마다 아래 순서를 처음부터 끝까지 지킵니다.
모든 명령은 저장소 맨 위 폴더(`footprint`)에서 실행합니다. 지금 위치는 `pwd`로 확인합니다.

### 1단계. main을 최신으로 받습니다

```powershell
git switch main
git pull
```

- 확인: `Already up to date.` 또는 바뀐 파일 목록이 나옵니다.
- 다른 조원의 PR이 합쳐지면 `main`이 바뀝니다. 새 일을 시작할 때마다 반드시 이 단계부터 합니다.

### 2단계. 내 branch를 만듭니다

branch 이름은 `내 이름/w주차-할일`입니다. 앞부분은 아래 표의 이름만 씁니다. 검사 도구가 이 이름으로 담당을 알아냅니다.

| 조원 | branch 앞부분 | 예 |
|---|---|---|
| 윤장현 | `yoon` | `yoon/w1-home` |
| 김효민 | `hyomin` | `hyomin/w1-join` |
| 양원야 | `yangwenya` | `yangwenya/w1-targets` |
| 이종민 | `jongmin` | `jongmin/w1-list` |
| 장호진 | `hojinjang` | `hojinjang/w1-team` |

```powershell
git switch -c yoon/w1-home
```

- `yoon/w1-home` 자리에 내 branch 이름을 씁니다.
- 영어 소문자, 숫자, `-`만 씁니다. 한글, 대문자, 띄어쓰기, `_`는 쓰지 않습니다.
- 주차는 주차 로드맵의 주차입니다. 할일은 영어 낱말 한두 개로 짧게 씁니다.
- 확인: `git branch --show-current`를 실행하면 방금 만든 이름이 나옵니다.
- 반드시 1단계 다음에 만듭니다. 지난주 branch에 있는 채로 만들면 지난주 작업이 섞입니다.

### 3단계. 내 파일을 만듭니다

- 내 파일은 화면 지도에서 내 이름을 누르면 나옵니다. https://pyrite9.github.io/footprint-study/map/
- 1~8주차에 만들 파일마다 무엇을 받아서 무엇을 내보내는지는 [입출력 카드](cards/README.md)에 있습니다. 만들기 전에 내 카드를 먼저 읽습니다.
- 내 파일이 아닌 파일은 고치지 않습니다. 고쳐야 하면 단체방에 말합니다.
- 가짜 API를 쓰면 `frontend/db.json`이 저절로 바뀝니다. 이 파일은 4단계 전에 되돌립니다.

### 4단계. commit 합니다

작업 중간에도 자주 commit 합니다. 하루에 한 번 이상 합니다.

먼저 무엇이 바뀌었는지 봅니다.

```powershell
git status
```

- 확인: `modified:`와 `Untracked files:` 아래에 내 파일만 보여야 합니다.
- `frontend/db.json`이 보이면 `git restore frontend/db.json`으로 되돌립니다.
- 내 파일이 아닌 파일이 보이면 "4. 실수했을 때"의 4-4를 봅니다.

내 파일만 하나씩 이름을 적어서 담고 commit 합니다.

```powershell
git add frontend/src/pages/HomePage.jsx
git add frontend/src/components/AssignmentList.jsx
git commit -m "feat: show assignment list on home page"
```

- `git add .`이나 `git add -A`는 쓰지 않습니다. 바뀐 파일이 모두 담겨서 `db.json` 같은 파일이 함께 올라갑니다.
- Windows에서 `CRLF will be replaced by LF`가 적힌 warning이 나와도 정상입니다. 줄 끝 문자를 맞춘다는 알림입니다. 그대로 다음 줄을 실행합니다.
- commit 메시지는 `feat: 한 일` 또는 `fix: 고친 일` 모양으로 씁니다. 한국어로 써도 됩니다.
- 확인: `git status`를 다시 실행하면 `nothing to commit, working tree clean`이 나옵니다. 다른 파일이 남아 있으면 그 파일이 내 파일인지 다시 봅니다.

### 5단계. push 합니다

처음 push 할 때는 아래 명령을 씁니다. branch 이름은 내 이름으로 바꿉니다.

```powershell
git push -u origin yoon/w1-home
```

같은 branch에서 두 번째부터는 아래 명령만 씁니다.

```powershell
git push
```

- 확인: 마지막 줄에 `yoon/w1-home -> yoon/w1-home` 모양의 줄이 나옵니다.
- 작업 중간에도 push 합니다. 컴퓨터가 고장 나도 GitHub에 남습니다.

### 6단계. PR을 올리기 전에 검사합니다

```powershell
git restore frontend/db.json
git fetch origin
node harness/check.mjs
```

- 확인: `규약 검사를 통과했습니다.`가 나옵니다.
- 검사는 commit 한 내용만 봅니다. commit 하지 않은 파일은 남의 파일이라도 걸리지 않습니다. 그래서 검사 전에 `git status`가 `nothing to commit, working tree clean`인지 먼저 봅니다. 아니면 4단계부터 다시 합니다.
- 걸리면 규칙 번호, 파일, 줄 번호, 고치는 방법이 나옵니다. 고친 뒤 4단계(commit)와 5단계(push)를 하고 다시 검사합니다.
- 규칙의 뜻은 `docs/conventions.md`에 같은 번호로 있습니다.

화면을 만든 조원은 아래 명령도 실행합니다. 서버를 만든 조원은 하지 않아도 됩니다.

```powershell
npm run lint --prefix frontend
```

- 확인: `> eslint .` 아래에 `error`가 적힌 줄이 없으면 통과입니다.
- 걸리면 파일 이름, 줄 번호, 이유가 나옵니다. 예: `16:12  error  'me' is assigned a value but never used`는 16번 줄에서 `me`를 만들고 쓰지 않았다는 뜻입니다.
- 이 검사에 걸리면 PR의 `frontend` 검사도 빨간 X가 됩니다. 고친 뒤 4단계(commit)와 5단계(push)를 합니다.

### 7단계. PR을 만듭니다

1. https://github.com/Pyrite9/footprint 를 엽니다.
2. 노란 상자의 "Compare & pull request" 버튼을 누릅니다.
   - 노란 상자가 없으면 "Pull requests" 탭 → "New pull request"를 누릅니다. 왼쪽 `base`는 `main`, 오른쪽 `compare`는 내 branch를 고릅니다.
3. 제목은 `[1주차] 윤장현 HomePage` 모양으로 씁니다. 주차, 이름, 만든 것 순서입니다.
4. 본문에는 PR 양식이 미리 들어 있습니다. 칸을 모두 채웁니다. 끝낸 항목은 `- [ ]`를 `- [x]`로 바꿉니다.
5. "Create pull request" 버튼을 누릅니다.

- 확인: PR 화면 아래에 검사 3개(`conventions`, `backend`, `frontend`)가 돌고, 몇 분 뒤 모두 초록 체크가 됩니다.
- 빨간 X가 나오면 그 줄의 "Details"를 눌러 오류를 읽습니다. 고친 뒤 같은 branch에 commit과 push를 하면 검사가 다시 돕니다.
- 다 못 만들었어도 만든 부분까지 PR을 올립니다. "다 못 만든 부분과 막힌 점" 칸에 적습니다.

### 8단계. 고칠 점을 받으면 같은 branch에서 고칩니다

- 팀 조장이 PR에 댓글로 고칠 점을 적습니다.
- 같은 branch에서 고치고 4단계(commit), 5단계(push)를 합니다. PR에 자동으로 더해집니다.
- 새 PR을 만들지 않습니다.

### 9단계. PR이 합쳐지면 정리합니다

PR 화면에 보라색 "Merged"가 보이면 합쳐진 것입니다.

```powershell
git switch main
git pull
git branch -d yoon/w1-home
```

- 확인: `Deleted branch yoon/w1-home`이 나옵니다.
- `not fully merged`가 나오면 PR 화면에 "Merged"가 있는지 다시 봅니다. "Merged"가 맞으면 `git branch -D yoon/w1-home`으로 지웁니다. 팀 조장이 commit을 하나로 묶어서 합치면 이 문장이 나옵니다.
- GitHub에 있는 branch는 합쳐질 때 저절로 지워집니다.
- 합쳐진 branch에 다시 commit 하지 않습니다. 다음 일은 1단계부터 새 branch로 시작합니다.
- 지난 PR이 아직 합쳐지지 않았어도 다음 일은 1단계부터 시작합니다. 다음 일에 지난 PR의 코드가 꼭 필요하면 PR 댓글로 팀 조장에게 알립니다.

## 3. 하지 않는 것

| 하지 않는 것 | 이유 |
|---|---|
| GitHub 웹사이트에서 파일을 직접 고치기 | `아이디-patch-1` 같은 branch가 저절로 생깁니다. 이름 규칙(C1)에 걸리고 내 컴퓨터의 코드와 어긋납니다. |
| `main`에서 바로 작업하기 | `main`에는 push 할 수 없습니다. 작업이 막힙니다. |
| 한 branch를 여러 주 동안 쓰기 | PR 하나에는 화면 하나 또는 API 하나만 담습니다(C4). |
| `git add .`, `git add -A` | 내 파일이 아닌 파일까지 담깁니다. |
| `git push --force` | GitHub의 기록을 지웁니다. 되돌릴 수 없습니다. |
| 다른 사람의 branch에 commit 하거나 push 하기 | 그 사람의 작업을 덮어씁니다. |
| `.env.local`, 비밀번호, token 올리기 | 공개 저장소라 누구나 봅니다(C7). |

## 4. 실수했을 때

모르는 명령을 아무거나 실행하지 않습니다. 아래에 없는 일이 생기면 `git status`의 결과를 캡처해서 단체방에 올립니다.

### 4-1. main에서 파일을 고쳤습니다 (아직 commit 하지 않음)

branch를 지금 만들면 고친 내용이 그대로 새 branch로 옮겨 갑니다.

```powershell
git switch -c yoon/w1-home
```

- 확인: `git branch --show-current`가 새 branch 이름이고, `git status`에 고친 파일이 그대로 보입니다.

### 4-2. main에서 commit까지 했습니다

push 할 때 `protected branch` 또는 `GH006`이 나오면 이 경우입니다.

먼저 `git status`가 `nothing to commit, working tree clean`인지 봅니다. 아니면 4단계로 commit부터 합니다.
그다음 아래 네 줄을 순서대로 실행합니다.

```powershell
git switch -c yoon/w1-home
git switch main
git reset --hard origin/main
git switch yoon/w1-home
```

- 첫 줄이 내 commit을 새 branch로 가져갑니다. 셋째 줄이 내 컴퓨터의 `main`을 GitHub의 `main`과 같게 되돌립니다.
- 확인: `git log --oneline -3`에 내 commit이 보이고, `git branch --show-current`가 새 branch 이름입니다.
- 그다음 5단계(push)부터 이어서 합니다.

### 4-3. branch 이름을 잘못 지었습니다

검사에서 `[C1]`이 나오면 이 경우입니다.

아직 push 하지 않았으면 이름만 바꿉니다.

```powershell
git branch -m yoon/w1-home
```

이미 push 했으면 새 이름으로 다시 올리고 옛 이름을 GitHub에서 지웁니다.

```powershell
git branch -m yoon/w1-home
git push -u origin yoon/w1-home
git push origin --delete 옛이름
```

- `옛이름` 자리에 잘못 지은 이름을 씁니다.
- 옛 이름으로 PR을 이미 만들었으면 그 PR은 저절로 닫힙니다. 새 이름으로 PR을 다시 만듭니다.
- 확인: `git branch --show-current`가 새 이름이고, 검사에서 `[C1]`이 나오지 않습니다.

### 4-4. 내 파일이 아닌 파일을 고쳤습니다

검사에서 `[C2]`가 나오면 이 경우입니다. 그 파일을 `main`과 같게 되돌리고 commit 합니다.

```powershell
git restore --source=origin/main -- frontend/src/App.jsx
git add frontend/src/App.jsx
git commit -m "fix: restore file I do not own"
```

- `frontend/src/App.jsx` 자리에 검사가 알려 준 파일 경로를 씁니다.
- 내가 새로 만든 파일이라 `main`에 없으면 첫 줄이 그 파일을 지웁니다. 그대로 둘째 줄과 셋째 줄을 실행합니다.
- 첫 줄에서 `did not match any file`이 나오면 Git이 오래된 것입니다. 첫 줄과 둘째 줄 대신 `git rm 파일경로`를 실행하고 셋째 줄을 실행합니다.
- 그 파일을 꼭 고쳐야 했으면 단체방에 말합니다. 팀 조장이 고칩니다.

### 4-5. db.json이 바뀌었습니다

아직 commit 하지 않았으면 되돌리기만 합니다.

```powershell
git restore frontend/db.json
```

이미 commit 했으면 `main`과 같게 되돌린 뒤 commit 합니다.

```powershell
git restore --source=origin/main -- frontend/db.json
git add frontend/db.json
git commit -m "fix: restore db.json"
```

### 4-6. push 할 때 403 또는 Permission denied가 나옵니다

- 초대를 수락했는지 봅니다(1-3).
- 수락했는데도 나오면 이 컴퓨터에 다른 GitHub 계정이 기억되어 있는 것입니다.
  - Windows: 시작 메뉴에서 "자격 증명 관리자"를 엽니다. "Windows 자격 증명"에서 `git:https://github.com`을 찾아 제거합니다. 다시 push 하면 로그인 창이 뜹니다.
  - macOS: "키체인 접근"을 엽니다. `github.com`을 검색해 지웁니다. 다시 push 하면 로그인 창이 뜹니다.

### 4-7. conflict가 나왔습니다

- `git pull`에서 `CONFLICT`가 나오거나, PR 화면에 "This branch has conflicts"가 보이는 경우입니다.
- 내 파일만 고쳤다면 거의 생기지 않습니다. 생기면 직접 고치지 않고 화면을 캡처해서 단체방에 올립니다.

### 4-8. commit 메시지를 잘못 적었습니다

- 그대로 둡니다. 고치려고 기록을 바꾸면 `--force`가 필요해집니다.

## 5. 명령 한눈에 보기

| 할 일 | 명령 |
|---|---|
| main 최신으로 받기 | `git switch main` → `git pull` |
| branch 만들기 | `git switch -c 내이름/w주차-할일` |
| 지금 branch 보기 | `git branch --show-current` |
| 바뀐 파일 보기 | `git status` |
| 가짜 데이터 되돌리기 | `git restore frontend/db.json` |
| 파일 담기 | `git add 파일경로` |
| commit | `git commit -m "feat: 한 일"` |
| 처음 push | `git push -u origin 내이름/w주차-할일` |
| 다음 push | `git push` |
| 규약 검사 | `git fetch origin` → `node harness/check.mjs` |
| 화면 코드 검사 | `npm run lint --prefix frontend` |
| 합쳐진 뒤 정리 | `git switch main` → `git pull` → `git branch -d 내이름/w주차-할일` |
