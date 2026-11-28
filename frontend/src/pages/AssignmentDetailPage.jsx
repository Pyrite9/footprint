import TopBar from '../components/TopBar'

// 과제의 조 현황 화면입니다. 아직 껍데기입니다. 담당 조원이 2주차에 만듭니다.
function AssignmentDetailPage() {
    return (
        <>
            <TopBar crumbs={['조 현황']} />
            <main className="content">
                <div className="page-head">
                    <h1>조 현황</h1>
                </div>
            </main>
        </>
    )
}

export default AssignmentDetailPage
