"use client";
import { useAuthStore } from "@/store/authStore";
import { useQuizStore } from "@/store/quizStore";
import AdminSidebar from "@/components/AdminSidebar";
import Link from "next/link";
import { BookOpen, Users, TrendingUp, Award, Inbox, PlusCircle, Pencil, Trash2 } from "lucide-react";

function MetricCard({ label, value, sub, gradient, icon: Icon }) {
  return (
    <div className="metric-card animate-fade-up" style={{ background: gradient }}>
      <div className="relative z-10">
        <p className="text-white/70 text-sm font-medium mb-1">{label}</p>
        <p className="text-4xl font-bold text-white animate-count-up">{value}</p>
        {sub && <p className="text-white/60 text-xs mt-2">{sub}</p>}
      </div>
      <div className="absolute top-4 right-5 opacity-20 z-0"><Icon size={40} color="white" /></div>
    </div>
  );
}

function ScoreBar({ label, value, max, color }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1.5">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="text-slate-500 font-semibold">{value} attempts</span>
      </div>
      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
        <div className="h-2.5 rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

function Empty({ text }) {
  return (
    <div className="text-center py-8 text-slate-300">
      <Inbox size={36} className="mx-auto mb-2" />
      <p className="text-sm">{text}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const { quizzes, results, deleteQuiz } = useQuizStore();

  const totalAttempts = results.length;
  const avgScore = results.length ? Math.round(results.reduce((s, r) => s + (r.score / r.total) * 100, 0) / results.length) : 0;
  const uniqueUsers = new Set(results.map((r) => r.userId)).size;
  const passRate = results.length ? Math.round((results.filter((r) => (r.score / r.total) * 100 >= 60).length / results.length) * 100) : 0;

  const subjectStats = quizzes.reduce((acc, q) => {
    const name = typeof q.subject === "object" ? q.subject?.name : q.subject;
    const qResults = results.filter((r) => r.quizId === q.id);
    acc[name] = (acc[name] || 0) + qResults.length;
    return acc;
  }, {});
  const maxSubjectCount = Math.max(...Object.values(subjectStats), 1);
  const subjectColors = ["#6366f1","#8b5cf6","#ec4899","#f59e0b","#10b981","#3b82f6"];

  const recentResults = [...results].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6);
  const topQuizzes = quizzes.map((q) => ({ ...q, attempts: results.filter((r) => r.quizId === q.id).length })).sort((a, b) => b.attempts - a.attempts).slice(0, 4);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-slate-100 px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800">Dashboard</h1>
            <p className="text-slate-400 text-sm">Welcome back, {user?.name}</p>
          </div>
          <Link href="/admin/quiz/new"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition hover:opacity-90"
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
            <PlusCircle size={16} /> New Quiz
          </Link>
        </div>

        <div className="px-8 py-8 space-y-8">
          {/* Metric Cards */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-5">
            <MetricCard label="Total Quizzes"  value={quizzes.length}  sub={`${quizzes.reduce((s,q)=>s+(q.questions?.length||0),0)} questions`} gradient="linear-gradient(135deg,#6366f1,#4f46e5)" icon={BookOpen} />
            <MetricCard label="Total Attempts" value={totalAttempts}   sub={`${uniqueUsers} unique users`} gradient="linear-gradient(135deg,#8b5cf6,#7c3aed)" icon={Users} />
            <MetricCard label="Average Score"  value={`${avgScore}%`}  sub={avgScore>=70?"Above target":"Needs improvement"} gradient={avgScore>=70?"linear-gradient(135deg,#10b981,#059669)":"linear-gradient(135deg,#f59e0b,#d97706)"} icon={TrendingUp} />
            <MetricCard label="Pass Rate"      value={`${passRate}%`}  sub="Score ≥ 60%" gradient="linear-gradient(135deg,#ec4899,#db2777)" icon={Award} />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-bold text-slate-800 mb-1">Attempts by Subject</h3>
              <p className="text-slate-400 text-xs mb-5">Quiz engagement per topic</p>
              {Object.keys(subjectStats).length === 0 ? <Empty text="No attempts yet" /> : (
                <div className="space-y-4">
                  {Object.entries(subjectStats).map(([subject, count], i) => (
                    <ScoreBar key={subject} label={subject} value={count} max={maxSubjectCount} color={subjectColors[i % subjectColors.length]} />
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-bold text-slate-800 mb-1">Score Distribution</h3>
              <p className="text-slate-400 text-xs mb-5">How users are performing</p>
              {results.length === 0 ? <Empty text="No data yet" /> : (
                <div className="space-y-4">
                  {[
                    { label: "Excellent (90-100%)", min: 90,        color: "#10b981" },
                    { label: "Good (70-89%)",       min: 70, max: 90, color: "#6366f1" },
                    { label: "Average (50-69%)",    min: 50, max: 70, color: "#f59e0b" },
                    { label: "Poor (<50%)",                  max: 50, color: "#ef4444" },
                  ].map(({ label, min = 0, max = 101, color }) => {
                    const count = results.filter((r) => { const p = (r.score/r.total)*100; return p>=min && p<max; }).length;
                    return <ScoreBar key={label} label={label} value={count} max={results.length} color={color} />;
                  })}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-bold text-slate-800 mb-1">Top Quizzes</h3>
              <p className="text-slate-400 text-xs mb-5">Most attempted quizzes</p>
              {topQuizzes.length === 0 ? <Empty text="No quizzes yet" /> : (
                <div className="space-y-3">
                  {topQuizzes.map((q, i) => (
                    <div key={q.id} className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
                        style={{ background: subjectColors[i % subjectColors.length] }}>{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-700 truncate">{q.quiz_name || q.title}</p>
                        <p className="text-xs text-slate-400">{typeof q.subject==="object"?q.subject?.name:q.subject} · {q.attempts} attempts</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Activity + Quiz Table */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-bold text-slate-800 mb-1">Recent Activity</h3>
              <p className="text-slate-400 text-xs mb-5">Latest quiz submissions</p>
              {recentResults.length === 0 ? <Empty text="No activity yet" /> : (
                <div className="space-y-3">
                  {recentResults.map((r) => {
                    const pct = Math.round((r.score / r.total) * 100);
                    const color = pct>=70?"#10b981":pct>=40?"#f59e0b":"#ef4444";
                    const bg    = pct>=70?"#f0fdf4":pct>=40?"#fffbeb":"#fef2f2";
                    return (
                      <div key={r.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                          style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
                          {r.userName?.[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-700 truncate">{r.userName}</p>
                          <p className="text-xs text-slate-400 truncate">{r.quizTitle}</p>
                        </div>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full shrink-0" style={{ color, background: bg }}>{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-bold text-slate-800 mb-5">All Quizzes</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left border-b border-slate-100">
                      {["Title","Subject","Attempts","Avg","Actions"].map((h) => (
                        <th key={h} className="pb-3 text-xs font-semibold text-slate-400 uppercase tracking-wide pr-4">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {quizzes.map((q) => {
                      const qResults = results.filter((r) => r.quizId === q.id);
                      const qAvg = qResults.length ? Math.round(qResults.reduce((s,r)=>s+(r.score/r.total)*100,0)/qResults.length) : null;
                      const subName = typeof q.subject==="object"?q.subject?.name:q.subject;
                      return (
                        <tr key={q.id} className="border-b border-slate-50 hover:bg-slate-50 transition">
                          <td className="py-3 pr-4 font-semibold text-slate-800 max-w-[120px] truncate">{q.quiz_name || q.title}</td>
                          <td className="py-3 pr-4"><span className="text-xs px-2 py-1 rounded-full font-medium bg-indigo-50 text-indigo-700">{subName}</span></td>
                          <td className="py-3 pr-4 text-slate-500">{qResults.length}</td>
                          <td className="py-3 pr-4">{qAvg!==null?<span className={`text-xs font-bold ${qAvg>=70?"text-green-600":qAvg>=40?"text-yellow-600":"text-red-500"}`}>{qAvg}%</span>:<span className="text-slate-300 text-xs">—</span>}</td>
                          <td className="py-3">
                            <div className="flex gap-1">
                              <Link href={`/admin/quiz/${q.id}`} className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition"><Pencil size={14} /></Link>
                              <button onClick={() => deleteQuiz(q.id)} className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition"><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {quizzes.length === 0 && <Empty text="No quizzes yet" />}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
