import { Link, useNavigate } from "react-router-dom";
import { ApiForm, ApiFormActions, AuthVisual, PasswordInput } from "../components/PagesShared.jsx";

export default function SignupPage() {
  const navigate = useNavigate();
  return (
    <main className="auth-main">
      <div className="auth-layout">
        <AuthVisual image="real-edinburgh-street.webp" heading="Begin your term at Hogwarts" alt="Historic Gothic towers and stone tenement skyline of Edinburgh Old Town">
          Register your Hogwarts student account to access House notices, term schedules and portal records.
        </AuthVisual>
        <section className="auth-panel">
          <p className="auth-panel__eyebrow">Student registry</p>
          <h2>Create an account</h2>
          <ApiForm type="signup" onSuccess={() => navigate("/portal")}>
            <p className="auth-field"><label htmlFor="signup-name">Full name</label><input id="signup-name" name="name" type="text" required minLength={2} maxLength={80} autoComplete="name" /></p>
            <p className="auth-field"><label htmlFor="signup-email">Email address</label><input id="signup-email" name="email" type="email" required maxLength={254} autoComplete="email" /></p>
            <p className="auth-field"><label htmlFor="signup-password">Password (at least 10 characters)</label><PasswordInput id="signup-password" name="password" required minLength={10} maxLength={128} autoComplete="new-password" /></p>
            <p className="auth-field"><label htmlFor="signup-confirm">Confirm password</label><PasswordInput id="signup-confirm" name="confirmPassword" required minLength={10} maxLength={128} autoComplete="new-password" /></p>
            <ApiFormActions submitLabel="Create account" />
          </ApiForm>
          <p className="auth-alternate">Already enrolled? <Link to="/login">Sign in</Link></p>
          <p className="form-note">Credentials are protected with salted scrypt password hashing inside the castle registry.</p>
        </section>
      </div>
    </main>
  );
}
