"use client"

import { CheckCircle, XCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

const SUBJECT_GRADIENTS = {
    react: "linear-gradient(135deg,#3b82f6,#6366f1)",
    javascript: "linear-gradient(135deg,#f59e0b,#ef4444)",
    css: "linear-gradient(135deg,#ec4899,#8b5cf6)",
    html: "linear-gradient(135deg,#f97316,#ef4444)",
    typescript: "linear-gradient(135deg,#3b82f6,#06b6d4)",
    default: "linear-gradient(135deg,#8b5cf6,#6366f1)",
};

const Result = () => {
    const params = useSearchParams()

    const router = useRouter()
    const queries = Object.fromEntries(params)
    const subjectName = queries?.subjectName || '';
    const quizName = queries?.quizName || ''
    const grad = SUBJECT_GRADIENTS[subjectName?.toLowerCase()] || SUBJECT_GRADIENTS.default;

    console.log(Object.fromEntries(params));

    const score = queries?.score;
    const questionsLength = queries?.questions
    const pct = Math.round((score / questionsLength) * 100);
    const msg = pct >= 80 ? "Excellent work!" : pct >= 60 ? "Good job!" : pct >= 40 ? "Keep practicing!" : "Don't give up!";


    if (score !== 0 && !score || questionsLength !== 0 && !questionsLength || !subjectName || !quizName) {
        return (
            <div className="min-h-screen bg-slate-50">

                <div className="max-w-lg mx-auto px-4 py-16">
                    <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
                        <div className="p-10 text-center">
                            <p className="text-lg mb-4 text-red-400">Something went wrong</p>
                            <div className="flex gap-3">
                                <button onClick={() => router.push("/")} className="flex-1 text-white font-semibold py-3 rounded-xl transition hover:opacity-90" style={{ background: grad }}>Back to Quizzes</button>
                                <button onClick={() => router.push("/results")} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 rounded-xl transition">My Results</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }
    return (
        <div className="min-h-screen bg-slate-50">
            <div className="max-w-lg mx-auto px-4 py-16">
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
                    <div className="h-3" style={{ background: grad }} />
                    <div className="p-10 text-center">
                        <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: pct >= 70 ? "#f0fdf4" : pct >= 40 ? "#fffbeb" : "#fef2f2" }}>
                            {pct >= 70 ? <CheckCircle size={36} color="#10b981" /> : <XCircle size={36} color="#ef4444" />}
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-1">{msg}</h2>
                        <p className="text-slate-400 mb-8">{quizName || "Quiz"}</p>
                        <div className="relative w-36 h-36 mx-auto mb-8">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                                <circle cx="60" cy="60" r="50" fill="none" stroke="#f1f5f9" strokeWidth="10" />
                                <circle cx="60" cy="60" r="50" fill="none" strokeWidth="10"
                                    stroke={pct >= 70 ? "#10b981" : pct >= 40 ? "#f59e0b" : "#ef4444"} strokeLinecap="round"
                                    strokeDasharray={`${2 * Math.PI * 50}`} strokeDashoffset={`${2 * Math.PI * 50 * (1 - pct / 100)}`}
                                    style={{ transition: "stroke-dashoffset 1s ease" }} />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-3xl font-bold text-slate-800">{pct}%</span>
                                <span className="text-xs text-slate-400">{score}/{questionsLength}</span>
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-3 mb-8 text-center">
                            {[
                                { label: "Correct", value: score, color: "text-green-600", bg: "bg-green-50" },
                                { label: "Wrong", value: questionsLength - score, color: "text-red-500", bg: "bg-red-50" },
                                { label: "Total", value: questionsLength, color: "text-indigo-600", bg: "bg-indigo-50" },
                            ].map(({ label, value, color, bg }) => (
                                <div key={label} className={`${bg} rounded-2xl py-3`}>
                                    <p className={`text-2xl font-bold ${color}`}>{value}</p>
                                    <p className="text-xs text-slate-500">{label}</p>
                                </div>
                            ))}
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => router.push("/")} className="flex-1 text-white font-semibold py-3 rounded-xl transition hover:opacity-90" style={{ background: grad }}>Back to Quizzes</button>
                            <button onClick={() => router.push("/results")} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 rounded-xl transition">My Results</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Result