import { Link } from 'react-router'
import Icon from './Icon'

// 조 홈의 "내가 할 수 있는 일"을 그립니다. 누르면 그 일을 하는 화면으로 갑니다. 데이터는 page에서 props로 받습니다.
// state: 옮겨 간 화면에 값을 넘깁니다. 받는 화면은 useLocation()으로 꺼내 그 줄을 바로 엽니다.
function TeamTodoList({ todos }) {  // todos라는 데이터를 전달받습니다. 이 데이터에는 내가 할 수 있는 일 목록이 들어있습니다.
    return (
        <section className='card pad'>
            <h2 className="title">내가 할 수 있는 일</h2>
            {todos.length === 0 && <p className="sub">지금 할 일은 없습니다.</p>}   {/* 항목이 0개라면 안내 문구를 표시합니다. */}
            {todos.length > 0 && (  // 할 일이 1개 이상이면 목록을 표시합니다.
                <div>
                    {todos.map((todo) => (  // map()을 사용해 배열에 있는 항목을 하나씩 꺼냅니다. todo는 반복할 때마다 하나의 할 일 데이터입니다.
                        <Link key={todo.text} to={todo.to} state={{ selectedId: todo.selectedId }} className="todo">
                            <span className='todo-text'>{todo.text}</span>
                            <Icon name="chevron" />
                        </Link>
                    ))}
                </div>
            )}
        </section>
    )
}

export default TeamTodoList