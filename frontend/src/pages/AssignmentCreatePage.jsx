import TopBar from '../components/TopBar'

// 새 과제를 만드는 화면입니다. 아직 껍데기입니다. 담당 조원이 3주차에 만듭니다.
function AssignmentCreatePage() {
    return (
        <>
            <TopBar crumbs={['내 과제', '새 과제']} />
            <main className="content">
                <div className="page-head">
                    <h1>새 과제</h1>
                </div>
            </main>
        </>
    )
}

export default AssignmentCreatePage
