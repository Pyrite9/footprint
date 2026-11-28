import TopBar from '../components/TopBar'

// 동료평가를 입력하는 화면입니다. 아직 껍데기입니다. 담당 조원이 3주차부터 만듭니다.
function EvaluationPage() {
    return (
        <>
            <TopBar crumbs={['동료평가']} />
            <main className="content">
                <div className="page-head">
                    <h1>동료평가</h1>
                </div>
            </main>
        </>
    )
}

export default EvaluationPage
