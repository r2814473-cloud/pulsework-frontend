import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import PublicLayout from '../layouts/PublicLayout';

export default function LoginPage({ signup = false }) {
  const { user, login, signup: createAccount, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/tasks" replace />;

  const updateForm = (event) =>
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      if (signup) {
        await createAccount(form);
      } else {
        await login({ email: form.email, password: form.password });
      }
      navigate(location.state?.from?.pathname || '/tasks', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <section className="auth-card">
          <div className="auth-mark">P</div>
          <p className="eyebrow">YOUR WORKSPACE, IN RHYTHM</p>
          <h1>{signup ? 'Create your workspace' : 'Welcome back'}</h1>
          <p className="auth-subtitle">
            {signup ? 'A calmer place to bring your team and work together.' : 'Sign in to pick up where your team left off.'}
          </p>

          {error && <div className="form-error auth-error" role="alert">{error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            {signup && (
              <label>
                Your name
                <input name="name" value={form.name} onChange={updateForm} placeholder="Alex Morgan" autoComplete="name" required />
              </label>
            )}
            <label>
              Email address
              <input name="email" type="email" value={form.email} onChange={updateForm} placeholder="you@company.com" autoComplete="email" required />
            </label>
            <label>
              Password
              <input name="password" type="password" value={form.password} onChange={updateForm} placeholder={signup ? 'At least 8 characters' : 'Enter your password'} autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 8 : undefined} required />
            </label>
            <button className="button button-primary auth-submit" disabled={submitting}>
              {submitting ? 'Please wait…' : signup ? 'Create account' : 'Log in'}
              {!submitting && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-toggle">
            {signup ? 'Already have a workspace?' : 'New here?'}
            {' '}
            <Link to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Create a workspace'}</Link>
          </p>
          <p className="auth-security"><span aria-hidden="true">♢</span> Your workspace is private and secure.</p>
      </section>
    </PublicLayout>
  );
}
