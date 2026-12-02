import { Link } from 'react-router-dom';
import Brand from '../components/Brand.jsx';
import { useAuth } from '../context/auth.js';

export default function Register() {
  const { login } = useAuth();

  function submit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const accountType = String(formData.get('role'));
    const role = accountType === 'NGO' || accountType === 'Volunteer' ? accountType : 'User';
    const name = String(formData.get('name')).trim();
    const email = String(formData.get('email')).trim();
    login({ name, email, role });
  }

  return (
    <div className="auth-page">
      <div className="auth-brand"><Brand inverse /><p>United for a safer tomorrow.</p></div>
      <form className="auth-card" onSubmit={submit}>
        <h1>Create account</h1>
        <p>Join the CONNECT INDIA community</p>
        <label>Account Type<select name="role" defaultValue="Normal User"><option>Normal User</option><option>NGO</option><option>Volunteer</option></select></label>
        <label>Full Name<input name="name" required placeholder="Your name" /></label>
        <label>Mobile Number<input name="phone" required type="tel" pattern="[0-9]{10}" placeholder="10-digit number" /></label>
        <label>Email Address<input name="email" required type="email" placeholder="name@example.com" /></label>
        <label>Password<input name="password" required type="password" minLength="8" placeholder="Minimum 8 characters" /></label>
        <button className="btn btn-primary form-submit">Create Account</button>
        <div className="auth-switch">Already registered? <Link to="/login">Sign in</Link></div>
        <small className="demo-auth-note">Demo registration: account details stay in this browser only.</small>
      </form>
    </div>
  );
}
