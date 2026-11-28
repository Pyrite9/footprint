import TopBar from '../components/TopBar'

// 조원과 역할 화면입니다. 아직 껍데기입니다. 담당 조원이 4주차에 만듭니다.
function TeamMembersPage() {
    return (
        <>
            <TopBar crumbs={['조원과 역할']} />
            <main className="content">
                <div className="page-head">
                    <h1>조원과 역할</h1>
                </div>
            </main>
        </>
    )
}

export default TeamMembersPage
