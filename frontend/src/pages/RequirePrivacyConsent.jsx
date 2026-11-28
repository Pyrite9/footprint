import { Outlet } from 'react-router'

// 개인정보 고지에 동의했는지 확인하는 문지기입니다. 아직 껍데기라서 확인하지 않고 안쪽 화면을 그대로 보여 줍니다. 담당 조원이 7주차에 만듭니다.
function RequirePrivacyConsent() {
    return <Outlet />
}

export default RequirePrivacyConsent
