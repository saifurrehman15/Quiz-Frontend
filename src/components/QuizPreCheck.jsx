"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff, ShieldCheck, ShieldAlert, Loader } from "lucide-react";

export default function QuizPreCheck({ quiz, grad, onCancel }) {
  const router = useRouter();
  const [status, setStatus] = useState("idle"); // idle | checking | ready | blocked
  const [reason, setReason] = useState("");

  const runChecks = async () => {
    setStatus("checking");

    // 1. Check mic permission
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      // Got mic — mute and release immediately, quiz page will re-grab
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      setStatus("blocked");
      setReason("Microphone access was denied. Please allow mic access and try again.");
      return;
    }

    // 2. Check SpeechRecognition is not active
    if (window.SpeechRecognition || window.webkitSpeechRecognition) {
      try {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        const sr = new SR();
        sr.onstart = () => {
          sr.stop();
          setStatus("blocked");
          setReason("Speech recognition is active. Please disable it and try again.");
        };
      } catch {}
    }

    // 3. Small delay then mark ready
    await new Promise((r) => setTimeout(r, 800));
    setStatus("ready");
  };

  const startQuiz = () => {
    const quizTime = encodeURIComponent(quiz?.quiz_time || "");
    router.push(`/quiz/${quiz.id}?quiz_time=${quizTime}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(15,23,42,0.8)", backdropFilter: "blur(8px)" }}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-fade-up">
        <div className="h-2" style={{ background: grad }} />
        <div className="p-8 text-center">

          {status === "idle" && (
            <>
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
                style={{ background: grad }}>
                <ShieldCheck size={28} color="white" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Security Check</h3>
              <p className="text-slate-500 text-sm mb-6">
                Before starting, we need to verify your environment. Make sure no AI extensions are active.
              </p>
              <ul className="text-left text-sm text-slate-600 space-y-2 mb-8 bg-slate-50 rounded-2xl p-4">
                <li className="flex items-center gap-2"><Mic size={14} className="text-indigo-500 shrink-0" /> Microphone will be held during quiz</li>
                <li className="flex items-center gap-2"><ShieldAlert size={14} className="text-indigo-500 shrink-0" /> AI extensions must be disabled</li>
                <li className="flex items-center gap-2"><ShieldCheck size={14} className="text-indigo-500 shrink-0" /> Tab switching will cancel the quiz</li>
              </ul>
              <button onClick={runChecks}
                className="w-full text-white font-semibold py-3 rounded-xl transition hover:opacity-90 mb-3"
                style={{ background: grad }}>
                Run Security Check
              </button>
              <button onClick={onCancel} className="w-full py-2.5 text-slate-500 text-sm font-medium hover:bg-slate-50 rounded-xl transition">
                Cancel
              </button>
            </>
          )}

          {status === "checking" && (
            <>
              <div className="w-16 h-16 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin mx-auto mb-6" />
              <h3 className="text-xl font-bold text-slate-800 mb-2">Checking...</h3>
              <p className="text-slate-500 text-sm">Verifying microphone and environment</p>
            </>
          )}

          {status === "ready" && (
            <>
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
                <ShieldCheck size={32} className="text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">All Clear!</h3>
              <p className="text-slate-500 text-sm mb-8">Your environment is secure. You can start the quiz now.</p>
              <button onClick={startQuiz}
                className="w-full text-white font-semibold py-3 rounded-xl transition hover:opacity-90"
                style={{ background: grad }}>
                Start Quiz
              </button>
            </>
          )}

          {status === "blocked" && (
            <>
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-5">
                <MicOff size={32} className="text-red-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Check Failed</h3>
              <p className="text-red-500 text-xs font-medium bg-red-50 px-4 py-2 rounded-xl mb-6">{reason}</p>
              <button onClick={runChecks}
                className="w-full text-white font-semibold py-3 rounded-xl transition hover:opacity-90 mb-3"
                style={{ background: "linear-gradient(135deg,#ef4444,#dc2626)" }}>
                Try Again
              </button>
              <button onClick={onCancel} className="w-full py-2.5 text-slate-500 text-sm font-medium hover:bg-slate-50 rounded-xl transition">
                Cancel
              </button>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
