import { Link } from "react-router";

// 과제 상세 화면에서 볼 수 있는 조 목록을 카드 형태로 그려주는 컴포넌트입니다
// props로 받은 teams가 비어 있으면 안내 문구를 보여주고, 있으면 조별 카드를 보여줍니다
function TeamSummaryList({ teams }) {
  // props로 받은 teams 데이터가 없거나 조의 개수가 0개인 경우 보여줄 화면입니다
  if (!teams || teams.length === 0) {
    return (
      <section className="card empty">
        <strong>볼 수 있는 조가 없습니다</strong>
      </section>
    );
  }

  // teams 데이터가 1개 이상 있을 경우 보여줄 화면입니다
  return (
    <div className="grid3">
      {/* map() 함수로 teams 데이터를 하나씩 순회하며 조 한 개당 카드를 생성 */}
      {teams.map((team) => (
        <section key={team.id} className="card pad">
          <div className="row between">
            <h2 className="title">{team.name}</h2>
            <Link to={`/teams/${team.id}`} className="btn">
              기록 보기
            </Link>
          </div>
          <p className="sub">조장 {team.leaderName}</p>
        </section>
      ))}
    </div>
  );
}

export default TeamSummaryList;