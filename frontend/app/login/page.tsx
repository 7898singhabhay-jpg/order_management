"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await login({ email, password });
      window.localStorage.setItem("srot_token", response.data.token);
      router.push("/admin");
    } catch (err) {
      setError("Login failed. Please check credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container py-12">
      <div className="mx-auto max-w-xl rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/60">
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.35em] text-slate-500">SROT Admin access</p>
          <h1 className="text-4xl font-semibold text-white">Sign in to your dashboard</h1>
          <p className="text-slate-400">Use super admin credentials to manage tenants, menus, and QR flows.</p>
        </div>

        <form onSubmit={handleLogin} className="mt-8 space-y-6">
          <div className="space-y-2">
            <label className="text-sm text-slate-300">Email</label>
            <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="admin@srot.in" className="w-full" />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-slate-300">Password</label>
            <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" placeholder="••••••••" className="w-full" />
          </div>
          <button type="submit" disabled={loading} className="w-full rounded-full bg-srot-400 px-6 py-4 text-sm font-semibold text-slate-950 transition hover:bg-srot-300 disabled:opacity-70">
            {loading ? "Signing in..." : "Sign in"}
          </button>
          {error ? <p className="text-sm text-rose-400">{error}</p> : null}
        </form>
      </div>
    </main>
  );
}
