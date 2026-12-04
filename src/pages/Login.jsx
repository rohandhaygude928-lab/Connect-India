import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import Brand from '../components/Brand.jsx';
import { useAuth } from '../context/auth.js';

export default function Login() {
  const [role, setRole] = useState('User');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const isAdmin = role === 'Admin';

  function changeRole(e) {
    const nextRole = e.target.value;
    if (nextRole === 'Admin') {
      setName('');
      setEmail('');
      setPassword('');
      setShow(false);
    }
    setError('');
    setRole(nextRole);
  }

  async function submit(e) {
    e.preventDefault();
    const submittedEmail = email.trim();
    const submittedName = isAdmin ? name.trim() : submittedEmail.split('@')[0].replace(/[._-]+/g, ' ');
    setError('');
    try {
      await login({ name: submittedName, email: submittedEmail, role, password });
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Unable to sign in.');
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-brand"><Brand inverse /><p>UNITED FOR A SAFER TOMORROW.</p></div>
      <form className="auth-card" noValidate={isAdmin} onSubmit={submit}>
        <h1>Welcome back</h1>
        <p>Sign in to your CONNECT INDIA account</p>
        <label>Account Type<select value={role} onChange={changeRole}><option value="User">Community account (role detected automatically)</option><option value="Admin">Administrator</option></select></label>
        {isAdmin && <label>Admin Name<input name="name" required value={name} onChange={e => setName(e.target.value)} placeholder="Enter Admin name" /></label>}
        <label>{isAdmin ? 'Admin Email' : 'Email Address'}<input name="email" required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com" /></label>
        <label>{isAdmin ? 'Admin Password' : 'Password'}<div className="password-field"><input name="password" required value={password} onChange={e => setPassword(e.target.value)} type={show ? 'text' : 'password'} placeholder="Enter password" /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
        {error && <div className="auth-error" role="alert">{error}</div>}
        <div className="auth-options"><label><input type="checkbox" /> Remember me</label><button type="button">Forgot password?</button></div>
        <button className="btn btn-primary form-submit">Sign In</button>
        <div className="auth-switch">New to CONNECT INDIA? <Link to="/register">Create an account</Link></div>
        <small className="demo-auth-note">Community accounts are verified against saved registrations. Approved volunteers are routed to their volunteer dashboard automatically.</small>
      </form>
    </div>
  );
}
