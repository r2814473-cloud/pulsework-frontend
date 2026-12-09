import SystemBanner from '../components/SystemBanner';

export default function PublicLayout({ children }) {
  return (
    <div className="public-shell">
      <SystemBanner />
      <main className="auth-page">{children}</main>
    </div>
  );
}
