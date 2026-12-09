import { useEffect, useState } from 'react';
import { adminService } from '../services/adminService';

export default function AdminPage() {
  const [result, setResult] = useState({ users: [], pagination: null });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminService.getUsers(page)
      .then((usersResult) => {
        setResult(usersResult);
        setError('');
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="simple-page">
      <div className="page-heading">
        <div><p className="eyebrow">WORKSPACE MANAGEMENT</p><h1>Admin<span className="heading-period">.</span></h1><p className="page-subtitle">Manage the people in your workspace.</p></div>
      </div>
      {error && <div className="notice-error" role="alert">{error}</div>}
      <section className="panel admin-panel">
        <div className="panel-heading"><div><p className="eyebrow">PEOPLE</p><h2>Workspace members</h2></div><span className="admin-count">{result.pagination?.total || 0} members</span></div>
        {loading ? <div className="loading-state"><span className="loading-spinner" /> Loading members…</div> : (
          <>
            <div className="user-table-head"><span>Member</span><span>Email</span><span>Role</span><span>Joined</span></div>
            {result.users.map((member) => (
              <div className="user-table-row" key={member._id}>
                <span className="table-member"><span className="avatar">{member.name.slice(0, 1).toUpperCase()}</span>{member.name}</span>
                <span>{member.email}</span>
                <span className={`role-pill role-${member.role}`}>{member.role}</span>
                <span>{new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(member.createdAt))}</span>
              </div>
            ))}
            {result.pagination?.pages > 1 && (
              <div className="pagination">
                <button className="button button-quiet" type="button" disabled={page <= 1} onClick={() => { setLoading(true); setPage((current) => current - 1); }}>Previous</button>
                <span>Page {page} of {result.pagination.pages}</span>
                <button className="button button-quiet" type="button" disabled={page >= result.pagination.pages} onClick={() => { setLoading(true); setPage((current) => current + 1); }}>Next</button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
