import TopBar from '../components/TopBar'

// 내 알림 화면입니다. 아직 껍데기입니다. 팀 조장이 6주차에 데모에서 옮깁니다.
function NotificationsPage() {
    return (
        <>
            <TopBar crumbs={['알림']} />
            <main className="content">
                <div className="page-head">
                    <h1>알림</h1>
                </div>
            </main>
        </>
    )
}

export default NotificationsPage
