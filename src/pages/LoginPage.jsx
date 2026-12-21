import { Link, useNavigate } from "react-router-dom";
import { ApiForm, ApiFormActions, AuthVisual, PasswordInput } from "../components/PagesShared.jsx";

export default function LoginPage() {
  const navigate = useNavigate();
  return (
    <main className="auth-main">
      <div className="auth-layout">
        <AuthVisual image="real-kings-cross.webp" heading="Welcome back to the castle" alt="Victorian brick arched facade and clock tower of London King's Cross station">
          Sign in with your Hogwarts School credentials to enter your House portal or Headmaster&apos;s admissions office.
        </AuthVisual>
        <section className="auth-panel" aria-labelledby="login-form-heading">
          <p className="auth-panel__eyebrow">Student &amp; faculty access</p>
          <h2 id="login-form-heading">Sign in</h2>
          <ApiForm type="login" className="login-form" onSuccess={(result) => navigate(result.user.role === "admin" ? "/admin" : "/portal")}>
            <p className="auth-field"><label htmlFor="login-email">Email address</label><input type="email" id="login-email" name="email" autoComplete="username" required maxLength={254} /></p>
            <p className="auth-field"><label htmlFor="login-password">Password</label><PasswordInput id="login-password" name="password" autoComplete="current-password" required maxLength={128} /></p>
            <ApiFormActions submitLabel="Sign in" />
          </ApiForm>
          <p className="auth-alternate">First term at Hogwarts? <Link to="/signup">Create a student account</Link></p>
          <p className="auth-help">Need guidance? <Link to="/faq">Read the FAQs</Link>.</p>
          <p className="form-note">Heads of House and admissions staff sign in here to open the office dashboard.</p>
        </section>
      </div>
    </main>
  );
}
