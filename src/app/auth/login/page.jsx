"use client";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { loginAction } from "./action";
import { AlertCircle } from "lucide-react";

export default function LoginPage() {
  const { setUser } = useAuthStore();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await loginAction(form.email, form.password);

    setLoading(false);

    if (!result.success) {
      setError(result.message || "Invalid credentials");
      return;
    }

    // result.data has user info from API
    setUser(result.data);
    const roles = result.data?.roles || []
    router.push(roles?.some(r => r.name === 'admin') ? "/admin" : "/");
  };

  return (
    <div className="min-h-screen flex" style={{ background: "linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#0f172a 100%)" }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-center px-16 w-1/2">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl font-bold text-white mb-8"
          style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>Q</div>
        <h1 className="text-5xl font-bold text-white leading-tight mb-4">
          Test your<br />
          <span style={{ background: "linear-gradient(135deg,#818cf8,#c084fc)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            knowledge
          </span>
        </h1>
        <p className="text-slate-400 text-lg max-w-sm">
          Join thousands of learners. Take quizzes, track progress, and master new skills.
        </p>
        <div className="flex gap-8 mt-12">
          {[["500+", "Quizzes"], ["10k+", "Learners"], ["95%", "Satisfaction"]].map(([v, l]) => (
            <div key={l}>
              <p className="text-2xl font-bold text-white">{v}</p>
              <p className="text-slate-400 text-sm">{l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="glass rounded-3xl p-8 shadow-2xl">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-800">Welcome back</h2>
              <p className="text-slate-500 mt-1 text-sm">Sign in to your account</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
                <input type="email" required value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/80 transition"
                  placeholder="you@example.com" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
                <input type="password" required value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/80 transition"
                  placeholder="••••••••" />
              </div>

              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                  <AlertCircle size={15} /> {error}
                </div>
              )}

              <button type="submit" disabled={loading}
                className="w-full text-white font-semibold py-3 rounded-xl transition hover:opacity-90 disabled:opacity-60 mt-2"
                style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
                {loading ? "Signing in..." : "Sign In →"}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
              No account?{" "}
              <Link href="/auth/register" className="text-indigo-600 font-semibold hover:underline">Create one</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
