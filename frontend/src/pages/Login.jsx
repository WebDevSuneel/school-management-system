import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { GraduationCap, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault(); setError(""); setBusy(true);
    try { await login(form); navigate("/dashboard"); }
    catch (err) { setError(err.response?.data?.message || "Unable to sign in. Check the API connection."); }
    finally { setBusy(false); }
  };

  return <div className="login-page"><div className="login-art"><div className="login-brand"><span className="brand-mark">S</span> SchoolSphere</div><div className="art-copy"><span className="eyebrow light">ONE PLATFORM. EVERY POSSIBILITY.</span><h1>Empowering the next generation.</h1><p>A connected workspace for school leaders, teachers, students and families.</p></div><div className="art-footer">School management, thoughtfully connected.</div></div>
    <div className="login-panel"><form className="login-form" onSubmit={submit}><div className="mobile-brand"><GraduationCap/> SchoolSphere</div><span className="eyebrow">WELCOME BACK</span><h2>Sign in to your account</h2><p className="muted">Enter your school account details to continue.</p>
      <label>Email address</label><div className="input-wrap"><Mail size={18}/><input type="email" required placeholder="you@school.com" value={form.email} onChange={e => setForm({...form, email:e.target.value})}/></div>
      <label>Password</label><div className="input-wrap"><LockKeyhole size={18}/><input type="password" required placeholder="Enter your password" value={form.password} onChange={e => setForm({...form, password:e.target.value})}/></div>
      {error && <div className="error-box">{error}</div>}<button className="primary-btn" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button><p className="form-note">Need access? Ask your school administrator to create your account.</p>
    </form></div>
  </div>;
}
