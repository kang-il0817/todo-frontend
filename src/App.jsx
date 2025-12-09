import { useState, useEffect } from 'react'
import './App.css'

// 환경변수에서 API URL 가져오기 (없으면 프록시 경로 사용)
const API_BASE = import.meta.env.VITE_API_URL || '/api/todos'

function App() {
  const [todos, setTodos] = useState([])
  const [newTodo, setNewTodo] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // 할일 목록 조회
  const fetchTodos = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch(API_BASE)
      const result = await response.json()
      
      if (result.success) {
        setTodos(result.data)
      } else {
        setError(result.message)
      }
    } catch (err) {
      setError('서버에 연결할 수 없습니다')
    } finally {
      setLoading(false)
    }
  }

  // 할일 추가
  const addTodo = async (e) => {
    e.preventDefault()
    if (!newTodo.trim()) return

    try {
      setError(null)
      const response = await fetch(API_BASE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: newTodo.trim() }),
      })
      const result = await response.json()

      if (result.success) {
        setTodos([result.data, ...todos])
        setNewTodo('')
      } else {
        setError(result.message)
      }
    } catch (err) {
      setError('할일 추가에 실패했습니다')
    }
  }

  // 할일 수정
  const updateTodo = async (id) => {
    if (!editText.trim()) return

    try {
      setError(null)
      const response = await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: editText.trim() }),
      })
      const result = await response.json()

      if (result.success) {
        setTodos(todos.map(todo => 
          todo._id === id ? result.data : todo
        ))
        setEditingId(null)
        setEditText('')
      } else {
        setError(result.message)
      }
    } catch (err) {
      setError('할일 수정에 실패했습니다')
    }
  }

  // 할일 삭제
  const deleteTodo = async (id) => {
    try {
      setError(null)
      const response = await fetch(`${API_BASE}/${id}`, {
        method: 'DELETE',
      })
      const result = await response.json()

      if (result.success) {
        setTodos(todos.filter(todo => todo._id !== id))
      } else {
        setError(result.message)
      }
    } catch (err) {
      setError('할일 삭제에 실패했습니다')
    }
  }

  // 수정 모드 시작
  const startEditing = (todo) => {
    setEditingId(todo._id)
    setEditText(todo.title)
  }

  // 수정 취소
  const cancelEditing = () => {
    setEditingId(null)
    setEditText('')
  }

  // Enter 키로 수정 완료
  const handleEditKeyDown = (e, id) => {
    if (e.key === 'Enter') {
      updateTodo(id)
    } else if (e.key === 'Escape') {
      cancelEditing()
    }
  }

  useEffect(() => {
    fetchTodos()
  }, [])

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>Todo</h1>
          <p>오늘 할 일을 정리해보세요</p>
        </header>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <section className="input-section">
          <form onSubmit={addTodo} className="input-wrapper">
            <input
              type="text"
              placeholder="새로운 할일을 입력하세요..."
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
            />
            <button type="submit" className="btn-add" disabled={!newTodo.trim()}>
              추가
            </button>
          </form>
        </section>

        {loading ? (
          <div className="loading">
            <div className="loading-spinner"></div>
            <p>로딩 중...</p>
          </div>
        ) : todos.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <h3>할일이 없습니다</h3>
            <p>위에서 새로운 할일을 추가해보세요!</p>
          </div>
        ) : (
          <>
            <ul className="todo-list">
              {todos.map((todo, index) => (
                <li 
                  key={todo._id} 
                  className={`todo-item ${editingId === todo._id ? 'editing' : ''}`}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="todo-content">
                    {editingId === todo._id ? (
                      <input
                        type="text"
                        className="todo-edit-input"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        onKeyDown={(e) => handleEditKeyDown(e, todo._id)}
                        autoFocus
                      />
                    ) : (
                      <span className="todo-text">{todo.title}</span>
                    )}
                  </div>
                  <div className="todo-actions">
                    {editingId === todo._id ? (
                      <>
                        <button 
                          className="btn-icon btn-save"
                          onClick={() => updateTodo(todo._id)}
                          title="저장"
                        >
                          ✓
                        </button>
                        <button 
                          className="btn-icon btn-cancel"
                          onClick={cancelEditing}
                          title="취소"
                        >
                          ✕
                        </button>
                      </>
                    ) : (
                      <>
                        <button 
                          className="btn-icon btn-edit"
                          onClick={() => startEditing(todo)}
                          title="수정"
                        >
                          ✎
                        </button>
                        <button 
                          className="btn-icon btn-delete"
                          onClick={() => deleteTodo(todo._id)}
                          title="삭제"
                        >
                          🗑
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            
            <div className="stats">
              <div className="stat-item">
                <div className="stat-value">{todos.length}</div>
                <div className="stat-label">총 할일</div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default App

