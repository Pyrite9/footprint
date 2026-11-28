import TopBar from '../components/TopBar'

// 내 과제 화면입니다. 아직 껍데기입니다. 담당 조원이 1주차에 만듭니다.
function HomePage() {
    return (
        <>
            <TopBar crumbs={['내 과제']} />
            <main className="content">
                <div className="page-head">
                    <h1>내 과제</h1>
                </div>
            </main>
        </>
    )
}

export default HomePage
