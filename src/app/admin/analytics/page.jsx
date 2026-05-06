"use client";
import { useQuizStore } from "@/store/quizStore";
import AdminSidebar from "@/components/AdminSidebar";

function StatRow({ label, value, pct, color }) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-sm text-slate-600 w-36 shrink-0">{label}</span>
      <div className="flex-1 bg-slate-100 rounded-full h-3 overflow-hidden">
        <div className="h-3 rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-sm font-bold text-slate-700 w-10 text-right">{value}</span>
    </div>
  );
}

export default function AnalyticsPage() {
  const { quizzes, results } = useQuizStore();

  const totalAttempts = results.length;
  const avgScore = totalAttempts ? Math.round(results.reduce((s, r) => s + (r.score / r.total) * 100, 0) / totalAttempts) : 0;
  const passRate = totalAttempts ? Math.round(results.filter((r) => (r.score / r.total) * 100 >= 60).length / totalAttempts * 100) : 0;

  // Per-quiz analytics
  const quizAnalytics = quizzes.map((q) => {
    const qr = results.filter((r) => r.quizId === q.id);
    const avg = qr.length ? Math.round(qr.reduce((s, r) => s + (r.score / r.total) * 100, 0) / qr.length) : 0;
    return { ...q, attempts: qr.length, avg };
  }).sort((a, b) => b.attempts - a.attempts);

  // Per-question difficulty (across all quizzes)
  const questionStats = quizzes.flatMap((q) =>
    q.questions.map((ques, qi) => {
      const qr = results.filter((r) => r.quizId === q.id && r.answers);
      const correct = qr.filter((r) => r.answers?.[qi] === ques.correct).length;
      const total = qr.length;
      return { quiz: q.title, question: ques.question.slice(0, 40) + "...", correctRate: total ? Math.round((correct / total) * 100) : null, total };
    })
  ).filter((s) => s.total > 0).sort((a, b) => a.correctRate - b.correctRate).slice(0, 6);

  const maxAttempts = Math.max(...quizAnalytics.map((q) => q.attempts), 1);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-slate-100 px-8 py-4">
          <h1 className="text-xl font-bold text-slate-800">Analytics</h1>
          <p className="text-slate-400 text-sm">Deep dive into quiz performance</p>
        </div>

        <div className="px-8 py-8 space-y-8">
          {/* KPI row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[
              { label: "Total Attempts",  value: totalAttempts, icon: "✍️", grad: "linear-gradient(135deg,#6366f1,#4f46e5)" },
              { label: "Avg Score",       value: `${avgScore}%`, icon: "📊", grad: avgScore>=70?"linear-gradient(135deg,#10b981,#059669)":"linear-gradient(135deg,#f59e0b,#d97706)" },
              { label: "Pass Rate",       value: `${passRate}%`, icon: "🏆", grad: "linear-gradient(135deg,#ec4899,#db2777)" },
              { label: "Active Quizzes",  value: quizzes.length, icon: "📚", grad: "linear-gradient(135deg,#8b5cf6,#7c3aed)" },
            ].map(({ label, value, icon, grad }) => (
              <div key={label} className="metric-card" style={{ background: grad }}>
                <div className="absolute top-4 right-5 text-3xl opacity-25">{icon}</div>
                <p className="text-white/70 text-xs font-medium mb-1 relative z-10">{label}</p>
                <p className="text-4xl font-bold text-white relative z-10">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quiz Performance */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-bold text-slate-800 mb-1">Quiz Performance</h3>
              <p className="text-slate-400 text-xs mb-6">Attempts & average scores per quiz</p>
              {quizAnalytics.length === 0 ? (
                <div className="text-center py-10 text-slate-300"><div className="text-4xl mb-2">📭</div><p className="text-sm">No data</p></div>
              ) : (
                <div className="space-y-5">
                  {quizAnalytics.map((q, i) => {
                    const colors = ["#6366f1","#8b5cf6","#ec4899","#f59e0b","#10b981","#3b82f6"];
                    return (
                      <div key={q.id}>
                        <div className="flex justify-between text-sm mb-1.5">
                          <span className="font-semibold text-slate-700 truncate max-w-[180px]">{q.title}</span>
                          <div className="flex gap-3 shrink-0">
                            <span className="text-slate-400">{q.attempts} attempts</span>
                            <span className="font-bold" style={{ color: q.avg>=70?"#10b981":q.avg>=40?"#f59e0b":"#ef4444" }}>{q.avg}%</span>
                          </div>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                          <div className="h-2.5 rounded-full" style={{ width: `${(q.attempts/maxAttempts)*100}%`, background: colors[i%colors.length] }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Hardest Questions */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-bold text-slate-800 mb-1">Hardest Questions</h3>
              <p className="text-slate-400 text-xs mb-6">Questions with lowest correct rate</p>
              {questionStats.length === 0 ? (
                <div className="text-center py-10 text-slate-300"><div className="text-4xl mb-2">📭</div><p className="text-sm">No data</p></div>
              ) : (
                <div className="space-y-4">
                  {questionStats.map((s, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-600 truncate max-w-[220px]">{s.question}</span>
                        <span className="font-bold shrink-0 ml-2" style={{ color: s.correctRate>=70?"#10b981":s.correctRate>=40?"#f59e0b":"#ef4444" }}>
                          {s.correctRate}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div className="h-2 rounded-full" style={{ width: `${s.correctRate}%`, background: s.correctRate>=70?"#10b981":s.correctRate>=40?"#f59e0b":"#ef4444" }} />
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{s.quiz} · {s.total} attempts</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Score distribution table */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h3 className="font-bold text-slate-800 mb-1">Score Distribution</h3>
            <p className="text-slate-400 text-xs mb-6">Breakdown of all user scores</p>
            <div className="space-y-4">
              {[
                { label: "Excellent  90–100%", min: 90, color: "#10b981" },
                { label: "Good       70–89%",  min: 70, max: 90, color: "#6366f1" },
                { label: "Average    50–69%",  min: 50, max: 70, color: "#f59e0b" },
                { label: "Below avg  30–49%",  min: 30, max: 50, color: "#f97316" },
                { label: "Poor       0–29%",   max: 30, color: "#ef4444" },
              ].map(({ label, min = 0, max = 101, color }) => {
                const count = results.filter((r) => { const p = (r.score/r.total)*100; return p>=min && p<max; }).length;
                return <StatRow key={label} label={label} value={count} pct={totalAttempts ? (count/totalAttempts)*100 : 0} color={color} />;
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
