import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router'
import { getMe } from '../api/auth'
import { getDeliverables } from '../api/deliverables'
import { getTeam, getTeamMembers } from '../api/teams'
import DeliverableList from '../components/DeliverableList'
import DeliverableTimeList from '../components/DeliverableTimeList'
import PageError from '../components/PageError'
import PageLoading from '../components/PageLoading'
import TopBar from '../components/TopBar'

// 조의 산출물 화면입니다. 산출물 페이지에서 사용할 데이터와 화면 상태를 준비하는 역할을 합니다.
function DeliverablesPage() {
    const { teamId } = useParams()
    const location = useLocation()
    const [me, setMe] = useState(null)
    const [team, setTeam] = useState(null)
    const [members, setMembers] = useState([])
    const [deliverables, setDeliverables] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    // 목록 보기 방식입니다. 'role'은 역할별, 'time'은 시간순입니다.
    const [view, setView] = useState('role')
    // ?.: 값이 없으면 오류 없이 undefined 반환 ?? null : 왼쪽 값이 null 또는 undefined 이면 null 사용 (이전 화면에서 전달받은 selectedId가 있으면 사용하고, 없으면 null로 시작)
    // 오른쪽 상세에 연 산출물의 번호입니다. 조 홈의 최근 산출물에서 왔으면 그 파일을 바로 엽니다.
    const [selectedId, setSelectedId] = useState(location.state?.selectedId ?? null)

    useEffect(() => {
        Promise.all([getMe(), getTeam(teamId), getTeamMembers(teamId), getDeliverables(teamId)]) // 4개의 API 요청을 동시에 실행하고 모두 완료될 때까지 기다립니다.
            .then(([meData, teamData, membersData, deliverablesData]) => {  // 요청이 성공하면 데이터를 각각 State에 저장합니다.
                setMe(meData)
                setTeam(teamData)
                setMembers(membersData)
                setDeliverables(deliverablesData)
            })
            .catch((err) => setError(err.message)) // 요청 중 오류 발생하면 오류 메시지 저장합니다.
            .finally(() => setLoading(false))  // 성공이나 실패와 상관없이 로딩 종료
    }, [teamId])


    function handleSelect(deliverableId) {
        setSelectedId(deliverableId)
    }

    if (loading) return <PageLoading />  // 데이터를 불로오는 중이면 로딩이 나타납니다.
    if (error) return <PageError message={error} />  // 오류 발생하면 에러메세지 표시합니다.

    return (
        <>
            <TopBar crumbs={[team.assignmentTitle, team.name, '산출물']} />
            <div className="main-row">
                <main className="content">
                    <div className="page-head">
                        <h1>산출물</h1>
                        <div className="tabs">
                            {/* 버튼을 누르면 탭이 변경됩니다. */}
                            <button type="button" className={view === 'role' ? 'tab on' : 'tab'} onClick={() => setView('role')}>역할별</button>
                            <button type="button" className={view === 'time' ? 'tab on' : 'tab'} onClick={() => setView('time')}>시간순</button>
                        </div>
                    </div>
                    {deliverables.length === 0 && (  // 산출물이 하나도 없는지 확인
                        <section className="card empty">
                            <b>아직 올린 파일이 없습니다</b>
                            <p className="sub">역할이 정해진 조원이 올리면 여기에 나옵니다.</p>
                        </section>
                    )}
                    {deliverables.length > 0 && view === 'role' && (
                        <DeliverableList
                            deliverables={deliverables}
                            members={members}
                            uploadRoleName={null}
                            selectedId={selectedId}
                            onSelect={handleSelect}
                        />
                    )}
                    {/* 산출물이 있고 화면이 시간순이라면 산출물들의 목록과 함께 올린 시각이 보입니다. */}
                    {deliverables.length > 0 && view === 'time' && (
                        <DeliverableTimeList deliverables={deliverables} selectedId={selectedId} onSelect={handleSelect} />
                    )}
                </main>
            </div>
        </>
    )
}

export default DeliverablesPage
