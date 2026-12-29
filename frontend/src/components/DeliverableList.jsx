import { formatFileSize, formatShortDateTime, roleColorClass, roleNamesOf, sequenceOf } from '../format'

// 부모 컴포넌트인 DeliberablePage에서 필요한 데이터와 함수를 전달받습니다.
function DeliverableList({ deliverables, members, uploadRoleName, selectedId, onSelect, onUpload }) {
    const roleNames = roleNamesOf(members, deliverables) // 조원 목록과 산출물 목록을 이용해서 표시할 역할 이름을 가져옵니다.

    return (
        <div className="groups">
            {roleNames.map((roleName) => {  // map() 사용하여 역할마다 하나씩 화면 영역을 만듭니다.
                const rows = deliverables.filter((deliverable) => deliverable.roleName === roleName)  // 현재 역할과 일치하는 산출물만 골라냅니다.
                const people = members.filter((member) => member.roleName === roleName).map((member) => member.name)  // 현재 역할을 맡은 조원들의 이름만 가져옵니다.

                return (
                    <section key={roleName} className={`card group ${roleColorClass(roleName)}`}>
                        <header className="group-h">
                            <div>
                                <h2><span className="dot" />{roleName}</h2>
                                <p>{people.length > 0 ? people.join(', ') : '지금 맡은 조원 없음'}</p>  {/*조원이 있으면 이름을 표시하고, 없으면 '지금 맡은 조원 없음'을 표시합니다. */}
                            </div>
                            {roleName === uploadRoleName && <button type="button" className="btn" onClick={onUpload}>파일 올리기</button>} {/* 파일을 올릴 수 있는 역할과 현재 역할이 같은 때만 버튼을 표시합니다. */}
                        </header>
                        {rows.length === 0 && <p className="sub group-empty">이 역할로 올린 파일이 아직 없습니다.</p>}

                        {/* 산출물이 존재하면 map()으로 하나씩 화면에 출력합니다. */}
                        {rows.length > 0 && (
                            <div className="scroll-x">
                                {rows.map((deliverable) => (
                                    <div key={deliverable.id} className={deliverable.id === selectedId ? 'tr body cols-group sel' : 'tr body cols-group'}>
                                        <span className="sub">{sequenceOf(deliverables, deliverable)}번째</span>   {/*산출물 순번 표시 */}
                                        <button type="button" className="cell-btn" onClick={() => onSelect(deliverable.id)}>  {/* 파일명을 클릭하면 산출물 ID를 부모에게 전달 */}
                                            <span className={deliverable.deletedAt === null ? undefined : 'struck'}>{deliverable.fileName}</span>
                                        </button>
                                        <span>{deliverable.uploaderName}</span>  {/* 파일을 올린 조원 이름 표시 */}
                                        <span className="sub">{formatShortDateTime(deliverable.uploadedAt)}</span> {/* 파일을 올린 날짜와 시간 표시 */}
                                        <span className="sub">{formatFileSize(deliverable.fileSize)}</span> {/*파일 크기 표시 */}
                                        <span>
                                            {deliverable.deletedAt !== null && <span className="pill gray">삭제됨</span>}  {/* 삭제된 파일에만 삭제 상태 표시 */}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )
            })}
        </div>
    )
}

export default DeliverableList
