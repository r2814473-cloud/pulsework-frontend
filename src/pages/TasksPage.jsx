import { useEffect, useMemo, useState } from 'react';
import { taskService } from '../services/taskService';
import { useTasks } from '../hooks/useTasks';
import ActivityFeed from '../components/ActivityFeed';
import TaskCard from '../components/TaskCard';
import TaskFormModal from '../components/TaskFormModal';

const filters = [
  { value: 'all', label: 'All' },
  { value: 'todo', label: 'To do' },
  { value: 'doing', label: 'Doing' },
  { value: 'done', label: 'Done' },
];

export default function TasksPage() {
  const { tasks, activity, loading, error, refresh } = useTasks();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    const handleSearch = (event) => setSearch(event.detail.toLowerCase());
    window.addEventListener('pulseworks-search', handleSearch);
    return () => window.removeEventListener('pulseworks-search', handleSearch);
  }, []);

  const filteredTasks = useMemo(
    () =>
      tasks.filter((task) => {
        const matchesStatus = selectedFilter === 'all' || task.status === selectedFilter;
        const matchesSearch = `${task.title} ${task.description}`.toLowerCase().includes(search);
        return matchesStatus && matchesSearch;
      }),
    [tasks, selectedFilter, search],
  );

  const handleCreateTask = async (details) => {
    setSaveError('');
    await taskService.createTask(details);
    await refresh();
  };

  return (
    <>
      <div className="dashboard-layout">
        <section className="task-workspace">
          <div className="page-heading">
            <div>
              <p className="eyebrow">YOUR TEAM, IN SYNC</p>
              <h1>Tasks<span className="heading-period">.</span></h1>
              <p className="page-subtitle">A little progress adds up to a lot.</p>
            </div>
            <button className="button button-primary new-task-button" type="button" onClick={() => setShowForm(true)}>
              <span aria-hidden="true">＋</span> New task
            </button>
          </div>

          <div className="task-toolbar">
            <div className="filter-tabs" role="tablist" aria-label="Filter tasks by status">
              {filters.map((filter) => (
                <button
                  aria-selected={selectedFilter === filter.value}
                  className={`filter-tab${selectedFilter === filter.value ? ' selected' : ''}`}
                  key={filter.value}
                  onClick={() => setSelectedFilter(filter.value)}
                  role="tab"
                  type="button"
                >
                  {filter.label}
                  {filter.value === 'all' && <span className="filter-count">{tasks.length}</span>}
                </button>
              ))}
            </div>
            <span className="task-count">{filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'}</span>
          </div>

          {error && <div className="notice-error" role="alert">{error}</div>}
          {saveError && <div className="notice-error" role="alert">{saveError}</div>}
          {loading ? (
            <div className="loading-state"><span className="loading-spinner" /> Loading tasks…</div>
          ) : filteredTasks.length ? (
            <div className="task-grid">
              {filteredTasks.map((task) => <TaskCard key={task._id} task={task} />)}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-state-icon">✳</span>
              <h2>{search ? 'No matching tasks' : 'A clear space to start'}</h2>
              <p>{search ? 'Try another search.' : 'Create your first task and get the ball rolling.'}</p>
              {!search && <button className="button button-secondary" type="button" onClick={() => setShowForm(true)}>Create a task</button>}
            </div>
          )}
        </section>
        <ActivityFeed activity={activity} />
      </div>

      {showForm && <TaskFormModal onClose={() => setShowForm(false)} onSave={handleCreateTask} />}
    </>
  );
}
