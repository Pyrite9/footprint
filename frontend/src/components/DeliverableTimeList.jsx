import { formatFileSize, formatShortDateTime, roleColorClass, sequenceOf } from '../format'

// 조의 산출물 전체를 최신순 한 표로 그립니다. 줄의 파일 이름을 누르면 오른쪽 상세가 열립니다. 데이터와 동작은 page에서 props로 받습니다.
function DeliverableTimeList({ deliverables, selectedId, onSelect }) {
    // id가 클수록 나중에 올린 것입니다. sort는 원래 배열을 바꾸므로 복사한 배열을 정렬합니다.
    const rows = [...deliverables].sort((a, b) => b.id - a.id)

    // 산출물 목록의 각 열에 어떤 정보가 들어가는지 제목을 표시합니다.
    return (
        <section className="card scroll-x">
            <div className="tr th cols-time">
                <span>역할</span>
                <span>파일</span>
                <span>올린 사람</span>
                <span>올린 시각</span>
                <span>크기</span>
                <span>상태</span>
            </div>
            {rows.map((deliverable) => (  // map()을 사용해서 정렬된 산출물 배열을 하나씩 꺼내 화면에 표시합니다.
                <div key={deliverable.id} className={deliverable.id === selectedId ? 'tr body cols-time sel' : 'tr body cols-time'}>
                    <span className={`role ${roleColorClass(deliverable.roleName)}`}>
                        <span className="dot" />{deliverable.roleName} {sequenceOf(deliverables, deliverable)}번째
                    </span>

                    {/*파일명을 버튼으로 만들어 클릭할 수 있게 합니다.*/}
                    <button type="button" className="cell-btn" onClick={() => onSelect(deliverable.id)}>
                        <span className={deliverable.deletedAt === null ? undefined : 'struck'}>{deliverable.fileName}</span>
                    </button>

                    {/* 업로드한 사람, 업로드 시간, 파일 크기를 표시합니다. */}
                    <span>{deliverable.uploaderName}</span>
                    <span className="sub">{formatShortDateTime(deliverable.uploadedAt)}</span>
                    <span className="sub">{formatFileSize(deliverable.fileSize)}</span>
                    <span>
                        {deliverable.deletedAt !== null && <span className="pill gray">삭제됨</span>} {/*삭제된 산출물에만 "삭제됨" 이라는 표시를 보여줍니다. */}
                    </span>
                </div>
            ))}
        </section>
    )
}

export default DeliverableTimeList


