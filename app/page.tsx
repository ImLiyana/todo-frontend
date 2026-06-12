'use client';

import { useEffect, useState, useRef } from 'react';

interface Task {
  id: number;
  title: string;
  completed: boolean;
}

type FilterType = 'all' | 'active' | 'completed';

const API_BASE = 'https://todo-backend-2-sh14.onrender.com';

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const clearError = () => setError(null);

  const loadTasks = async () => {
    setLoading(true);
    clearError();
    try {
      const res = await fetch(`${API_BASE}/tasks`);
      if (!res.ok) throw new Error(`Failed to load tasks (${res.status})`);
      const data: Task[] = await res.json();
      setTasks(data);
    } catch (err: any) {
      setError(err.message || 'Could not connect to server. Is it running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const addTask = async () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setInputError('Task title cannot be empty.');
      inputRef.current?.focus();
      return;
    }
    if (trimmed.length > 120) {
      setInputError('Title must be 120 characters or fewer.');
      return;
    }
    setInputError(null);
    setAdding(true);
    clearError();
    try {
      const res = await fetch(`${API_BASE}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: trimmed }),
      });
      if (!res.ok) throw new Error(`Could not add task (${res.status})`);
      setTitle('');
      await loadTasks();
    } catch (err: any) {
      setError(err.message || 'Failed to add task.');
    } finally {
      setAdding(false);
    }
  };

  const deleteTask = async (id: number) => {
    setActionLoading(id);
    clearError();
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Could not delete task (${res.status})`);
      await loadTasks();
    } catch (err: any) {
      setError(err.message || 'Failed to delete task.');
    } finally {
      setActionLoading(null);
    }
  };

  const toggleTask = async (id: number, completed: boolean) => {
    setActionLoading(id);
    clearError();
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !completed }),
      });
      if (!res.ok) throw new Error(`Could not update task (${res.status})`);
      await loadTasks();
    } catch (err: any) {
      setError(err.message || 'Failed to update task.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') addTask();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    if (inputError) setInputError(null);
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const completedCount = tasks.filter((t) => t.completed).length;
  const activeCount = tasks.length - completedCount;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          background: #0f1117;
          font-family: 'Inter', sans-serif;
          color: #e2e8f0;
          min-height: 100vh;
        }

        .app {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f1117 0%, #141824 100%);
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: 48px 16px 80px;
        }

        .card {
          width: 100%;
          max-width: 560px;
          background: #1a1f2e;
          border: 1px solid #252d40;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 24px 64px rgba(0,0,0,0.5);
        }

        /* Header */
        .header {
          padding: 32px 32px 24px;
          border-bottom: 1px solid #252d40;
          background: linear-gradient(180deg, #1e2438 0%, #1a1f2e 100%);
        }
        .header-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }
        .header-title {
          font-size: 22px;
          font-weight: 700;
          color: #f1f5f9;
          letter-spacing: -0.3px;
        }
        .header-title span {
          color: #6366f1;
        }
        .stats {
          display: flex;
          gap: 12px;
        }
        .stat {
          font-size: 12px;
          font-weight: 500;
          color: #64748b;
          background: #0f1117;
          border: 1px solid #252d40;
          border-radius: 20px;
          padding: 4px 10px;
        }
        .stat-count {
          color: #a5b4fc;
          font-weight: 600;
          margin-right: 3px;
        }

        /* Input area */
        .input-area {
          padding: 24px 32px 20px;
          border-bottom: 1px solid #252d40;
        }
        .input-row {
          display: flex;
          gap: 10px;
          align-items: stretch;
        }
        .input-wrap {
          flex: 1;
          position: relative;
        }
        .task-input {
          width: 100%;
          background: #0f1117;
          border: 1.5px solid #252d40;
          border-radius: 12px;
          padding: 12px 16px;
          font-size: 14px;
          font-family: 'Inter', sans-serif;
          color: #e2e8f0;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .task-input::placeholder { color: #3d4a63; }
        .task-input:focus {
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99,102,241,0.15);
        }
        .task-input.has-error {
          border-color: #f87171;
          box-shadow: 0 0 0 3px rgba(248,113,113,0.12);
        }
        .add-btn {
          background: #6366f1;
          color: #fff;
          border: none;
          border-radius: 12px;
          padding: 12px 20px;
          font-size: 14px;
          font-weight: 600;
          font-family: 'Inter', sans-serif;
          cursor: pointer;
          transition: background 0.15s, transform 0.1s, box-shadow 0.15s;
          display: flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
        }
        .add-btn:hover:not(:disabled) {
          background: #4f46e5;
          box-shadow: 0 4px 16px rgba(99,102,241,0.35);
        }
        .add-btn:active:not(:disabled) { transform: scale(0.97); }
        .add-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .input-error {
          margin-top: 8px;
          font-size: 12px;
          color: #f87171;
          display: flex;
          align-items: center;
          gap: 5px;
        }

        /* Error banner */
        .error-banner {
          margin: 16px 32px 0;
          background: rgba(248,113,113,0.08);
          border: 1px solid rgba(248,113,113,0.25);
          border-radius: 10px;
          padding: 10px 14px;
          font-size: 13px;
          color: #fca5a5;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .error-banner-msg { display: flex; align-items: center; gap: 7px; }
        .error-dismiss {
          background: none;
          border: none;
          color: #f87171;
          cursor: pointer;
          font-size: 16px;
          line-height: 1;
          opacity: 0.7;
          padding: 0;
        }
        .error-dismiss:hover { opacity: 1; }

        /* Filter tabs */
        .filters {
          display: flex;
          gap: 4px;
          padding: 16px 32px 0;
        }
        .filter-btn {
          background: none;
          border: none;
          font-family: 'Inter', sans-serif;
          font-size: 13px;
          font-weight: 500;
          color: #4a5568;
          cursor: pointer;
          padding: 6px 14px;
          border-radius: 8px;
          transition: background 0.15s, color 0.15s;
        }
        .filter-btn:hover { color: #a5b4fc; background: rgba(99,102,241,0.08); }
        .filter-btn.active {
          color: #a5b4fc;
          background: rgba(99,102,241,0.12);
          font-weight: 600;
        }

        /* Task list */
        .task-list-wrap {
          padding: 12px 32px 32px;
        }

        .empty-state {
          text-align: center;
          padding: 48px 0 20px;
          color: #3d4a63;
        }
        .empty-icon {
          font-size: 40px;
          margin-bottom: 12px;
          opacity: 0.5;
        }
        .empty-msg {
          font-size: 14px;
          font-weight: 500;
          color: #4a5568;
        }
        .empty-sub {
          font-size: 12px;
          color: #2d3748;
          margin-top: 4px;
        }

        .task-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px 14px;
          border-radius: 12px;
          transition: background 0.15s;
          border: 1px solid transparent;
          margin-bottom: 6px;
        }
        .task-item:last-child { margin-bottom: 0; }
        .task-item:hover { background: #0f1117; border-color: #252d40; }
        .task-item.is-loading { opacity: 0.5; pointer-events: none; }

        .checkbox {
          width: 20px;
          height: 20px;
          border-radius: 6px;
          border: 1.5px solid #3d4a63;
          background: transparent;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.15s;
          flex-shrink: 0;
        }
        .checkbox:hover { border-color: #6366f1; background: rgba(99,102,241,0.1); }
        .checkbox.checked {
          background: #6366f1;
          border-color: #6366f1;
        }
        .checkmark {
          color: white;
          font-size: 11px;
          font-weight: 700;
          line-height: 1;
        }

        .task-title {
          flex: 1;
          font-size: 14px;
          color: #cbd5e1;
          font-weight: 450;
          line-height: 1.4;
          transition: color 0.2s;
          word-break: break-word;
        }
        .task-title.done {
          text-decoration: line-through;
          color: #3d4a63;
        }

        .delete-btn {
          background: none;
          border: none;
          color: #3d4a63;
          cursor: pointer;
          font-size: 15px;
          padding: 4px 6px;
          border-radius: 6px;
          transition: color 0.15s, background 0.15s;
          opacity: 0;
          flex-shrink: 0;
        }
        .task-item:hover .delete-btn { opacity: 1; }
        .delete-btn:hover { color: #f87171; background: rgba(248,113,113,0.1); }

        /* Loading skeleton */
        .skeleton-list { padding: 12px 32px 32px; }
        .skeleton-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px 14px;
          margin-bottom: 6px;
        }
        .skeleton {
          background: linear-gradient(90deg, #1e2438 25%, #252d40 50%, #1e2438 75%);
          background-size: 200% 100%;
          animation: shimmer 1.4s infinite;
          border-radius: 6px;
        }
        .sk-circle { width: 20px; height: 20px; border-radius: 6px; flex-shrink: 0; }
        .sk-line { height: 14px; flex: 1; }
        .sk-short { width: 60px; height: 14px; }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        /* Spinner */
        .spinner {
          width: 14px; height: 14px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Footer */
        .list-footer {
          padding: 0 32px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .footer-count {
          font-size: 12px;
          color: #3d4a63;
        }
        .clear-btn {
          font-size: 12px;
          color: #4a5568;
          background: none;
          border: none;
          cursor: pointer;
          font-family: 'Inter', sans-serif;
          padding: 4px 8px;
          border-radius: 6px;
          transition: color 0.15s, background 0.15s;
        }
        .clear-btn:hover { color: #f87171; background: rgba(248,113,113,0.08); }
        .clear-btn:disabled { opacity: 0.3; cursor: not-allowed; }

        @media (max-width: 480px) {
          .app { padding: 24px 12px 60px; }
          .header, .input-area { padding-left: 20px; padding-right: 20px; }
          .filters { padding-left: 20px; padding-right: 20px; }
          .task-list-wrap { padding-left: 20px; padding-right: 20px; }
          .list-footer { padding-left: 20px; padding-right: 20px; }
          .delete-btn { opacity: 1; }
        }
      `}</style>

      <div className="app">
        <div className="card">

          {/* Header */}
          <div className="header">
            <div className="header-top">
              <h1 className="header-title">My <span>Tasks</span></h1>
              <div className="stats">
                <span className="stat"><span className="stat-count">{activeCount}</span>active</span>
                <span className="stat"><span className="stat-count">{completedCount}</span>done</span>
              </div>
            </div>
          </div>

          {/* Input */}
          <div className="input-area">
            <div className="input-row">
              <div className="input-wrap">
                <input
                  ref={inputRef}
                  className={`task-input${inputError ? ' has-error' : ''}`}
                  value={title}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Add a new task… press Enter to save"
                  maxLength={120}
                  disabled={adding}
                  aria-label="New task title"
                />
              </div>
              <button
                className="add-btn"
                onClick={addTask}
                disabled={adding}
                aria-label="Add task"
              >
                {adding ? <span className="spinner" /> : <>+ Add</>}
              </button>
            </div>
            {inputError && (
              <p className="input-error" role="alert">
                ⚠ {inputError}
              </p>
            )}
          </div>

          {/* Server error banner */}
          {error && (
            <div className="error-banner" role="alert">
              <span className="error-banner-msg">⚠ {error}</span>
              <button className="error-dismiss" onClick={clearError} aria-label="Dismiss error">✕</button>
            </div>
          )}

          {/* Filter tabs */}
          <div className="filters" role="tablist">
            {(['all', 'active', 'completed'] as FilterType[]).map((f) => (
              <button
                key={f}
                className={`filter-btn${filter === f ? ' active' : ''}`}
                onClick={() => setFilter(f)}
                role="tab"
                aria-selected={filter === f}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          {/* Task list */}
          {loading ? (
            <div className="skeleton-list">
              {[80, 60, 70].map((w, i) => (
                <div className="skeleton-item" key={i}>
                  <div className="skeleton sk-circle" />
                  <div className="skeleton sk-line" style={{ width: `${w}%` }} />
                  <div className="skeleton sk-short" />
                </div>
              ))}
            </div>
          ) : (
            <div className="task-list-wrap" role="list">
              {filteredTasks.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    {filter === 'completed' ? '🎯' : filter === 'active' ? '✨' : '📋'}
                  </div>
                  <p className="empty-msg">
                    {filter === 'completed' ? 'Nothing completed yet' : filter === 'active' ? 'All caught up!' : 'No tasks yet'}
                  </p>
                  <p className="empty-sub">
                    {filter === 'all' ? 'Add your first task above.' : ''}
                  </p>
                </div>
              ) : (
                filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`task-item${actionLoading === task.id ? ' is-loading' : ''}`}
                    role="listitem"
                  >
                    <button
                      className={`checkbox${task.completed ? ' checked' : ''}`}
                      onClick={() => toggleTask(task.id, task.completed)}
                      aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                    >
                      {task.completed && <span className="checkmark">✓</span>}
                    </button>

                    <span className={`task-title${task.completed ? ' done' : ''}`}>
                      {task.title}
                    </span>

                    <button
                      className="delete-btn"
                      onClick={() => deleteTask(task.id)}
                      aria-label={`Delete "${task.title}"`}
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Footer */}
          {tasks.length > 0 && (
            <div className="list-footer">
              <span className="footer-count">
                {activeCount} task{activeCount !== 1 ? 's' : ''} remaining
              </span>
              <button
                className="clear-btn"
                onClick={async () => {
                  const completed = tasks.filter((t) => t.completed);
                  for (const t of completed) await deleteTask(t.id);
                }}
                disabled={completedCount === 0 || actionLoading !== null}
              >
                Clear completed
              </button>
            </div>
          )}

        </div>
      </div>
    </>
  );
}
