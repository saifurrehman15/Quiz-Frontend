"use client";
import { useAuthStore } from "@/store/authStore";

import { useQuizStore } from "@/store/quizStore";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { BookOpen, TrendingUp, Star, Award, Inbox, ArrowRight } from "lucide-react";
import { useEffect } from "react";

export default function ResultsPage() {
  const { getResults, results } = useQuizStore();
  const router = useRouter();
  const { user } = useAuthStore();

  useEffect(() => {
    if (!results.length) {
      getResults()
    }
  }, [getResults, results])
  console.log(results);


  const avg = results.length ? Math.round(results.reduce((s, r) => s + (r.score / r.total) * 100, 0) / results.length) : 0;
  const best = results.length ? Math.max(...results.map((r) => Math.round((r.score / r.total) * 100))) : 0;
  const passRate = results.length ? Math.round(results.filter(r => (r.score / r.total) * 100 >= 60).length / results.length * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800">{user?.first_name || ''} Results</h2>
          <p className="text-slate-400 mt-1">Your quiz performance history</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Quizzes Taken", value: results.length, icon: BookOpen, grad: "linear-gradient(135deg,#6366f1,#4f46e5)" },
            { label: "Average Score", value: `${avg}%`, icon: TrendingUp, grad: avg >= 70 ? "linear-gradient(135deg,#10b981,#059669)" : "linear-gradient(135deg,#f59e0b,#d97706)" },
            { label: "Best Score", value: results.length ? `${best}%` : "—", icon: Star, grad: "linear-gradient(135deg,#8b5cf6,#7c3aed)" },
            { label: "Pass Rate", value: results.length ? `${passRate}%` : "—", icon: Award, grad: "linear-gradient(135deg,#ec4899,#db2777)" },
          ].map(({ label, value, icon: Icon, grad }) => (
            <div key={label} className="metric-card" style={{ background: grad }}>
              <div className="absolute top-4 right-4 opacity-20"><Icon size={32} color="white" /></div>
              <p className="text-white/70 text-xs font-medium mb-1 relative z-10">{label}</p>
              <p className="text-3xl font-bold text-white relative z-10">{value}</p>
            </div>
          ))}
        </div>

        {results.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 text-center py-20">
            <Inbox size={48} className="mx-auto mb-4 text-slate-300" />
            <p className="text-xl font-bold text-slate-700 mb-2">No quizzes taken yet</p>
            <p className="text-slate-400 mb-6">Start a quiz to see your results here</p>
            <button onClick={() => router.push("/")}
              className="text-white font-semibold px-8 py-3 rounded-xl transition hover:opacity-90 inline-flex items-center gap-2"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
              Browse Quizzes <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {results.map((r) => {
              const pct = Math.round((r.score / r.total) * 100);
              const color = pct >= 70 ? "#10b981"  : "#ef4444";
              const bg = pct >= 70 ? "#f0fdf4": "#fef2f2";
              return (
                <div key={r.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex items-center gap-5 hover:shadow-md transition">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold text-white shrink-0"
                    style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
                    {r?.quize?.quiz_name[0]?.toUpperCase() || "Q"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-800 truncate">{r?.quize?.quiz_name}</h3>
                    <p className="text-sm text-slate-400"> {new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-2xl font-bold" style={{ color }}>{r.score}/{r?.total}</div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ color, background: bg }}>{pct}%</span>
                    <div className="text-sm font-bold text-white py-1 px-4 rounded-full capitalize mt-3" style={{ background: color }}>{r?.status}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
