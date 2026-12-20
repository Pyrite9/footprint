import TopBar from '../components/TopBar'

// 조의 보고서 화면입니다. 아직 껍데기입니다. 팀 조장이 4주차에 데모에서 옮깁니다.
function ReportsPage() {
    return (
        <>
            <TopBar crumbs={['보고서']} />
            <main className="content">
                <div className="page-head">
                    <h1>보고서</h1>
                </div>
            </main>
        </>
    )
}

export default ReportsPage
