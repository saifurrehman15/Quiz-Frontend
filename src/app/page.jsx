"use client";
import { useQuizStore } from "@/store/quizStore";
import { useAuthStore } from "@/store/authStore";
import Navbar from "@/components/Navbar";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Clock, Key, CheckCircle, ChevronRight, AlertCircle, X, Lock, Unlock, ShieldCheck, MonitorOff, Maximize, MouseOff, KeyboardOff, Puzzle } from "lucide-react";
import { apiFetch } from "@/utils/helpers/api-method";
import { getCurrentUser } from "./auth/actions";

const SUBJECT_GRADIENTS = {
  react: "linear-gradient(135deg,#3b82f6,#6366f1)",
  javascript: "linear-gradient(135deg,#f59e0b,#ef4444)",
  css: "linear-gradient(135deg,#ec4899,#8b5cf6)",
  html: "linear-gradient(135deg,#f97316,#ef4444)",
  typescript: "linear-gradient(135deg,#3b82f6,#06b6d4)",
  default: "linear-gradient(135deg,#8b5cf6,#6366f1)",
};

function QuizStartModal({ quiz, grad, onClose, onSuccess }) {
  const [step, setStep] = useState(quiz?.quiz_key ? "rules" : "rules"); // rules → key (if needed)
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const inputRef = useRef(null);
  const hasKey = !!quiz?.quiz_key;
  const subjectName = typeof quiz?.subject === "object" ? quiz?.subject?.name : quiz?.subject;

  useEffect(() => {
    if (step === "key") setTimeout(() => inputRef.current?.focus(), 100);
  }, [step]);

  const handleKeySubmit = (e) => {
    e.preventDefault();
    if (key.trim() === String(quiz?.quiz_key ?? "").trim()) {
      onSuccess();
    } else {
      setError("Incorrect key. Please try again.");
      setShake(true);
      setKey("");
      setTimeout(() => setShake(false), 500);
    }
  };

  const RULES = [
    { icon: <MonitorOff size={15} />,  text: "No tab switching or minimizing" },
    { icon: <Maximize size={15} />,    text: "Fullscreen must stay active" },
    { icon: <MouseOff size={15} />,    text: "Right-click not allowed" },
    { icon: <Puzzle size={15} />,      text: "Disable browser extensions" },
    { icon: <KeyboardOff size={15} />, text: "No keyboard shortcuts" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(15,23,42,0.75)", backdropFilter: "blur(8px)" }}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
        style={{ animation: shake ? "shake 0.4s ease" : "fadeInUp 0.3s ease" }}>
        <div className="h-2" style={{ background: grad }} />
        <div className="p-8">

          {/* Quiz info */}
          <div className="text-center mb-6">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg"
              style={{ background: grad }}>
              <ShieldCheck size={26} color="white" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-1">{quiz?.quiz_name}</h3>
            <p className="text-slate-400 text-xs">{subjectName}</p>
          </div>

          {step === "rules" && (
            <>
              <p className="text-sm font-semibold text-slate-700 mb-3">Quiz Rules — Please read carefully:</p>
              <div className="space-y-2 mb-5 max-h-48 overflow-y-auto pr-1">
                {RULES.map(({ icon, text }, i) => (
                  <div key={i} className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-2.5">
                    <span className="text-indigo-500 shrink-0">{icon}</span>
                    <span className="text-sm text-slate-700">{text}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-red-500 bg-red-50 px-4 py-2.5 rounded-xl mb-5 text-center font-medium">
                ⚠ Violating any rule will immediately cancel your quiz.
              </p>
              <button onClick={() => hasKey ? setStep("key") : onSuccess()}
                className="w-full text-white font-semibold py-3 rounded-xl transition hover:opacity-90 flex items-center justify-center gap-2"
                style={{ background: grad }}>
                {hasKey ? <>Next: Enter Key <ChevronRight size={16} /></> : <>I Understand, Start Quiz <ChevronRight size={16} /></>}
              </button>
              <button type="button" onClick={onClose}
                className="w-full py-2.5 mt-2 rounded-xl text-slate-500 text-sm font-medium hover:bg-slate-50 transition flex items-center justify-center gap-2">
                <X size={15} /> Cancel
              </button>
            </>
          )}

          {step === "key" && (
            <form onSubmit={handleKeySubmit} className="space-y-4">
              <p className="text-sm font-semibold text-slate-700 mb-1 text-center">Enter Quiz Access Key</p>
              <div>
                <input ref={inputRef} type="text" value={key}
                  onChange={(e) => { setKey(e.target.value); setError(""); }}
                  placeholder="Enter access key..."
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-sm text-center font-semibold tracking-widest focus:outline-none focus:border-indigo-500 transition" />
                {error && (
                  <p className="text-red-500 text-xs text-center mt-2 flex items-center justify-center gap-1">
                    <AlertCircle size={13} /> {error}
                  </p>
                )}
              </div>
              <button type="submit"
                className="w-full text-white font-semibold py-3 rounded-xl transition hover:opacity-90 flex items-center justify-center gap-2"
                style={{ background: grad }}>
                Start Quiz <ChevronRight size={16} />
              </button>
              <button type="button" onClick={() => setStep("rules")}
                className="w-full py-2.5 rounded-xl text-slate-500 text-sm font-medium hover:bg-slate-50 transition flex items-center justify-center gap-2">
                ← Back to Rules
              </button>
            </form>
          )}
        </div>
      </div>
      <style>{`@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}`}</style>
    </div>
  );
}

// FIXED LockedModal - Directly show unlock button when time is expired
function LockedModal({ onClose, isExpired, onUnlock, isUnlocking }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(15,23,42,0.7)", backdropFilter: "blur(6px)" }}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="h-2" style={{ background: isExpired ? "linear-gradient(135deg,#10b981,#059669)" : "linear-gradient(135deg,#ef4444,#dc2626)" }} />
        <div className="p-8 text-center">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg ${isExpired ? 'bg-green-500' : 'bg-red-500'}`}>
            {isExpired ? <Unlock size={26} color="white" /> : <Lock size={26} color="white" />}
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">
            {isExpired ? "Quiz Access Available" : "Quiz Access Locked"}
          </h3>
          <p className="text-slate-600 text-sm mb-4">
            {isExpired 
              ? "Your 24-hour restriction period has ended. You can now unlock and resume taking quizzes."
              : "You have been restricted from taking quizzes due to a policy violation."
            }
          </p>
          
          {isExpired ? (
            <>
              <div className="bg-green-50 rounded-xl p-4 mb-6">
                <p className="text-green-600 text-sm font-semibold mb-2">
                  ✓ Restriction period completed!
                </p>
                <p className="text-green-600 text-sm">
                  Click the button below to unlock your access
                </p>
              </div>
              <button 
                onClick={onUnlock}
                disabled={isUnlocking}
                className="w-full py-3 rounded-xl text-white font-semibold bg-green-500 hover:bg-green-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isUnlocking ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Unlocking...
                  </>
                ) : (
                  <>
                    <Unlock size={18} /> Unlock Now
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              <div className="bg-red-50 rounded-xl p-4 mb-6">
                <p className="text-red-600 text-sm font-semibold mb-1">Lockdown Period Active</p>
                <p className="text-red-500 text-xs mt-1">Please wait for 24 hours</p>
              </div>
              <button onClick={onClose}
                className="w-full py-3 rounded-xl text-white font-semibold bg-red-500 hover:bg-red-600 transition-all cursor-pointer">
                Got it
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function QuizListPage() {
  const { user, setUser } = useAuthStore();
  const { quizzes, getQuiz, results, getResults } = useQuizStore();
  const router = useRouter();
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showLockedModal, setShowLockedModal] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [remainingTime, setRemainingTime] = useState({ hours: 0, minutes: 0, isLocked: false, isExpired: false });

  // Function to clear cheating record from database
  const clearCheatingRecord = async () => {
    setIsUnlocking(true);
    try {
      const response = await apiFetch( {
        endpoint:"user/cheated/clear",
        method: "POST",
        needToken:true
      });
      
      console.log("Clear cheating response:", response);
      
      if (response.success) {
        // Update local user state by removing foundCheated
        if (setUser && user) {
          getCurrentUser().then((result) => {
            if (result.success && result.data) {
              setUser(result.data);
            }
          })
        }
        // Close modal and refresh state
        setShowLockedModal(false);
        setRemainingTime({ hours: 0, minutes: 0, isLocked: false, isExpired: false });
        
        alert("✓ Quiz access unlocked successfully!");
        
        // Refresh quizzes to ensure UI updates
        await getQuiz();
        await getResults?.();
        return true;
      } else {
        alert(response.message || "Failed to unlock. Please try again.");
      }
    } catch (error) {
      console.error("Failed to clear cheating record:", error);
      alert("An error occurred while unlocking. Please try again.");
    } finally {
      setIsUnlocking(false);
    }
    return false;
  };

  // Check if user is locked due to cheating
  const checkLockStatus = () => {
    console.log("User foundCheated:", user?.foundCheated);
    
    if (user?.foundCheated?.attemp_time) {
      const attemptTime = new Date(user.foundCheated.attemp_time);
      const currentTime = new Date();
      const diffInMs = currentTime - attemptTime;
      const hoursPassed = diffInMs / (1000 * 60 * 60);
      
      console.log("Hours passed:", hoursPassed);
      console.log("Attempt time:", attemptTime);
      console.log("Current time:", currentTime);
      
      if (hoursPassed < 24) {
        const remainingHours = 23 - Math.floor(hoursPassed);
        const remainingMinutes = 59 - Math.floor((diffInMs % (1000 * 60 * 60)) / (1000 * 60));
        console.log("Still locked. Remaining:", remainingHours, "h", remainingMinutes, "m");
        return { isLocked: true, hours: remainingHours, minutes: remainingMinutes, isExpired: false };
      } else {
        console.log("Time expired but record exists - Show unlock button");
        return { isLocked: true, hours: 0, minutes: 0, isExpired: true };
      }
    }
    console.log("No cheating record found");
    return { isLocked: false, hours: 0, minutes: 0, isExpired: false };
  };

  const attemptedIds = new Set(results.map((r) => r.id));
  const avgScore = results.length ? Math.round(results.reduce((s, r) => s + (r.score / r.total) * 100, 0) / results.length) : 0;

  useEffect(() => {
    setLoading(true);
    getQuiz().finally(() => setLoading(false))
    getResults?.()
  }, [user, getQuiz, getResults]);

  useEffect(() => {
    const { isLocked, hours, minutes, isExpired } = checkLockStatus();
    setRemainingTime({ hours, minutes, isLocked, isExpired });
    
    if (isLocked && !isExpired) {
      const interval = setInterval(() => {
        const { isLocked: stillLocked, hours: newHours, minutes: newMinutes, isExpired: newIsExpired } = checkLockStatus();
        setRemainingTime({ hours: newHours, minutes: newMinutes, isLocked: stillLocked, isExpired: newIsExpired });
        
        if (newIsExpired) {
          clearInterval(interval);
        }
      }, 60000);
      
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleStartClick = (quiz) => {
    console.log("Quiz clicked. isLocked:", remainingTime.isLocked);
    
    if (remainingTime.isLocked) {
      console.log("Opening locked modal");
      setShowLockedModal(true);
      return;
    }
    
    if (quiz?.quiz_key) {
      setSelectedQuiz(quiz);
    } else {
      setSelectedQuiz(quiz);
    }
  };

  const handleUnlock = async () => {
    console.log("Unlock button clicked");
    await clearCheatingRecord();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="px-6 py-10 max-w-6xl mx-auto">
        {/* Hero Section */}
        <div className="rounded-3xl p-8 mb-10 text-white relative overflow-hidden"
          style={{ background: remainingTime.isLocked && !remainingTime.isExpired
            ? "linear-gradient(135deg,#991b1b,#7f1d1d)" 
            : remainingTime.isLocked && remainingTime.isExpired
            ? "linear-gradient(135deg,#059669,#047857)"
            : "linear-gradient(135deg,#0f172a,#1e1b4b)" }}>
          
          <h2 className="text-3xl font-bold mb-1">Hey, {user?.first_name}!</h2>
          <p className="text-slate-400 mb-6">Ready to challenge yourself today?</p>
          
          {remainingTime.isLocked && !remainingTime.isExpired && (
            <div className="bg-red-500/20 backdrop-blur-sm rounded-xl p-4 mb-6 border border-red-400/30">
              <div className="flex items-center gap-3">
                <Lock size={20} className="text-red-300" />
                <div>
                  <p className="text-red-100 font-semibold">Quiz Access Restricted</p>
                  <p className="text-red-200 text-sm">
                    Unlocks in {remainingTime.hours}h {remainingTime.minutes}m
                  </p>
                </div>
              </div>
            </div>
          )}
          
          {remainingTime.isLocked && remainingTime.isExpired && (
            <div 
              className="bg-green-500/20 backdrop-blur-sm rounded-xl p-4 mb-6 border border-green-400/30 cursor-pointer hover:bg-green-500/30 transition"
              onClick={() => setShowLockedModal(true)}
            >
              <div className="flex items-center gap-3">
                <Unlock size={20} className="text-green-300" />
                <div>
                  <p className="text-green-100 font-semibold">Ready to Unlock!</p>
                  <p className="text-green-200 text-sm">
                    Your restriction period has ended. Click here to unlock and resume taking quizzes.
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <div className="flex gap-8">
            {[
              { label: "Quizzes Taken", value: results.length },
              { label: "Average Score", value: `${avgScore}%` },
              { label: "Available", value: quizzes.length },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-2xl font-bold text-white">{value}</p>
                <p className="text-slate-400 text-sm">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <h3 className="text-lg font-bold text-slate-800 mb-5">Available Quizzes</h3>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-pulse">
                <div className="h-28 bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-3 bg-slate-200 rounded-full w-3/4" />
                  <div className="h-3 bg-slate-100 rounded-full w-1/2" />
                  <div className="h-9 bg-slate-200 rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((quiz) => {
            const done = attemptedIds.has(quiz.id);
            const result = results.find((r) => r.id === quiz.id);
            const pct = result ? Math.round((result.score / result.total) * 100) : null;
            const subjectName = typeof quiz?.subject === "object" ? quiz?.subject?.name : quiz?.subject;
            const grad = SUBJECT_GRADIENTS[subjectName?.toLowerCase()] || SUBJECT_GRADIENTS.default;
            const hasKey = !!quiz?.quiz_key;
            const isLocked = remainingTime.isLocked;

            return (
              <div key={quiz.id}
                className={`bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col transition-all ${
                  isLocked 
                    ? "opacity-75 grayscale-[0.1]" 
                    : "hover:shadow-lg hover:-translate-y-1"
                }`}>
                <div className="h-28 flex items-center justify-between px-6 relative overflow-hidden" 
                  style={{ background: isLocked ? "linear-gradient(135deg,#6b7280,#4b5563)" : grad }}>
                  <div>
                    <p className="text-white/70 text-xs font-medium uppercase tracking-wider">{subjectName}</p>
                    <h4 className="text-white font-bold text-lg leading-tight mt-1">{quiz?.quiz_name}</h4>
                  </div>
                  {done && (
                    <div className="absolute top-3 right-3 bg-white/20 backdrop-blur text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                      <CheckCircle size={11} /> Done
                    </div>
                  )}
                  {hasKey && (
                    <div className="absolute bottom-3 right-3 bg-white/20 backdrop-blur text-white text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Key size={10} /> Key Required
                    </div>
                  )}
                  {isLocked && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <div className="bg-black/70 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-2">
                        <Lock size={14} className="text-red-400" />
                        <span className="text-white text-xs font-semibold">LOCKED</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                    <Clock size={14} />
                    <span>{quiz?.quiz_time || "—"}</span>
                  </div>

                  {done && pct !== null && (
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-slate-500 mb-1">
                        <span>Your score</span>
                        <span className="font-semibold">{pct}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                        <div className="h-1.5 rounded-full transition-all"
                          style={{ width: `${pct}%`, background: pct >= 70 ? "#10b981" : pct >= 40 ? "#f59e0b" : "#ef4444" }} />
                      </div>
                    </div>
                  )}

                  <button 
                    onClick={() => handleStartClick(quiz)}
                    disabled={isLocked}
                    className={`mt-auto text-center text-white text-sm font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2 ${
                      isLocked 
                        ? "bg-gray-400 cursor-not-allowed opacity-50" 
                        : "hover:opacity-90 cursor-pointer"
                    }`}
                    style={!isLocked ? { background: grad } : {}}>
                    {isLocked ? <Lock size={15} /> : done ? "Retake Quiz" : "Start Quiz"} 
                    {!isLocked && <ChevronRight size={15} />}
                  </button>
                </div>
              </div>
            );
          })}
          </div>
        )}
      </div>

      {selectedQuiz && (
        <QuizStartModal
          quiz={selectedQuiz}
          grad={SUBJECT_GRADIENTS[(typeof selectedQuiz?.subject === "object" ? selectedQuiz?.subject?.name : selectedQuiz?.subject)?.toLowerCase()] || SUBJECT_GRADIENTS.default}
          onClose={() => setSelectedQuiz(null)}
          onSuccess={() => { setSelectedQuiz(null); router.push(`/quiz/${selectedQuiz.id}?quiz_time=${encodeURIComponent(selectedQuiz?.quiz_time || "")}`); }}
        />
      )}

      {/* Modal - Make sure this renders */}
      {showLockedModal && (
        <LockedModal
          isExpired={remainingTime.isExpired}
          onClose={() => setShowLockedModal(false)}
          onUnlock={handleUnlock}
          isUnlocking={isUnlocking}
        />
      )}
    </div>
  );
}