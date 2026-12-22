import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { getJoinPreview, joinTeam } from '../api/teams'

// 초대 링크(/join/:inviteCode)를 연 학생에게 어느 과제의 어느 조인지 먼저 보여 주고, 버튼을 눌러 합류하게 합니다. 성공하면 조 화면으로 갑니다.
// 화면을 열자마자 합류하지 않고 버튼을 누르게 합니다. 잘못 연 링크로 바로 합류되지 않게 하기 위해서입니다.
function JoinPage() {
    const { inviteCode } = useParams()

    const [preview, setPreview] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const [joinError, setJoinError] = useState(null)
    const [joining, setJoining] = useState(false)
    const navigate = useNavigate()

    // 초대 링크에 접속하면 서버에 미리보기 정보를 요청합니다.
    // 성공하면 preview에 정보 저장, 실패하면 error에 서버 메시지 저장합니다.

    useEffect(() => {
        let ignore = false
        getJoinPreview(inviteCode)
            .then((data) => {       // 미리보기 정보를 가져옵니다. 합류버튼 클릭
                if (ignore) return
                setPreview(data)
                setError(null)
                setJoinError(null)
            })
            .catch((err) => {   // 서버가 합류할 수 없다고 판단하면 오류를 보내고 catch가 실행됩니다.
                if (ignore) return
                setPreview(null)
                setError(err.message)
            })
            .finally(() => {
                if (!ignore) setLoading(false)  // 요청이 끝나면 loading을 false로 변경합니다.
            })
        return () => {
            ignore = true
        }
    }, [inviteCode])

    // 합류 버튼을  누르면 서버에 합류를 요청합니다.
    // 성공하면 해당 조 화면으로 이동하고, 실패하면 오류 메시지를 표시합니다.
    function handleJoin() {
        setJoinError(null)
        setJoining(true)
        joinTeam(inviteCode)
            .then((team) => navigate(`/teams/${team.id}`))  // 서버가 조 아이디인 1을 돌려주기 때문에 /teams/1로 이동
            .catch((err) => {
                setJoinError(err.message)

                setJoining(false)
            })
    }

    // 미리보기 정보를 불러오는 동안 화면을 표시합니다.
    if (loading) {
        return (
            <main className="join-page">
                <section className="card join-box" aria-busy="true">
                    <p className='sub'>초대 링크를 확인하는 중입니다.</p>
                </section>
            </main>
        )
    }

    // 미리보기 요청에 실패하면 오류 메시지와 메인 화면 이동 링크를 표시합니다.
    if (error) {
        return (
            <main className="join-page">
                <section className="card join-box" role="alert">
                    <h1>이 링크로 합류할 수 없습니다</h1> {/*h1: 항상 동일한 안내 문구 */}
                    <p className="err">{error}</p> {/* {error}: 서버가 보내 준 구체적인 실패 이유 */}
                    <div className='row'>
                        <Link to="/" className="btn">내 과제로 가기</Link>
                    </div>
                </section>
            </main>
        )
    }

    // 미리보기 요청에 성공하면 과제명, 조 이름, 조장 이름과 합류 버튼을 표시합니다.
    return (
        <main className="join-page">
            <section className='card join-box'>
                <div>
                    <h1>이 조에 합류할까요?</h1>
                    <p className='sub'>합류하면 이 과제에서 다른 조로 옮길 수 없습니다.</p>
                </div>
                <dl className='props'>
                    <dt>과제</dt>
                    <dd>{preview.assignmentTitle}</dd>
                    <dt>조</dt>
                    <dd>{preview.teamName}</dd>
                    <dt>조장</dt>
                    <dd>{preview.leaderName}</dd>
                </dl>
                {joinError && <p className="err" role="alert">{joinError}</p>}
                <div className="row">
                    <button type="button" className="btn primary" onClick={handleJoin} disabled={joining}>합류</button>
                    <Link to="/" className="btn">취소</Link>
                </div>
            </section>
        </main>
    )
}
export default JoinPage