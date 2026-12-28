import { useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router'
import { createAssignment } from '../api/assignments.js'
import Icon from '../components/Icon.jsx'
import TopBar from '../components/TopBar.jsx'

// 교수계정으로 로그인하면 새 과제를 추가할수있는 기능이 제공됩니다. 같은 학생을 2개 이상의 조의 조장으로 등록할 수 없고, 교수 계정으로 조장 등록 불가능합니다.
function AssignmentCreatePage() {
    const navigate = useNavigate()
    const { reloadLayout } = useOutletContext() ?? {}

    const [title, setTitle] = useState('')
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [leaderEmails, setLeaderEmails] = useState([''])
    const [reviewing, setReviewing] = useState(false)
    const [error, setError] = useState(null)
    const [submitting, setSubmitting] = useState(false)

    function handleEmailChange(index, value) {
        setLeaderEmails((prev) =>
            prev.map((email, idx) => (idx === index ? value : email))
        )
    }

    function handleAddTeam() {
        setLeaderEmails((prev) => [...prev, ''])
    }

    function handleRemoveTeam(index) {
        setLeaderEmails((prev) => prev.filter((_, idx) => idx !== index))
    }

    function handleReviewSubmit(event) {
        event.preventDefault()
        setError(null)
        setReviewing(true)
    }

    function handleRegister() {
        setError(null)
        setSubmitting(true)

        createAssignment({
            title,
            startDate: startDate || null,
            endDate: endDate || null,
            leaderEmails,
        })
            .then((created) => {
                if (typeof reloadLayout === 'function') {
                    reloadLayout()
                }
                navigate(`/assignments/${created.id}`)
            })
            .catch((err) => {
                setError(err?.message || '과제를 등록하지 못했습니다.')
                setReviewing(false)
                setSubmitting(false)
            })
    }

    return (
        <>
            <TopBar crumbs={['내 과제', '새 과제']} />
            {error && (
                <div className="errband" role="alert">
                    {error}
                </div>
            )}
            <main className="content">
                <div className="page-head">
                    <div>
                        <h1>새 과제</h1>
                        <p className="sub">과제, 조, 조장을 한 번에 저장합니다.</p>
                    </div>
                </div>

                {!reviewing ? (
                    <form className="card pad narrow" onSubmit={handleReviewSubmit}>
                        <label className="field">
                            <span>과제명</span>
                            <input
                                className="input"
                                type="text"
                                value={title}
                                onChange={(event) => setTitle(event.target.value)}
                            />
                        </label>

                        <div className="grid3">
                            <label className="field">
                                <span>시작일</span>
                                <input
                                    className="input"
                                    type="date"
                                    value={startDate}
                                    onChange={(event) => setStartDate(event.target.value)}
                                />
                            </label>
                            <label className="field">
                                <span>종료일</span>
                                <input
                                    className="input"
                                    type="date"
                                    value={endDate}
                                    onChange={(event) => setEndDate(event.target.value)}
                                />
                            </label>
                        </div>

                        <div className="sec">
                            <h3>조와 조장</h3>
                            <p className="sub small">조 이름은 순서대로 붙습니다.</p>
                        </div>

                        {leaderEmails.map((email, index) => (
                            <div key={index} className="team-row">
                                <b>{index + 1}조</b>
                                <input
                                    className="input"
                                    type="email"
                                    placeholder="조장 이메일"
                                    aria-label={`${index + 1}조 조장 이메일`}
                                    value={email}
                                    onChange={(event) =>
                                        handleEmailChange(index, event.target.value)
                                    }
                                />
                                {leaderEmails.length > 1 && (
                                    <button
                                        type="button"
                                        className="icon-btn"
                                        aria-label={`${index + 1}조 빼기`}
                                        onClick={() => handleRemoveTeam(index)}
                                    >
                                        <Icon name="close" />
                                    </button>
                                )}
                            </div>
                        ))}

                        <button
                            type="button"
                            className="add-row"
                            onClick={handleAddTeam}
                        >
                            + 조 추가
                        </button>

                        <div className="row">
                            <button type="submit" className="btn primary">
                                입력 내용 확인
                            </button>
                            <Link to="/" className="btn">
                                취소
                            </Link>
                        </div>
                    </form>
                ) : (
                    <section className="confirm narrow">
                        <h2>이 내용으로 등록할까요?</h2>
                        <p className="sub">
                            등록한 과제는 고치거나 지울 수 없습니다.
                        </p>
                        <dl className="props">
                            <dt>과제명</dt>
                            <dd>{title}</dd>
                            <dt>기간</dt>
                            <dd>
                                {startDate} ~ {endDate}
                            </dd>
                            {leaderEmails.map((email, index) => (
                                <div key={index} className="props-row">
                                    <dt>{index + 1}조</dt>
                                    <dd>조장 {email}</dd>
                                </div>
                            ))}
                        </dl>
                        <div className="row">
                            <button
                                type="button"
                                className="btn primary"
                                disabled={submitting}
                                onClick={handleRegister}
                            >
                                등록
                            </button>
                            <button
                                type="button"
                                className="btn"
                                disabled={submitting}
                                onClick={() => setReviewing(false)}
                            >
                                돌아가서 고치기
                            </button>
                        </div>
                    </section>
                )}
            </main>
        </>
    )
}

export default AssignmentCreatePage