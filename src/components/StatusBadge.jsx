const labels = {
  todo: 'To do',
  doing: 'Doing',
  done: 'Done',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
};

export default function StatusBadge({ value, kind = 'status' }) {
  return <span className={`badge badge-${value} badge-${kind}`}>{labels[value] || value}</span>;
}
