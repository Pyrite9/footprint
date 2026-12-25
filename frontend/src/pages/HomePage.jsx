import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { getMe } from "../api/auth"
import { getAssignments } from '../api/assignments'
import TopBar from '../components/TopBar'
import Icon from '../components/Icon'
import PageLoading from '../components/PageLoading'
import PageError from '../components/PageError'
import AssignmentList from '../components/AssignmentList'

// 로그인한 사용자 정보와 과제 목록을 불러와서 보여주는 컴포넌트입니다.
function HomePage() {
    const [me, setMe] = useState(null)
    const [assignments, setAssignments] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        Promise.all([getMe(), getAssignments()])

        .then(([meData, assignmentData]) => {
            setMe(meData)
            setAssignments(assignmentData)
        })

        .catch((err) => {
            setError(err.message)
        })

        .finally(() => {
            setLoading(false)
        })

    }, [])

    if (loading) {
        return <PageLoading />
    }

    if (error) {
        return <PageError message={error} />
    }

    const isProfessor = me?.memberType === 'PROFESSOR'


    return (
        <>
            <TopBar crumbs={['내 과제']} />
            <main className="content">
                <div className="page-head">
                    <h1>내 과제</h1>

                    {isProfessor && (
                        <Link to="/assignments/new" className="btn primary">
                            <Icon name="plus" />
                            새 과제
                        </Link>
                    )}

                </div>

                <AssignmentList assignments={assignments} isProfessor={isProfessor} />

            </main>
        </>
    )
}

export default HomePage
