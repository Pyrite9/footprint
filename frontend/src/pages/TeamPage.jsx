import TopBar from '../components/TopBar'

// 조의 첫 화면입니다. 아직 껍데기입니다. 담당 조원이 2주차에 만듭니다.
function TeamPage() {
    return (
        <>
            <TopBar crumbs={['조 홈']} />
            <main className="content">
                <div className="page-head">
                    <h1>조 홈</h1>
                </div>
            </main>
        </>
    )
}

export default TeamPage
