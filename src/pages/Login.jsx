import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import Brand from '../components/Brand.jsx';
import { useAuth } from '../context/auth.js';

export default function Login() {
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();

  async function submit(e) {
    e.preventDefault();
    const submittedEmail = email.trim();
    setError('');
    try {
      await login({ email: submittedEmail, password });
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Unable to sign in.');
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-brand"><Brand inverse /><p>UNITED FOR A SAFER TOMORROW.</p></div>
      <form className="auth-card" onSubmit={submit}>
        <h1>Welcome back</h1>
        <p>Sign in to your CONNECT INDIA account</p>
        <label>Email Address<input name="email" required type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} placeholder="name@example.com" /></label>
        <label>Password<div className="password-field"><input name="password" required autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} type={show ? 'text' : 'password'} placeholder="Enter password" /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
        {error && <div className="auth-error" role="alert">{error}</div>}
        <div className="auth-options"><label><input type="checkbox" /> Remember me</label><button type="button">Forgot password?</button></div>
        <button className="btn btn-primary form-submit">Sign In</button>
        <div className="auth-switch">New to CONNECT INDIA? <Link to="/register">Create an account</Link></div>
        <small className="demo-auth-note">Your account role and name are detected from your registered email. Admin credentials are verified securely by the server.</small>
      </form>
    </div>
  );
}
