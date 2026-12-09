import { useTasks } from '../hooks/useTasks';
import StatusBadge from '../components/StatusBadge';

export default function AnalyticsPage() {
  const { tasks, loading, error } = useTasks();
  const completed = tasks.filter((task) => task.status === 'done').length;
  const inProgress = tasks.filter((task) => task.status === 'doing').length;
  const open = tasks.filter((task) => task.status === 'todo').length;
  const completionRate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <div className="simple-page">
      <div className="page-heading">
        <div><p className="eyebrow">A LITTLE PERSPECTIVE</p><h1>Analytics<span className="heading-period">.</span></h1><p className="page-subtitle">See how work is moving across your workspace.</p></div>
      </div>
      {error && <div className="notice-error" role="alert">{error}</div>}
      {loading ? <div className="loading-state"><span className="loading-spinner" /> Loading insights…</div> : (
        <>
          <section className="stats-grid">
            <article className="panel stat-card"><span className="stat-icon stat-violet">▦</span><p>Total tasks</p><strong>{tasks.length}</strong><small>Across your workspace</small></article>
            <article className="panel stat-card"><span className="stat-icon stat-green">✓</span><p>Completed</p><strong>{completed}</strong><small>{completionRate}% of all tasks</small></article>
            <article className="panel stat-card"><span className="stat-icon stat-blue">◷</span><p>In progress</p><strong>{inProgress}</strong><small>Moving forward</small></article>
            <article className="panel stat-card"><span className="stat-icon stat-amber">○</span><p>To do</p><strong>{open}</strong><small>Ready when you are</small></article>
          </section>
          <section className="panel analytics-list">
            <p className="eyebrow">WORK IN FOCUS</p><h2>Task overview</h2>
            {tasks.length ? tasks.slice(0, 8).map((task) => (
              <div className="analytics-row" key={task._id}><span>{task.title}</span><StatusBadge value={task.status} /><StatusBadge value={task.priority} kind="priority" /></div>
            )) : <p className="empty-note">Create your first task to see workspace insights.</p>}
          </section>
        </>
      )}
    </div>
  );
}
