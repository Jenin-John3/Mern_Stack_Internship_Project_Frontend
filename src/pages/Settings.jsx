import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Alert from "../components/Alert";

function Section({ title, text, children }) {
  return (
    <section className="grid gap-6 border-b border-neutral-200 py-8 md:grid-cols-[240px_1fr]">
      <div>
        <h2 className="section-title">{title}</h2>
        <p className="mt-1 text-sm text-neutral-500">{text}</p>
      </div>
      <div className="card p-6">{children}</div>
    </section>
  );
}

export default function Settings() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({ name: user.name, title: user.title || "" });
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });

  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwMsg, setPwMsg] = useState({ type: "", text: "" });

  async function saveProfile(e) {
    e.preventDefault();
    if (profile.name.trim().length < 2) return setProfileMsg({ type: "error", text: "Name must be at least 2 characters." });
    try {
      const res = await api.patch("/users/me/profile", profile);
      setUser(res.data.user);
      setProfileMsg({ type: "info", text: "Profile saved." });
    } catch (err) {
      setProfileMsg({ type: "error", text: getErrorMessage(err) });
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    if (pw.newPassword.length < 8) return setPwMsg({ type: "error", text: "New password must be at least 8 characters." });
    if (pw.newPassword !== pw.confirm) return setPwMsg({ type: "error", text: "New passwords do not match." });
    try {
      await api.patch("/users/me/password", { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
      setPwMsg({ type: "info", text: "Password updated." });
    } catch (err) {
      setPwMsg({ type: "error", text: getErrorMessage(err) });
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <div>
      <h1 className="page-title">Settings</h1>
      <p className="mt-1 text-sm text-neutral-500">Manage your account.</p>

      <Section title="Profile" text="Your name and job title are visible to your team.">
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="name">Full name</label>
              <input id="name" className="input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="title">Job title</label>
              <input id="title" className="input" placeholder="e.g. Designer" value={profile.title} onChange={(e) => setProfile({ ...profile, title: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input" value={user.email} disabled />
          </div>
          <Alert type={profileMsg.type}>{profileMsg.text}</Alert>
          <button className="btn-primary">Save profile</button>
        </form>
      </Section>

      <Section title="Password" text="Use at least 8 characters with a letter and a number.">
        <form onSubmit={changePassword} className="space-y-4">
          <div>
            <label className="label" htmlFor="current">Current password</label>
            <input id="current" type="password" autoComplete="current-password" className="input" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="new">New password</label>
              <input id="new" type="password" autoComplete="new-password" className="input" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="confirm">Confirm new password</label>
              <input id="confirm" type="password" autoComplete="new-password" className="input" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
            </div>
          </div>
          <Alert type={pwMsg.type}>{pwMsg.text}</Alert>
          <button className="btn-primary">Update password</button>
        </form>
      </Section>

      <Section title="Session" text="Log out of PulseWorks on this device.">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-neutral-600">
            Signed in as <span className="font-medium text-neutral-900">{user.email}</span> ({user.role})
          </p>
          <button onClick={handleLogout} className="btn-secondary">
            Log out
          </button>
        </div>
      </Section>
    </div>
  );
}
