"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { AlertCircle } from "lucide-react";
import { useState } from "react";
import { registerAction } from "./action";
import { useAuthStore } from "@/store/authStore";

export default function RegisterPage() {
  const { setUser } = useAuthStore();

  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    setServerError("");
    const { confirm, ...payload } = data;
    const result = await registerAction(payload);
    setLoading(false);
    if (!result.success) { setServerError(result.message || "Registration failed"); return; }
    setUser(result.data);
    router.push("/");
  };

  const inputCls = "w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/80 transition";

  return (
    <div className="min-h-screen flex items-center justify-center p-8"
      style={{ background: "linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#0f172a 100%)" }}>
      <div className="w-full max-w-md">
        <div className="glass rounded-3xl p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold text-white"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>Q</div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Create account</h2>
              <p className="text-slate-500 text-sm">Start your learning journey</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* First & Last name row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">First Name</label>
                <input type="text" placeholder="John"
                  {...register("first_name", { required: "Required" })}
                  className={inputCls} />
                {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Last Name</label>
                <input type="text" placeholder="Doe"
                  {...register("last_name", { required: "Required" })}
                  className={inputCls} />
                {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
              <input type="email" placeholder="you@example.com"
                {...register("email", { required: "Email is required", pattern: { value: /^\S+@\S+\.\S+$/, message: "Invalid email" } })}
                className={inputCls} />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
              <input type="password" placeholder="Min 6 characters"
                {...register("password", { required: "Password is required", minLength: { value: 6, message: "Min 6 characters" } })}
                className={inputCls} />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Confirm Password</label>
              <input type="password" placeholder="Repeat password"
                {...register("confirm", {
                  required: "Please confirm password",
                  validate: (val) => val === watch("password") || "Passwords do not match",
                })}
                className={inputCls} />
              {errors.confirm && <p className="text-red-500 text-xs mt-1">{errors.confirm.message}</p>}
            </div>

            {serverError && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                <AlertCircle size={15} /> {serverError}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full text-white font-semibold py-3 rounded-xl transition hover:opacity-90 disabled:opacity-60 mt-2"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
              {loading ? "Creating account..." : "Create Account →"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-indigo-600 font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
