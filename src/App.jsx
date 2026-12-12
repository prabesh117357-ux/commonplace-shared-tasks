import { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';

const filters = [
  { key: 'all', label: 'Everything' },
  { key: 'open', label: 'To do' },
  { key: 'done', label: 'Finished' },
];

async function request(url, options) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  const result = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(result?.message || 'Could not complete that request');
  return result;
}

function dateLabel(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadTasks = useCallback(async () => {
    setError('');
    setLoading(true);
    try { setTasks(await request('/api/tasks')); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const visibleTasks = useMemo(() => tasks.filter((task) => {
    if (filter === 'open') return !task.isCompleted;
    if (filter === 'done') return task.isCompleted;
    return true;
  }), [filter, tasks]);
  const remaining = tasks.filter((task) => !task.isCompleted).length;

  async function addTask(event) {
    event.preventDefault();
    if (!title.trim()) { setError('Give this task a name first.'); return; }
    setSaving(true);
    setError('');
    try {
      await request('/api/tasks', { method: 'POST', body: JSON.stringify({ title: title.trim(), description: description.trim(), ...(dueDate ? { dueDate } : {}) }) });
      setTitle(''); setDescription(''); setDueDate('');
      await loadTasks();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function toggleTask(task) {
    setError('');
    try {
      const updated = await request(`/api/tasks/${task._id}`, { method: 'PATCH', body: JSON.stringify({ isCompleted: !task.isCompleted }) });
      setTasks((current) => current.map((item) => item._id === updated._id ? updated : item));
    } catch (err) { setError(err.message); }
  }

  async function removeTask(task) {
    setError('');
    try {
      await request(`/api/tasks/${task._id}`, { method: 'DELETE' });
      setTasks((current) => current.filter((item) => item._id !== task._id));
    } catch (err) { setError(err.message); }
  }

  return <div className="page-shell">
    <header className="topbar">
      <a className="brand" href="#top" aria-label="Commonplace home"><span className="brand-mark">c.</span><span>common<span className="brand-light">place</span></span></a>
      <nav className="navigation" aria-label="Main navigation"><a className="nav-link active" href="#tasks">The list</a><a className="nav-link" href="#about">A little note</a></nav>
      <span className="workspace-label"><span className="presence-dot"/> SHARED SPACE</span>
    </header>

    <main id="top">
      <section className="hero page-width">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot"/> LITTLE THINGS, DONE TOGETHER</div>
          <h1>Make room for<br/>what’s <em>next.</em></h1>
          <p className="hero-description">A shared place for the things you mean to get done. Add a task, pick it up together, and keep moving.</p>
          <a className="button button-dark" href="#tasks">See what’s on the list <span>↓</span></a>
          <div className="community-note"><span className="note-spark">✳</span><span>One small step at a time.</span></div>
        </div>
        <div className="hero-art" aria-label="A quiet desk with a notebook and plant">
          <div className="art-label label-top">A GOOD PLACE TO BEGIN <span>✳</span></div>
          <div className="art-sun"/><div className="art-shelf"/><div className="art-pot"><i/><i/><i/><b/></div>
          <div className="notebook"><div className="notebook-line"/><div className="notebook-line"/><div className="notebook-line short"/><span>today<br/><em>is enough.</em></span></div>
          <span className="art-star star-one">✳</span><span className="art-star star-two">✦</span>
          <div className="art-label label-bottom">MAKE A LITTLE PROGRESS</div>
        </div>
      </section>

      <section className="task-section" id="tasks">
        <div className="task-content page-width">
          <div className="section-heading"><div><span className="section-kicker">THE SHARED LIST</span><h2>What are we <em>working on?</em></h2></div><div className="task-count"><strong>{String(remaining).padStart(2, '0')}</strong><span>LEFT TO<br/>DO</span></div></div>
          <div className="task-layout">
            <div className="task-list-panel">
              <div className="list-toolbar"><div className="filter-tabs" role="tablist" aria-label="Filter tasks">{filters.map((item) => <button key={item.key} className={`filter-tab ${filter === item.key ? 'selected' : ''}`} onClick={() => setFilter(item.key)} role="tab" aria-selected={filter === item.key}>{item.label}<span>{item.key === 'all' ? tasks.length : tasks.filter((task) => item.key === 'open' ? !task.isCompleted : task.isCompleted).length}</span></button>)}</div><button className="refresh-button" onClick={loadTasks} aria-label="Refresh tasks" title="Refresh">↻</button></div>
              {error && <div className="error-message" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss">×</button></div>}
              <div className="task-list" aria-live="polite">
                {loading ? <p className="empty-state">Gathering the list…</p> : visibleTasks.length ? visibleTasks.map((task, index) => <article className={`task-row ${task.isCompleted ? 'is-done' : ''}`} key={task._id}>
                  <button className="check-button" onClick={() => toggleTask(task)} aria-label={task.isCompleted ? `Mark ${task.title} as to do` : `Complete ${task.title}`} aria-pressed={task.isCompleted}>{task.isCompleted ? '✓' : ''}</button>
                  <span className="row-index">{String(index + 1).padStart(2, '0')}</span>
                  <div className="task-copy"><strong>{task.title}</strong>{task.description && <span>{task.description}</span>}</div>
                  {task.dueDate && <span className="due-date">{dateLabel(task.dueDate)}</span>}
                  <button className="delete-button" onClick={() => removeTask(task)} aria-label={`Delete ${task.title}`} title="Delete task">×</button>
                </article>) : <div className="empty-state"><span className="empty-mark">✳</span><strong>{filter === 'done' ? 'Nothing finished just yet.' : filter === 'open' ? 'You’re all caught up.' : 'A little space to begin.'}</strong><span>{filter === 'all' ? 'Add your first task over there.' : 'Try another view, or add something new.'}</span></div>}
              </div>
              <div className="list-footer"><span>Tasks are saved as you go.</span><span>{tasks.length} {tasks.length === 1 ? 'item' : 'items'} in this space</span></div>
            </div>
            <form className="add-card" onSubmit={addTask}>
              <div className="form-heading"><span className="list-label">ADD TO THE LIST</span><span className="form-star">✳</span></div>
              <label htmlFor="task-title">What needs doing?</label>
              <input id="task-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={100} required placeholder="A small thing to start…" />
              <label htmlFor="task-description">A few details <span className="optional">OPTIONAL</span></label>
              <textarea id="task-description" value={description} onChange={(event) => setDescription(event.target.value)} rows={3} placeholder="Anything the others should know?" />
              <label htmlFor="task-date">When by? <span className="optional">OPTIONAL</span></label>
              <input id="task-date" className="date-input" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
              <button className="button button-dark add-button" type="submit" disabled={saving}>{saving ? 'Adding…' : 'Add this task'} <span>↗</span></button>
              <p className="form-note">Keep it simple. You can change the plan later.</p>
            </form>
          </div>
        </div>
      </section>
      <section className="about-section page-width" id="about"><span className="section-kicker">A LITTLE NOTE</span><p>Good lists aren’t about doing everything.<br/><em>They’re about doing the next thing, together.</em></p><span className="about-flower">✳</span></section>
    </main>
    <footer className="footer"><a className="brand footer-brand" href="#top"><span className="brand-mark">c.</span><span>common<span className="brand-light">place</span></span></a><span>A shared list for everyday things.</span><span>ASW78 · To-Do List</span></footer>
  </div>;
}
