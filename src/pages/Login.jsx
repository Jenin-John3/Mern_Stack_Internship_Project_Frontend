import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";
import Alert from "../components/Alert";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.email || !form.password) return setError("Enter your email and password.");
    setBusy(true);
    setError("");
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p className="mb-2 text-xs font-medium uppercase tracking-widest text-neutral-400">Welcome back</p>
      <h1 className="font-serif text-5xl">Log in</h1>
      <p className="mt-2 text-sm text-neutral-500">Sign in to your PulseWorks workspace.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" className="input" placeholder="name@company.com" value={form.email} onChange={update} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" className="input" placeholder="••••••••" value={form.password} onChange={update} />
        </div>

        <Alert>{error}</Alert>

        <button className="btn-primary w-full py-2.5" disabled={busy}>
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>

      <p className="mt-8 text-sm text-neutral-500">
        New to PulseWorks?{" "}
        <Link to="/register" className="font-medium text-neutral-900 underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </>
  );
}
