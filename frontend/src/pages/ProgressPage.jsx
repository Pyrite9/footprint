import TopBar from '../components/TopBar'

// 조의 진척 화면입니다. 아직 껍데기입니다. 팀 조장이 6주차에 데모에서 옮깁니다.
function ProgressPage() {
    return (
        <>
            <TopBar crumbs={['진척']} />
            <main className="content">
                <div className="page-head">
                    <h1>진척</h1>
                </div>
            </main>
        </>
    )
}

export default ProgressPage
