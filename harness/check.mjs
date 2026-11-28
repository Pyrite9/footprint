#!/usr/bin/env node
// 발자국 규약 검사입니다. 저장소 맨 위 폴더에서 `node harness/check.mjs` 로 실행합니다.
// 외부 라이브러리를 쓰지 않습니다. Node.js만 있으면 됩니다.
// 규칙의 뜻과 고치는 방법은 docs/conventions.md 에 같은 번호로 적혀 있습니다.
//
// 옵션
//   --base <ref>     바뀐 파일을 이 기준과 비교합니다. 기본값은 origin/main 입니다.
//   --branch <name>  branch 이름을 직접 줍니다. 주지 않으면 지금 branch를 씁니다.
//   --no-owner       C1, C2(branch 이름과 내 파일만 고치기) 검사를 건너뜁니다.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { join, basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null }
const read = (p) => readFileSync(join(ROOT, p), 'utf8')
const json = (p) => JSON.parse(read(p))
const list = (dir, ext) => existsSync(join(ROOT, dir)) ? readdirSync(join(ROOT, dir)).filter((f) => f.endsWith(ext) && statSync(join(ROOT, dir, f)).isFile()).map((f) => `${dir}/${f}`) : []
const walk = (dir, ext, acc = []) => { if (!existsSync(join(ROOT, dir))) return acc; for (const f of readdirSync(join(ROOT, dir))) { const p = `${dir}/${f}`; if (statSync(join(ROOT, p)).isDirectory()) walk(p, ext, acc); else if (f.endsWith(ext)) acc.push(p) } return acc }
const git = (cmd) => { try { return execSync(`git ${cmd}`, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() } catch { return null } }
const lineOf = (text, index) => text.slice(0, index).split('\n').length
// 주석과 문자열을 지운 코드입니다. 주석 안의 낱말 때문에 잘못 걸리지 않게 합니다.
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:"'`])\/\/.*$/gm, (m, a) => a + ' '.repeat(m.length - a.length))

const problems = []
const fail = (rule, file, line, message, fix) => { if (!problems.some((p) => p.rule === rule && p.file === file && p.line === line && p.message === message)) problems.push({ rule, file, line, message, fix }) }

// ---------------------------------------------------------------- 공통
const owners = json('harness/owners.json').people
const FE = 'frontend/src', BE = 'backend/src/main/java/com/footprint/backend'

function ownerCanTouch(key, file) {
  const o = owners[key]
  if (!o) return false
  if (o.side === 'all') return true
  if (o.files) return o.files.includes(file)
  // 서버 담당: controller, service, dto 폴더와 테스트 폴더의 내 영역 파일만 고칩니다.
  const name = basename(file)
  const inArea = /^backend\/src\/main\/java\/com\/footprint\/backend\/(controller|service|dto)\//.test(file) || /^backend\/src\/test\/java\//.test(file)
  if (!inArea) return false
  if ((o.except || []).includes(name)) return false
  return (o.patterns || []).some((p) => new RegExp(p).test(name))
}

function checkOwnership() {
  const branch = opt('--branch') || process.env.GITHUB_HEAD_REF || git('rev-parse --abbrev-ref HEAD')
  if (!branch || branch === 'main' || branch === 'HEAD') return
  const key = branch.split('/')[0]
  const names = Object.keys(owners).join(', ')
  if (!owners[key] || !/^[a-z]+\/[a-z0-9][a-z0-9-]*$/.test(branch)) {
    fail('C1', '(branch)', 0, `branch 이름 "${branch}" 이 규칙과 다릅니다.`, `branch 이름을 "내 이름/w주차-할일" 로 만듭니다. 예: yoon/w1-home. 쓸 수 있는 이름: ${names}`)
    return
  }
  const base = opt('--base') || 'origin/main'
  const diff = git(`diff --name-only ${base}...HEAD`)
  if (diff === null) { console.log(`(알림) ${base} 와 비교할 수 없어서 C2 검사를 건너뜁니다. git fetch origin 을 먼저 실행하세요.`); return }
  for (const file of diff.split('\n').filter(Boolean)) {
    if (ownerCanTouch(key, file)) continue
    const who = Object.entries(owners).filter(([k, o]) => o.side !== 'all' && ownerCanTouch(k, file)).map(([, o]) => o.name)[0]
    const isNew = git(`cat-file -e ${base}:${file}`) === null
    const undo = `git restore --source=${base} -- ${file} → git add ${file} → git commit -m "fix: restore ${file}" 순서로 실행합니다.`
    const hint = file === 'frontend/db.json' ? `가짜 API를 쓰는 동안 바뀐 파일이 commit 되었습니다. docs/git-guide.md의 4-5대로 ${undo}`
      : isNew && !who ? `main에 없는 새 파일인데, 내 담당 목록(harness/owners.json)에 없는 자리입니다. 만들 자리를 내 카드에서 다시 봅니다. 이 파일을 지우려면 docs/git-guide.md의 4-4대로 ${undo}`
      : `${who ? `이 파일의 담당은 ${who}입니다.` : '팀 조장만 고치는 파일입니다.'} 고쳐야 하면 단체방에 말합니다. 실수로 바꿨으면 docs/git-guide.md의 4-4대로 ${undo}`
    fail('C2', file, 0, `${owners[key].name}의 파일이 아닌데 바뀌었습니다.`, hint)
  }
}

// ---------------------------------------------------------------- 프론트엔드
const BANNED_LIBS = ['axios', 'redux', 'react-redux', '@reduxjs/toolkit', 'zustand', 'recoil', 'jotai', '@tanstack/react-query', 'react-query', 'swr']
// 화면이 아니라 문지기 역할이라 데이터를 불러오는 컴포넌트입니다(데모와 같음).
const COMPONENT_MAY_FETCH = ['RequireLogin']

function cssClasses() {
  const css = stripComments(read(`${FE}/index.css`))
  return new Set([...css.matchAll(/\.(-?[_a-zA-Z][_a-zA-Z0-9-]*)/g)].map((m) => m[1]))
}

// className= 뒤의 값에서 class 이름 후보를 뽑습니다. 따옴표나 backtick 안의 글자만 봅니다.
function classNamesIn(src) {
  const out = []
  const re = /className=/g
  let m
  while ((m = re.exec(src))) {
    let i = m.index + m[0].length, value = ''
    if (src[i] === '"' || src[i] === "'") { const end = src.indexOf(src[i], i + 1); value = src.slice(i, end + 1) }
    else if (src[i] === '{') { let depth = 0, j = i; for (; j < src.length; j++) { if (src[j] === '{') depth++; else if (src[j] === '}' && --depth === 0) break } value = src.slice(i, j + 1) }
    // 비교에 쓴 글자(view === 'time')는 class 이름이 아니라서 뺍니다.
    value = value.replace(/[!=]==?\s*("[^"]*"|'[^']*')/g, ' ')
    const strings = [...value.matchAll(/"([^"]*)"|'([^']*)'|`([^`]*)`/g)].map((s) => (s[1] ?? s[2] ?? s[3]).replace(/\$\{[^}]*\}/g, ' '))
    for (const s of strings) for (const token of s.split(/\s+/).filter(Boolean)) if (/^-?[_a-zA-Z][_a-zA-Z0-9-]*$/.test(token)) out.push({ token, line: lineOf(src, m.index) })
  }
  return out
}

// 가장 비슷한 class 이름을 찾습니다. 글자 순서만 바뀐 이름(crad → card)을 먼저 고릅니다.
const letters = (w) => [...w].sort().join('')
const nearest = (word, set) => { let best = null, bestD = 3; for (const c of set) { if (Math.abs(c.length - word.length) > 2) continue; const d = distance(word, c) - (letters(c) === letters(word) ? 0.5 : 0); if (d < bestD) { best = c; bestD = d } } return best }
function distance(a, b) { const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) dp[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return dp[a.length][b.length] }

function checkFrontend() {
  if (!existsSync(join(ROOT, FE))) return
  const classes = cssClasses()
  const contracts = json('harness/contracts.json')
  const pages = list(`${FE}/pages`, '.jsx'), components = list(`${FE}/components`, '.jsx')
  for (const file of [...pages, ...components]) {
    const raw = read(file), src = stripComments(raw), name = basename(file, '.jsx')
    const isComponent = file.includes('/components/')

    // F1 컴포넌트는 props만 받습니다.
    if (isComponent && !COMPONENT_MAY_FETCH.includes(name)) {
      let m = /from\s+['"][^'"]*\/api\/[^'"]*['"]/.exec(src)
      if (m) fail('F1', file, lineOf(src, m.index), '컴포넌트가 api 폴더를 불러옵니다.', 'API는 page에서 부릅니다. 받은 데이터를 props로 컴포넌트에 넘깁니다.')
      m = /\buseState\s*\(/.exec(src)
      if (m) fail('F1', file, lineOf(src, m.index), '컴포넌트 안에 useState가 있습니다.', 'state는 page에 둡니다. 값과 값을 바꾸는 함수를 props로 받습니다.')
    }
    // F2 fetch는 src/api 안에서만 씁니다.
    for (const m of src.matchAll(/\bfetch\s*\(/g)) fail('F2', file, lineOf(src, m.index), 'fetch를 직접 부릅니다.', 'src/api 폴더에 있는 함수를 불러서 씁니다.')
    // F3 className은 index.css에 있는 이름만 씁니다.
    for (const { token, line } of classNamesIn(src)) {
      if (classes.has(token)) continue
      const near = nearest(token, classes)
      fail('F3', file, line, `className "${token}" 이 index.css에 없습니다.`, near ? `"${near}" 를 잘못 쓴 것인지 확인합니다. 데모 원본의 className을 그대로 씁니다.` : '데모 원본의 className을 그대로 씁니다. 새 모양이 필요하면 단체방에 말합니다.')
    }
    // F4 컴포넌트의 props 이름은 약속(harness/contracts.json)과 같습니다.
    if (isComponent && contracts[name]) {
      const m = new RegExp(`function\\s+${name}\\s*\\(\\s*(\\{([^}]*)\\})?\\s*\\)`).exec(src)
      if (!m) fail('F4', file, 1, `function ${name}( ... ) 을 찾지 못했습니다.`, `파일 이름과 같은 이름의 함수를 만들고 맨 아래에 export default ${name} 을 씁니다.`)
      else {
        const have = (m[2] || '').split(',').map((p) => p.trim().split(/[=:]/)[0].trim()).filter(Boolean)
        const want = contracts[name]
        const missing = want.filter((p) => !have.includes(p)), extra = have.filter((p) => !want.includes(p))
        if (missing.length || extra.length) fail('F4', file, lineOf(src, m.index), `props가 약속과 다릅니다.${missing.length ? ` 빠진 것: ${missing.join(', ')}.` : ''}${extra.length ? ` 약속에 없는 것: ${extra.join(', ')}.` : ''}`, `props는 { ${want.join(', ')} } 입니다. page와 컴포넌트를 다른 사람이 만들어도 맞물리게 하려는 약속입니다.`)
      }
    }
    // F5 함수 바로 위에 무엇을 하는지 주석을 씁니다.
    {
      const m = new RegExp(`^(export\\s+default\\s+)?function\\s+${name}\\b`, 'm').exec(raw)
      if (m) { const before = raw.slice(0, m.index).trimEnd().split('\n').pop() || ''; if (!/^\s*(\/\/|\*\/)/.test(before) || !/[가-힣]/.test(raw.slice(Math.max(0, m.index - 400), m.index))) fail('F5', file, lineOf(raw, m.index), `function ${name} 위에 한국어 주석이 없습니다.`, '이 화면이나 컴포넌트가 무엇을 하는지 내 말로 한두 문장 적습니다.') }
    }
    // F6 비동기는 .then 방식으로 씁니다.
    for (const m of src.matchAll(/\b(async\s+(function|\()|await\s)/g)) fail('F6', file, lineOf(src, m.index), 'async/await를 썼습니다.', '데모와 같은 .then( ... ).catch( ... ) 방식으로 씁니다. 모든 화면이 같은 방식이어야 서로의 코드를 읽을 수 있습니다.')
    // F7 쓰지 않기로 한 라이브러리입니다.
    for (const m of src.matchAll(/from\s+['"]([^'"./][^'"]*)['"]/g)) if (BANNED_LIBS.includes(m[1])) fail('F7', file, lineOf(src, m.index), `"${m[1]}" 는 쓰지 않기로 한 라이브러리입니다.`, 'state는 useState로, 서버 호출은 src/api의 함수로 합니다.')
    // F8 CSS 파일을 따로 불러오지 않습니다.
    for (const m of src.matchAll(/import\s+['"][^'"]+\.css['"]/g)) fail('F8', file, lineOf(src, m.index), 'CSS 파일을 불러옵니다.', '모양은 index.css 하나에만 있습니다. className으로 가져다 씁니다.')
  }
}

// ---------------------------------------------------------------- 백엔드
function checkBackend() {
  if (!existsSync(join(ROOT, BE))) return
  const DTO_NOT_RECORD = ['EvaluationCsv']
  for (const file of walk(BE, '.java')) {
    const raw = read(file), src = stripComments(raw), name = basename(file, '.java')
    const layer = file.slice(BE.length + 1).split('/')[0]
    const at = (re) => { const m = re.exec(src); return m ? lineOf(src, m.index) : 0 }

    // B1 Controller는 Service만 부릅니다.
    if (layer === 'controller' && /import\s+com\.footprint\.backend\.repository\./.test(src)) fail('B1', file, at(/import\s+com\.footprint\.backend\.repository\./), 'Controller가 Repository를 불러옵니다.', 'Controller는 Service를 부르고, Service가 Repository를 부릅니다.')
    // B2 Service는 Entity를 돌려줍니다. 응답 DTO로 바꾸는 일은 Controller가 합니다.
    if (layer === 'service' && /import\s+com\.footprint\.backend\.dto\.[A-Za-z]*Response\s*;/.test(src)) fail('B2', file, at(/import\s+com\.footprint\.backend\.dto\.[A-Za-z]*Response\s*;/), 'Service가 응답 DTO를 불러옵니다.', 'Service는 Entity를 돌려줍니다. Controller에서 XxxResponse.from(entity)로 바꿉니다.')
    if (layer === 'service' && /import\s+com\.footprint\.backend\.controller\./.test(src)) fail('B2', file, at(/import\s+com\.footprint\.backend\.controller\./), 'Service가 Controller를 불러옵니다.', '부르는 방향은 Controller → Service → Repository 한쪽입니다.')
    // B3 의존성은 생성자로 받습니다.
    if (/@Autowired\b/.test(src)) fail('B3', file, at(/@Autowired\b/), '@Autowired를 썼습니다.', '필드를 private final로 두고, 생성자를 직접 써서 받습니다.')
    if (/@(RequiredArgsConstructor|AllArgsConstructor|Data|Setter|Builder)\b/.test(src)) fail('B3', file, at(/@(RequiredArgsConstructor|AllArgsConstructor|Data|Setter|Builder)\b/), '쓰지 않기로 한 Lombok 어노테이션입니다.', 'Lombok은 Entity의 @Getter와 @NoArgsConstructor(access = AccessLevel.PROTECTED)까지만 씁니다.')
    // B4 오류는 정해진 예외 5개로만 알립니다.
    if ((layer === 'service' || layer === 'controller') && /throw\s+new\s+(IllegalArgumentException|RuntimeException)\s*\(/.test(src)) fail('B4', file, at(/throw\s+new\s+(IllegalArgumentException|RuntimeException)\s*\(/), '정해지지 않은 예외를 던집니다.', 'NotFoundException(404), InvalidInputException(400), ForbiddenException(403), DuplicateException(409), UnauthorizedException(401) 중에서 고릅니다.')
    // B5 DTO는 record로 만듭니다.
    if (layer === 'dto' && !DTO_NOT_RECORD.includes(name) && !/\brecord\s+[A-Z]/.test(src)) fail('B5', file, 1, 'DTO가 record가 아닙니다.', 'public record 이름( ... ) { } 모양으로 만듭니다.')
    // B6 쓰지 않기로 한 것입니다.
    if (/\bclass\s+\w+\s+extends\s+Base\w*/.test(src)) fail('B6', file, at(/\bclass\s+\w+\s+extends\s+Base\w*/), '공통 부모 클래스를 상속합니다.', 'BaseEntity 같은 공통 부모를 만들지 않습니다. 필드를 각 클래스에 직접 씁니다.')
    if (/import\s+(org\.mapstruct|com\.querydsl)\./.test(src)) fail('B6', file, at(/import\s+(org\.mapstruct|com\.querydsl)\./), 'MapStruct 또는 QueryDSL을 씁니다.', '쓰지 않기로 한 라이브러리입니다. DTO 변환은 from 메서드로, 조회는 Repository 메서드로 합니다.')
    if (/\b(ApiResponse|Result|CommonResponse)\s*</.test(src)) fail('B6', file, at(/\b(ApiResponse|Result|CommonResponse)\s*</), '응답을 감싸는 공통 클래스를 씁니다.', '성공 응답은 DTO를 그대로 돌려줍니다.')
    if ((layer === 'controller' || layer === 'service') && /@(PreAuthorize|Secured|RolesAllowed)\b/.test(src)) fail('B6', file, at(/@(PreAuthorize|Secured|RolesAllowed)\b/), '어노테이션으로 권한을 검사합니다.', '권한 검사는 Service 안에서 TeamAccessChecker의 메서드를 직접 부릅니다. 코드에 보이게 하려는 규칙입니다.')
    // B7 클래스 바로 위에 무엇을 하는지 주석을 씁니다.
    {
      const m = new RegExp(`^(public\\s+)?(final\\s+)?(class|record|interface|enum)\\s+${name}\\b`, 'm').exec(raw)
      if (m) { const head = raw.slice(0, m.index).split('\n').filter((l) => !/^\s*(@|$)/.test(l) && !/^\s*(import|package)\b/.test(l)); const last = head.pop() || ''; if (!/^\s*(\/\/|\*\/|\*)/.test(last) || !/[가-힣]/.test(raw.slice(Math.max(0, m.index - 600), m.index))) fail('B7', file, lineOf(raw, m.index), `${name} 위에 한국어 주석이 없습니다.`, '이 클래스가 무엇을 하는지 내 말로 한두 문장 적습니다.') }
    }
  }
}

// ---------------------------------------------------------------- 실행
if (!args.includes('--no-owner')) checkOwnership()
checkFrontend()
checkBackend()

if (!problems.length) { console.log('규약 검사를 통과했습니다.'); process.exit(0) }
problems.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line)
console.log(`규약 검사에서 ${problems.length}개가 걸렸습니다. 번호의 뜻은 docs/conventions.md 에 있습니다.\n`)
for (const p of problems) {
  console.log(`[${p.rule}] ${p.file}${p.line ? ':' + p.line : ''}`)
  console.log(`    문제: ${p.message}`)
  console.log(`    고치기: ${p.fix}\n`)
}
process.exit(1)
