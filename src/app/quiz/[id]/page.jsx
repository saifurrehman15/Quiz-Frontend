"use client";
import { useAuthStore } from "@/store/authStore";
import { useQuizStore } from "@/store/quizStore";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback, useRef, Suspense } from "react";
import { CheckCircle, XCircle, ChevronRight, Flag, Timer, ChevronDown, ChevronUp, Inbox, ShieldAlert } from "lucide-react";
import { apiFetch } from "@/utils/helpers/api-method";
import { getCurrentUser } from "@/app/auth/actions";

const SUBJECT_GRADIENTS = {
  react: "linear-gradient(135deg,#3b82f6,#6366f1)",
  javascript: "linear-gradient(135deg,#f59e0b,#ef4444)",
  css: "linear-gradient(135deg,#ec4899,#8b5cf6)",
  html: "linear-gradient(135deg,#f97316,#ef4444)",
  typescript: "linear-gradient(135deg,#3b82f6,#06b6d4)",
  default: "linear-gradient(135deg,#8b5cf6,#6366f1)",
};

export default function QuizPageWrapper() {
  return <Suspense><QuizPage /></Suspense>;
}

function QuizPage() {
  const { user, setUser } = useAuthStore();
  const { quizzes, questions, getQuestions, saveResult, getResults } = useQuizStore();
  const router = useRouter();
  const { id } = useParams();
  const searchParams = useSearchParams();

  const parseQuizTime = (val) => {
    if (!val) return null;
    const num = parseInt(val);
    if (!isNaN(num) && String(num) === val.trim()) return num;
    const minsMatch = val.match(/(\d+)\s*min/i);
    if (minsMatch) return parseInt(minsMatch[1]) * 60;
    const secsMatch = val.match(/(\d+)\s*sec/i);
    if (secsMatch) return parseInt(secsMatch[1]);
    return null;
  };

  const quizTimeSecs = parseQuizTime(searchParams.get("quiz_time"));
  const quiz = quizzes.find((q) => String(q.id) === String(id));

  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(null);
  const [showDesc, setShowDesc] = useState(false);
  const [finished, setFinished] = useState(false);
  const [finalAnswers, setFinalAnswers] = useState([]);
  const [blurred, setBlurred] = useState(false);

  const cancelledRef = useRef(false);
  const finishedRef = useRef(false);
  const micStreamRef = useRef(null);

  const subjectName = typeof quiz?.subject === "object" ? quiz?.subject?.name : quiz?.subject;
  const grad = SUBJECT_GRADIENTS[subjectName?.toLowerCase()] || SUBJECT_GRADIENTS.default;

  // ── Cancel ────────────────────────────────────────────────
  const cancelQuiz = useCallback(async (reason) => {
    if (cancelledRef.current || finishedRef.current) return;
    cancelledRef.current = true;
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    if (document.fullscreenElement) document.exitFullscreen();
    sessionStorage.setItem("quiz_cancelled", reason || "Quiz violation detected.");
    await apiFetch({ endpoint: "user/cheated", method: "POST", needToken: true, data: { reason } }).catch(() => { });
    getCurrentUser().then(result => {
      if (result.success && result.data) {
        setUser(result.data || [])
      }
    })
    router.replace("/quiz/cancelled");
  }, [router]);

  // ── Fullscreen ────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.requestFullscreen?.();
    const onFsChange = () => {
      if (!document.fullscreenElement && !cancelledRef.current && !finishedRef.current)
        cancelQuiz("You exited fullscreen mode.");
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      if (document.fullscreenElement) document.exitFullscreen();
    };
  }, [cancelQuiz]);

  // ── Keyboard ──────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e) => cancelQuiz(`Keyboard activity detected (${e.key}).`);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cancelQuiz]);

  // ── Right click ───────────────────────────────────────────
  useEffect(() => {
    const onCtx = (e) => { e.preventDefault(); cancelQuiz("Right-click detected."); };
    window.addEventListener("contextmenu", onCtx);
    return () => window.removeEventListener("contextmenu", onCtx);
  }, [cancelQuiz]);

  // ── Tab switch / visibility ───────────────────────────────
  useEffect(() => {
    const onVis = () => { if (document.hidden) cancelQuiz("You switched tabs or minimized the window."); };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [cancelQuiz]);

  // ── Window blur — cover screen when extension clicked ─────
  useEffect(() => {
    const onBlur = () => { if (!cancelledRef.current && !finishedRef.current) cancelQuiz(); };
    const onFocus = () => setBlurred(false);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  // ── Block copy / paste / select ───────────────────────────
  useEffect(() => {
    const block = (e) => e.preventDefault();
    document.addEventListener("copy", block);
    document.addEventListener("cut", block);
    document.addEventListener("paste", block);
    document.addEventListener("selectstart", block);
    return () => {
      document.removeEventListener("copy", block);
      document.removeEventListener("cut", block);
      document.removeEventListener("paste", block);
      document.removeEventListener("selectstart", block);
    };
  }, []);


  // ── Load questions ────────────────────────────────────────
  useEffect(() => {
    setLoading(true);
    getQuestions(id).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!loading && questions.length > 0 && timeLeft === null)
      setTimeLeft(quizTimeSecs ?? quiz?.duration ?? questions.length * 30);
  }, [loading, questions]);

  // ── Finish ────────────────────────────────────────────────
  const finish = useCallback(async (fa) => {
    finishedRef.current = true;
    setFinalAnswers(fa);
    setFinished(true);
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    if (document.fullscreenElement) document.exitFullscreen();
    const score = fa.filter((a, i) => Number(a) === Number(questions[i]?.answer)).length;
    const pct = Math.round((score / questions.length) * 100);
    if (user) {
      const { success, message } = await apiFetch({
        endpoint: "quiz/result/create",
        needToken: true,
        method: "POST",
        data: {
          quiz_id: id,
          score,
          total: questions.length,
          status: pct < 70 ? 'failed' : 'passed'
        }
      })
      console.log(message);

      if (success) {
        getResults();
        router.replace(`/quiz/result?score=${score}&questions=${questions.length}&subjectName=${subjectName}&quizName=${quiz?.quiz_name}`)
      }
    };
  }, [questions, user, quiz, id, saveResult, subjectName]);

  // ── Timer ─────────────────────────────────────────────────
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || finished || loading || selected !== null) return;
    const t = setTimeout(() => {
      if (timeLeft === 1) { const fa = [...answers]; while (fa.length < questions.length) fa.push(null); finish(fa); }
      setTimeLeft((v) => v - 1);
    }, 1000);
    return () => clearTimeout(t);
  }, [timeLeft, finished, loading, answers, questions, finish, selected]);

  // ── Loading ───────────────────────────────────────────────
  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
        <p className="text-slate-500 font-medium">Loading questions...</p>
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-slate-50 gap-4 text-slate-400">
        <Inbox size={48} />
        <p className="text-slate-700 font-semibold">No questions found for this quiz.</p>
        <button onClick={() => router.push("/")} className="px-6 py-2.5 rounded-xl text-white font-semibold hover:opacity-90 transition" style={{ background: grad }}>
          Back to Quizzes
        </button>
      </div>
    );
  }

  const question = questions[current];
  const correctIdx = Number(question.answer);
  const isAnswered = selected !== null;

  const handleSelect = (idx) => { if (!isAnswered) setSelected(idx); };
  const handleNext = () => {
    const newAnswers = [...answers, selected];
    if (current + 1 >= questions.length) { finish(newAnswers); return; }
    setAnswers(newAnswers); setCurrent((c) => c + 1); setSelected(null); setShowDesc(false);
  };

  const getOptionClass = (idx) => {
    if (!isAnswered) return "option-btn";
    if (idx === correctIdx) return "option-btn correct";
    if (idx === selected && idx !== correctIdx) return "option-btn wrong";
    return "option-btn dimmed";
  };
  const getOptionStyle = (idx) => {
    if (!isAnswered) return {};
    if (idx === correctIdx) return { borderColor: "#22c55e", background: "#f0fdf4", color: "#15803d" };
    if (idx === selected && idx !== correctIdx) return { borderColor: "#ef4444", background: "#fef2f2", color: "#b91c1c" };
    return { opacity: 0.45 };
  };

  // ── Finished ──────────────────────────────────────────────
  if (finished) {
    const score = finalAnswers.filter((a, i) => Number(a) === Number(questions[i]?.answer)).length;
    const pct = Math.round((score / questions.length) * 100);
    const msg = pct >= 80 ? "Excellent work!" : pct >= 60 ? "Good job!" : pct >= 40 ? "Keep practicing!" : "Don't give up!";
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-lg mx-auto px-4 py-16">
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
            <div className="h-3" style={{ background: grad }} />
            <div className="p-10 text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: pct >= 70 ? "#f0fdf4" : pct >= 40 ? "#fffbeb" : "#fef2f2" }}>
                {pct >= 60 ? <CheckCircle size={36} color="#10b981" /> : <XCircle size={36} color="#ef4444" />}
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-1">{msg}</h2>
              <p className="text-slate-400 mb-8">{quiz?.quiz_name || quiz?.title || "Quiz"}</p>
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
                  <span className="text-xs text-slate-400">{score}/{questions.length}</span>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-8 text-center">
                {[
                  { label: "Correct", value: score, color: "text-green-600", bg: "bg-green-50" },
                  { label: "Wrong", value: questions.length - score, color: "text-red-500", bg: "bg-red-50" },
                  { label: "Total", value: questions.length, color: "text-indigo-600", bg: "bg-indigo-50" },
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

  // ── Quiz screen ───────────────────────────────────────────
  const mins = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const secs = String(timeLeft % 60).padStart(2, "0");
  const timerDanger = timeLeft <= 10;
  const timerWarn = timeLeft <= 30 && !timerDanger;

  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden select-none"
      style={{ userSelect: "none" }}>

      {/* Blur overlay when window loses focus (extension clicked) */}
      {blurred && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4"
          style={{ background: "rgba(15,23,42,0.92)", backdropFilter: "blur(12px)" }}>
          <ShieldAlert size={48} className="text-yellow-400" />
          <p className="text-white text-xl font-bold">Click here to resume</p>
          <p className="text-slate-400 text-sm">Do not interact with other apps during the quiz</p>
          <button onClick={() => { window.focus(); setBlurred(false); }}
            className="mt-2 px-8 py-3 rounded-xl text-white font-semibold hover:opacity-90 transition"
            style={{ background: grad }}>
            Resume Quiz
          </button>
        </div>
      )}

      {/* Progress bar */}
      <div className="h-1 bg-slate-200 shrink-0">
        <div className="h-1 transition-all duration-500" style={{ width: `${(current / questions.length) * 100}%`, background: grad }} />
      </div>

      {/* Header */}
      <div className="shrink-0 px-6 py-4 flex items-center justify-between border-b border-slate-100 bg-white">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{subjectName}</p>
          <h2 className="text-lg font-bold text-slate-800">{quiz?.quiz_name || quiz?.title || "Quiz"}</h2>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-mono font-bold text-lg border-2 transition-all ${timerDanger ? "border-red-400 bg-red-50 text-red-600 animate-pulse" :
          timerWarn ? "border-yellow-400 bg-yellow-50 text-yellow-600" :
            "border-slate-200 bg-white text-slate-700"
          }`}>
          <Timer size={16} className={timerDanger ? "text-red-500" : "text-slate-400"} />
          {mins}:{secs}
        </div>
      </div>

      {/* Step dots */}
      <div className="shrink-0 flex items-center gap-1.5 px-6 py-3 bg-white border-b border-slate-100">
        {questions.map((_, i) => (
          <div key={i} className="h-1.5 flex-1 rounded-full transition-all"
            style={{ background: i <= current ? grad : "#e2e8f0", opacity: i > current ? 0.3 : 1 }} />
        ))}
        <span className="text-xs text-slate-400 ml-2 shrink-0">Q {current + 1}/{questions.length}</span>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-8 pt-8 pb-6">
              <div className="flex items-start gap-4 mb-8">
                <span className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0" style={{ background: grad }}>{current + 1}</span>
                <h3 className="text-lg font-semibold text-slate-800 leading-relaxed">{question.question}</h3>
              </div>
              <div className="space-y-3">
                {question.options.map((opt, idx) => (
                  <button key={idx} onClick={() => handleSelect(idx)} disabled={isAnswered}
                    className={getOptionClass(idx)} style={getOptionStyle(idx)}>
                    <span className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold shrink-0"
                      style={{
                        background: isAnswered && idx === correctIdx ? "#22c55e" : isAnswered && idx === selected && idx !== correctIdx ? "#ef4444" : "#f1f5f9",
                        color: isAnswered && (idx === correctIdx || idx === selected) ? "white" : "#64748b",
                      }}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1 text-left">{opt}</span>
                    {isAnswered && idx === correctIdx && <CheckCircle size={18} className="text-green-500 shrink-0" />}
                    {isAnswered && idx === selected && idx !== correctIdx && <XCircle size={18} className="text-red-500 shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            {isAnswered && question.description && (
              <div className="border-t border-slate-100 px-8 py-5">
                <button onClick={() => setShowDesc((s) => !s)}
                  className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition mb-3">
                  <span className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center">
                    {showDesc ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </span>
                  {showDesc ? "Hide" : "See"} Answer Description
                </button>
                {showDesc && (
                  <div className="p-4 rounded-2xl text-sm text-indigo-900 leading-relaxed"
                    style={{ background: "linear-gradient(135deg,#eef2ff,#f5f3ff)", border: "1px solid #c7d2fe" }}>
                    {question.description}
                  </div>
                )}
              </div>
            )}

            {isAnswered && (
              <div className="px-8 pb-8">
                <button onClick={handleNext}
                  className="w-full text-white font-semibold py-3.5 rounded-2xl transition hover:opacity-90 flex items-center justify-center gap-2"
                  style={{ background: grad }}>
                  {current + 1 >= questions.length ? <><Flag size={16} /> Finish Quiz</> : <>Next Question <ChevronRight size={16} /></>}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
