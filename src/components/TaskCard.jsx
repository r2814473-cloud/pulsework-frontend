import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';

function formatDueDate(date) {
  if (!date) return 'No due date';
  return `Due ${new Intl.DateTimeFormat('en', { day: '2-digit', month: 'short' }).format(new Date(date))}`;
}

export default function TaskCard({ task }) {
  return (
    <Link className="task-card" to={`/tasks/${task._id}`}>
      <div className="task-card-top">
        <StatusBadge value={task.status} />
        <StatusBadge value={task.priority} kind="priority" />
      </div>
      <h3 title={task.title}>{task.title}</h3>
      <p className="task-card-description">{task.description || 'No description yet.'}</p>
      <div className="task-card-footer">
        <span className="due-date"><span aria-hidden="true">◷</span> {formatDueDate(task.dueDate)}</span>
        <span className="attachment-count">↗ {task.attachments?.length || 0}</span>
      </div>
    </Link>
  );
}
