export default function ActivityFeed({ activity }) {
  return (
    <aside className="panel activity-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">WORKSPACE</p>
          <h2>Recent activity</h2>
        </div>
        <span className="activity-live">Live</span>
      </div>
      {activity.length === 0 ? (
        <p className="empty-note">Activity will show up here as your team works.</p>
      ) : (
        <ul className="activity-list">
          {activity.map((item) => (
            <li className="activity-item" key={item._id}>
              <span className={`activity-marker activity-${item.type}`} />
              <div>
                <p>{item.message}</p>
                <time dateTime={item.createdAt}>
                  {new Intl.DateTimeFormat('en', {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  }).format(new Date(item.createdAt))}
                </time>
              </div>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
