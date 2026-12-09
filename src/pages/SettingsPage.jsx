import { useAuth } from '../hooks/useAuth';

export default function SettingsPage() {
  const { user } = useAuth();

  return (
    <div className="simple-page">
      <div className="page-heading">
        <div><p className="eyebrow">YOUR SPACE</p><h1>Settings<span className="heading-period">.</span></h1><p className="page-subtitle">Your profile details for this workspace.</p></div>
      </div>
      <section className="panel settings-card">
        <div className="settings-avatar">{user?.name?.slice(0, 1).toUpperCase()}</div>
        <div className="settings-fields">
          <label>Name<input value={user?.name || ''} readOnly /></label>
          <label>Email<input value={user?.email || ''} readOnly /></label>
          <label>Role<input value={user?.role || 'member'} readOnly /></label>
        </div>
        <p className="settings-note">Profile editing is not enabled in this project yet.</p>
      </section>
    </div>
  );
}
