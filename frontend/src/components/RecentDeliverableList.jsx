import { Link } from 'react-router'
import { formatShortDateTime, roleColorClass, sequenceOf } from '../format'

// 조 홈에 보여줄 산출물 개수입니다.
const RECENT_COUNT = 5

// 조 홈의 최근 산출물을 최신순으로 그립니다. 파일을 누르면 산출물 화면에서 그 파일의 상세가 열립니다. page에서 props로 받습니다.
function RecentDeliverableList({ teamId, deliverables }) {
    // id가 클수록 나중에 올린 것입니다. sort는 원본 배열을 바꾸므로 복사한 배열을 정렬합니다.
    const recent = [...deliverables].sort((a, b) => b.id - a.id).slice(0, RECENT_COUNT)

    return (
        <section className="card group">
            <header className="group-h">  {/*화면 위쪽 제목과 전체 산출물 페이지로 이동하는 링크를 표시합니다. */}
                <h2>최근 산출물</h2>
                {/* 현재 조의 ID를 이용해서 해당 조의 산출물 페이지로 이동하는 주소를 만듭니다. (teadId가 3이면 /teams/3/deliverables) */}
                <Link to={`/teams/${teamId}/deliverables`} className="btn">산출물 전체</Link>
            </header>
            {/*조건부 렌더링입니다. 산출물이 없으면 안내문구 표시 */}
            {recent.length === 0 && (  // 조건이 참이면 JSX를 화면에 표시
                <div className="empty">
                    <b>아직 올린 파일이 없습니다</b>
                    <p className="sub">역할이 정해진 조원이 올리면 여기에 나옵니다.</p>
                </div>
            )}
            {/*이번에는 산출물이 하나 이상 있을 때 실행됩니다. */}
            {recent.length > 0 && (
                <div className="scroll-x">
                    {/*map()은 배열의 각 요소를 하나씩 꺼내 만드는 배열 메서드
                    산출물이 5개면 map()이 5번 실행되어 각각의 산출물 정보를 화면에 출력합니다. */}
                    {recent.map((deliverable) => (
                        <div key={deliverable.id} className="tr body cols-recent">
                            <span className={`role ${roleColorClass(deliverable.roleName)}`}>
                                <span className='dot' />{deliverable.roleName} {sequenceOf(deliverables, deliverable)}번째
                            </span>
                            {/*파일명을 클릭하면 어떤 파일을 클릭했는지 기억해서 상세 화면을 엽니다. */}
                            <Link to={`/teams/${teamId}/deliverables`} state={{ selectedId: deliverable.id }} className='cell-btn'>
                                {/*삭제 여부를 확인합니다. */}
                                <span className={deliverable.deletedAt === null ? undefined : 'struck'}>{deliverable.fileName}</span>
                            </Link>
                            {/*각 산출물의 추가 정보를 출력합니다. (조원 이름, 업로드 날짜 및 시간) */}
                            <span>{deliverable.uploaderName}</span>
                            <span className='sub'>{formatShortDateTime(deliverable.uploadedAt)}</span>
                        </div>
                    ))}
                </div>
            )}
        </section>
    )
}

export default RecentDeliverableList