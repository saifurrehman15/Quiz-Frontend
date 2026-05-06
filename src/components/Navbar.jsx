"use client";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, Trophy, LogOut, User } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => { logout(); router.push("/auth/login"); };

  return (
    <nav className="bg-white border-b border-slate-100 px-6 py-3.5 flex items-center justify-between shadow-sm sticky top-0 z-20">
      <Link href="/" className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold text-white"
          style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>Q</div>
        <span className="font-bold text-slate-800 text-base">QuizMaster</span>
      </Link>

      <div className="flex items-center gap-1">
        <Link href="/" className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition">
          <BookOpen size={15} /> Quizzes
        </Link>
        <Link href="/results" className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition">
          <Trophy size={15} /> My Results
        </Link>
      </div>

      {user && (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
              style={{ background: "linear-gradient(135deg,#f59e0b,#ef4444)" }}>
              {user.first_name?.[0]?.toUpperCase()}
            </div>
            <span className="text-sm font-medium text-slate-700 hidden md:block">{user.name}</span>
          </div>
          <button onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-700 px-3 py-1.5 rounded-xl hover:bg-slate-100 transition font-medium">
            <LogOut size={15} /> Sign out
          </button>
        </div>
      )}
    </nav>
  );
}
