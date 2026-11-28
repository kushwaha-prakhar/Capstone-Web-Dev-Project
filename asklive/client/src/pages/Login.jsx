import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      await login(email, password);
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
        <span className="eyebrow">Welcome back</span>
        <h1>Sign in to AskLive</h1>
        {error && <p className="error" role="alert">{error}</p>}
        <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        <button type="submit" disabled={pending}>
          {pending ? "Signing in..." : "Login"}
        </button>
        <p>No account? <Link to="/register">Register</Link></p>
      </form>
    </main>
  );
}
