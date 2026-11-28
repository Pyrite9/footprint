import TopBar from '../components/TopBar'

// 조의 전체 기록 화면입니다. 아직 껍데기입니다. 담당 조원이 6주차에 만듭니다.
function RecordsPage() {
    return (
        <>
            <TopBar crumbs={['전체 기록']} />
            <main className="content">
                <div className="page-head">
                    <h1>전체 기록</h1>
                </div>
            </main>
        </>
    )
}

export default RecordsPage
