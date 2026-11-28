import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("audience");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      await register(name, email, password, role);
      navigate("/dashboard");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="card auth-form" onSubmit={submit} aria-busy={pending}>
        <span className="brand-mark auth-mark" aria-hidden="true">A</span>
        <span className="eyebrow">Get started</span>
        <h1>Create your account</h1>
        {error && <p className="error" role="alert">{error}</p>}
        <label>Name<input value={name} onChange={(event) => setName(event.target.value)} required /></label>
        <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        <label>Role<select value={role} onChange={(event) => setRole(event.target.value)}><option value="audience">Audience</option><option value="host">Host</option></select></label>
        <button type="submit" disabled={pending}>
          {pending ? "Creating account..." : "Register"}
        </button>
        <p>Already registered? <Link to="/login">Login</Link></p>
      </form>
    </main>
  );
}
