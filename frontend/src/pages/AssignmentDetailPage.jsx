import { useEffect, useState } from 'react'
import { Navigate, useOutletContext, useParams } from 'react-router'
import { getMe } from '../api/auth.js'
import { getAssignment, startEvaluation } from '../api/assignments.js'
import ConfirmBox from '../components/ConfirmBox.jsx'
import PageError from '../components/PageError.jsx'
import PageLoading from '../components/PageLoading.jsx'
import TeamSummaryList from '../components/TeamSummaryList.jsx'
import TopBar from '../components/TopBar'

// 과제의 조 현황을 불러오고, 학생이면 조 화면으로 이동시키며, 교수에게는 평가 기능을 제공하는 화면입니다.
function AssignmentDetailPage() {   // 과제상세페이지를 그리는 컴포넌트를 정의한다
    const { assignmentId } = useParams() // 과제에 번호를 매기게 되는데 url에서 그 번호를 추출하기위한 ReactRouter 훅
    const { reloadLayout } = useOutletContext() ?? {}

    const [me, setMe] = useState(null)
    const [assignment, setAssignment] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [actionError, setActionError] = useState(null)
    const [confirming, setConfirming] = useState(false)
    const [starting, setStarting] = useState(false)

    useEffect(() => { 	    // 과제들 중 내가 처음 누른 과제 상세화면이 그려질때와 다른 과제 번호를 눌러서 화면이 바뀔때 해야할 기능들을 묶어주기위해서 사용한다.
        let active = true

        setLoading(true)        // 로딩중인 것을 표시하는 상태를 켠다
        setError(null)          // 새 요청전에 남아있을수 있는 에러 메시지를 null로 만들어준다

        Promise.all([getMe(), getAssignment(assignmentId)])
            .then(([meData, assignmentData]) => {
                if (!active) return
                setMe(meData)
                setAssignment(assignmentData)
            })
            .catch((err) => {
                if (!active) return
                setError(err?.message || '조 현황을 불러오지 못했습니다.')
            })
            .finally(() => {
                if (active) setLoading(false)
            })

        return () => {
            active = false
        }
    }, [assignmentId])

    function handleStartEvaluation() {
        setStarting(true)
        setActionError(null)

        startEvaluation(assignmentId)
            .then((updated) => {
                setAssignment((prev) =>
                    prev
                        ? {
                              ...prev,
                              phase: updated.phase,
                              evaluationStartedAt: updated.evaluationStartedAt,
                          }
                        : prev
                )
                setConfirming(false)
                if (typeof reloadLayout === 'function') {
                    reloadLayout()
                }
            })
            .catch((err) => {
                setActionError(err?.message || '평가 시작에 실패했습니다.')
            })
            .finally(() => {
                setStarting(false)
            })
    }

    if (loading) {
        return <PageLoading />
    }

    if (error) {
        return <PageError message={error} />
    }

    const teams = assignment?.teams ?? []

    if (me?.memberType !== 'PROFESSOR' && teams.length === 1) {
        return <Navigate to={`/teams/${teams[0].id}`} replace />
    }

    const canStartEvaluation =
        me?.memberType === 'PROFESSOR' &&
        assignment?.phase === 'RECORDING' &&
        !confirming

    return (
        <>
            <TopBar crumbs={[assignment?.title ?? '과제 제목', '조 현황']} />
            {actionError && (
                <div className="errband" role="alert">
                    {actionError}
                </div>
            )}
            <main className="content">
                {confirming && (
                    <ConfirmBox
                        title="평가를 시작할까요?"
                        body="조원이 동료평가를 입력할 수 있게 됩니다. 초대, 역할 지정·변경, 조장 교체, 산출물 올리기·삭제, 기여 항목 등록·보고·취소, 완료확인은 더 할 수 없고, 기록 단계로 되돌릴 수 없습니다."
                        okLabel="평가 시작"
                        okClass="primary"
                        busy={starting}
                        onOk={handleStartEvaluation}
                        onCancel={() => setConfirming(false)}
                    />
                )}
                <div className="page-head">
                    <div>
                        <h1>조 현황</h1>
                        <p>
                            {assignment?.title} · {assignment?.startDate} ~ {assignment?.endDate}
                        </p>
                    </div>
                    {canStartEvaluation && (
                        <button
                            type="button"
                            className="btn"
                            onClick={() => setConfirming(true)}
                        >
                            평가 시작
                        </button>
                    )}
                </div>
                <TeamSummaryList teams={teams} />
            </main>
        </>
    )
}

export default AssignmentDetailPage