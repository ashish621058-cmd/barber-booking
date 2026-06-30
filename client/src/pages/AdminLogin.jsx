// pages/AdminLogin.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Button from "../components/Button";

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(username, password);
      toast.success("Welcome back!");
      navigate("/admin/dashboard");
    } catch (err) {
      toast.error(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-lg border border-line bg-panel p-7"
      >
        <div className="mb-6 flex flex-col items-center gap-2">
          <Lock className="h-7 w-7 text-brass" />
          <h1 className="font-display text-2xl uppercase tracking-wide text-cream">
            Admin Login
          </h1>
          <p className="text-center text-xs text-clay">
            Default credentials: <span className="text-brass">admin / admin123</span> on first run.
          </p>
        </div>

        <label className="mb-1.5 block text-sm text-clay">Username</label>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="focus-ring mb-4 w-full rounded-md border border-line bg-ink px-4 py-2.5 text-cream"
        />

        <label className="mb-1.5 block text-sm text-clay">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="focus-ring mb-6 w-full rounded-md border border-line bg-ink px-4 py-2.5 text-cream"
        />

        <Button type="submit" className="w-full" loading={loading}>
          Log In
        </Button>
      </form>
    </div>
  );
}
