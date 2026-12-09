import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";
import Alert from "../components/Alert";

// Simple checks in the browser. The backend checks the same rules again with Zod.
function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = "Name must be at least 2 characters.";
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = "Enter a valid email address.";
  if (form.password.length < 8) errors.password = "Password must be at least 8 characters.";
  else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) errors.password = "Use at least one letter and one number.";
  if (form.confirm !== form.password) errors.confirm = "Passwords do not match.";
  return errors;
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    setServerError("");
    try {
      await register(form.name, form.email, form.password);
      navigate("/");
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const field = (name, label, type, placeholder, autoComplete) => (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={form[name]}
        onChange={update}
        className={`input ${errors[name] ? "input-error" : ""}`}
      />
      {errors[name] && <p className="mt-1.5 text-xs font-medium text-neutral-900">{errors[name]}</p>}
    </div>
  );

  return (
    <>
      <p className="mb-2 text-xs font-medium uppercase tracking-widest text-neutral-400">Get started</p>
      <h1 className="font-serif text-5xl">Create account</h1>
      <p className="mt-2 text-sm text-neutral-500">The first account in a new workspace becomes the Admin.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
        {field("name", "Full name", "text", "Asha Kumar", "name")}
        {field("email", "Email", "email", "name@company.com", "email")}
        {field("password", "Password", "password", "At least 8 characters", "new-password")}
        {field("confirm", "Confirm password", "password", "Repeat password", "new-password")}

        <Alert>{serverError}</Alert>

        <button className="btn-primary w-full py-2.5" disabled={busy}>
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-8 text-sm text-neutral-500">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-neutral-900 underline underline-offset-4">
          Log in
        </Link>
      </p>
    </>
  );
}
