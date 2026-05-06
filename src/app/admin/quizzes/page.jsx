"use client";
import { useQuizStore } from "@/store/quizStore";
import { useSubjectStore } from "@/store/subjectStore";
import { useEffect, useState } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import Link from "next/link";
import { Search, Inbox, PlusCircle } from "lucide-react";

const SUBJECT_COLORS = ["#6366f1","#8b5cf6","#ec4899","#f59e0b","#10b981","#3b82f6","#f97316","#06b6d4"];

export default function AllQuizzesPage() {
  const { quizzes, results, deleteQuiz, getQuiz } = useQuizStore();
  const { subjects, getSubjects } = useSubjectStore();
  const [search, setSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("All");

  useEffect(() => {
    getQuiz();
    getSubjects();
  }, []);

  const getSubjectName = (q) => typeof q?.subject === "object" ? q?.subject?.name : q?.subject;
  const getColor = (name) => {
    const idx = subjects.findIndex((s) => s.name === name);
    return SUBJECT_COLORS[idx % SUBJECT_COLORS.length] || "#8b5cf6";
  };

  const filtered = quizzes.filter((q) => {
    const name = getSubjectName(q) || "";
    const matchSubject = selectedSubject === "All" || name === selectedSubject;
    const matchSearch = (q.quiz_name || q.title || "").toLowerCase().includes(search.toLowerCase());
    return matchSubject && matchSearch;
  });

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-slate-100 px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800">All Quizzes</h1>
            <p className="text-slate-400 text-sm">{quizzes.length} quizzes total</p>
          </div>
          <Link href="/admin/quiz/new"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition hover:opacity-90"
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
            <PlusCircle size={16} /> New Quiz
          </Link>
        </div>

        <div className="px-8 py-8">
          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-6">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search quizzes..."
                className="border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white w-64" />
            </div>

            <div className="flex gap-2 flex-wrap">
              <button onClick={() => setSelectedSubject("All")}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition ${selectedSubject === "All" ? "text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-300"}`}
                style={selectedSubject === "All" ? { background: "linear-gradient(135deg,#6366f1,#8b5cf6)" } : {}}>
                All
              </button>
              {subjects.map((s, i) => (
                <button key={s.id} onClick={() => setSelectedSubject(s.name)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition ${selectedSubject === s.name ? "text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-300"}`}
                  style={selectedSubject === s.name ? { background: SUBJECT_COLORS[i % SUBJECT_COLORS.length] } : {}}>
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((q) => {
              const qResults = results.filter((r) => r.quizId === q.id);
              const avg = qResults.length ? Math.round(qResults.reduce((s, r) => s + (r.score / r.total) * 100, 0) / qResults.length) : null;
              const subjectName = getSubjectName(q);
              const color = getColor(subjectName);
              return (
                <div key={q.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition">
                  <div className="h-2" style={{ background: color }} />
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full text-white" style={{ background: color }}>
                        {subjectName}
                      </span>
                      {avg !== null && (
                        <span className={`text-xs font-bold ${avg >= 70 ? "text-green-600" : avg >= 40 ? "text-yellow-600" : "text-red-500"}`}>
                          avg {avg}%
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-slate-800 mb-3">{q.quiz_name || q.title}</h3>
                    <div className="flex gap-4 text-xs text-slate-500 mb-4">
                      <span>⏱ {q?.quiz_time || "—"}</span>
                      <span>{qResults.length} attempts</span>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/admin/quiz/${q.id}`}
                        className="flex-1 text-center text-sm font-semibold py-2 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition">
                        Edit
                      </Link>
                      <button onClick={() => deleteQuiz(q.id)}
                        className="flex-1 text-sm font-semibold py-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition">
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-20 text-slate-300">
              <Inbox size={48} className="mx-auto mb-3" />
              <p className="text-lg font-medium">No quizzes found</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
