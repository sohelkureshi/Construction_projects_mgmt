import { useState } from "react";
import { Link, NavLink, Navigate, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { login, signup } from "../features/auth/authSlice";

export default function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const { user, error } = useSelector((state) => state.auth);
  const [pending, setPending] = useState("");
  const dispatch = useDispatch(); const navigate = useNavigate();
  if (user) return <Navigate to="/workspace" replace />;
  async function submit(event) {
    event.preventDefault(); setPending("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const result = await dispatch(isSignup ? signup(data) : login(data));
    if ((isSignup ? signup : login).fulfilled.match(result)) {
      if (result.payload?.pending) setPending(result.payload.message); else navigate("/workspace");
    }
  }
  return <div className="public-shell">
    <header className="public-header">
      <div className="public-header-inner">
        <Link to="/login" className="brand" aria-label="Fieldwork sign in">
          <span className="brand-mark">F</span><span>Fieldwork<small>PROJECT OFFICE</small></span>
        </Link>
        <nav className="public-nav" aria-label="Account navigation">
          <NavLink to="/login" className={({ isActive }) => `public-nav-link${isActive ? " active" : ""}`}>Sign in</NavLink>
          <NavLink to="/signup" className={({ isActive }) => `public-nav-link public-nav-cta${isActive ? " active" : ""}`}>Create account</NavLink>
        </nav>
      </div>
    </header>
    <div className="auth-layout"><section className="auth-story" style={{ "--auth-image": 'url("/images/full%20backgroundd.png")' }}><div className="story-copy"><span className="eyebrow">CONSTRUCTION, IN GOOD ORDER</span><h1>Clear work.<br/>Steady progress.</h1><p>Keep project details, teams, and delivery milestones in one practical workspace.</p></div><div className="story-foot">A considered space for getting work done.</div></section>
    <section className="auth-panel"><div className="auth-form-wrap"><span className="eyebrow">{isSignup ? "CREATE YOUR ACCOUNT" : "WELCOME BACK"}</span><h2>{isSignup ? "Join your workspace" : "Sign in to Fieldwork"}</h2><p className="muted">{isSignup ? "Set up your details to get started." : "Use your account details to continue."}</p>
      <form onSubmit={submit} className="form-stack">{isSignup && <label>Full name<input name="name" placeholder="Your name" required /></label>}<label>Email address<input name="email" type="email" autoComplete="email" placeholder="name@company.com" required /></label><label>Password<input name="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} placeholder="Enter your password" required /></label>{isSignup && <label>Role<select name="role" defaultValue="engineer"><option value="engineer">Engineer</option><option value="contractor">Contractor</option><option value="manager">Manager</option><option value="senior-manager">Senior manager</option><option value="guest">Guest</option></select></label>}
      {error && <div className="form-error">{error}</div>}{pending && <div className="form-note">{pending}</div>}<button className="button button-primary full-button">{isSignup ? "Create account" : "Sign in"}</button></form>
      <p className="auth-switch">{isSignup ? "Already have an account?" : "New to Fieldwork?"} <Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link></p>
    </div></section></div>
    <footer className="public-footer"><div className="public-footer-inner"><span>© {new Date().getFullYear()} Fieldwork Project Office</span><span>Project information, progress, and team coordination.</span></div></footer>
  </div>;
}
