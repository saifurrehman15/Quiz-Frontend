"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";

export default function QuizCancelledPage() {
  const router = useRouter();
  const [reason, setReason] = useState("");

  useEffect(() => {
    const r = sessionStorage.getItem("quiz_cancelled");
    if (!r) { router.replace("/"); return; }
    setReason(r);
  }, [router]);

  const handleBack = () => {
    sessionStorage.removeItem("quiz_cancelled");
    router.replace("/");
  };

  if (!reason) return null;

  return (
    <div className="h-screen flex items-center justify-center bg-slate-900">
      <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full mx-4 text-center">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-5">
          <ShieldAlert size={32} className="text-red-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Quiz Cancelled</h2>
        <p className="text-slate-500 text-sm mb-3">Your quiz was terminated due to a violation.</p>
        <p className="text-red-500 text-xs font-medium bg-red-50 px-4 py-2 rounded-xl mb-8">{reason}</p>
        <button onClick={handleBack}
          className="w-full text-white font-semibold py-3 rounded-xl transition hover:opacity-90"
          style={{ background: "linear-gradient(135deg,#ef4444,#dc2626)" }}>
          Back to Quizzes
        </button>
      </div>
    </div>
  );
}
