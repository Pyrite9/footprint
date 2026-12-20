import { Link } from 'react-router'
import { ASSIGNMENT_PHASE_LABELS } from '../constants/assignmentPhases'
import { PHASE_PILLS } from '../format'


// 과제 목록을 받아서 화면에 출력해줌. 이때 과제목록이 없는경우 역할별로 안내문구를 보여준다.
function AssignmentList({ assignments = [], isProfessor }) {
  if (!assignments || assignments.length === 0) {
    return (
      <section className="card empty">
        <strong>아직 볼 수 있는 과제가 없습니다</strong>
        <p className="sub">
          {isProfessor
            ? '새 과제를 만들면 여기에 나옵니다.'
            : '조장이 보낸 초대 링크를 열면 그 조에 합류합니다.'}
        </p>
      </section>
    )
  }

  return (
    <div className="grid3">
      {assignments.map((assignment) => {
        const phaseLabel = ASSIGNMENT_PHASE_LABELS[assignment.phase] ?? assignment.phase
        const pillColor = PHASE_PILLS[assignment.phase] ?? ''

        return (
          <Link
            key={assignment.id}
            to={`/assignments/${assignment.id}`}
            className="acard"
          >
            <span className="row between">
              <strong>{assignment.title}</strong>
              <span className={`pill ${pillColor}`.trim()}>{phaseLabel}</span>
            </span>
            <span className="sub">
              {assignment.startDate} ~ {assignment.endDate}
            </span>
          </Link>
        )
      })}
    </div>
  )
}

export default AssignmentList