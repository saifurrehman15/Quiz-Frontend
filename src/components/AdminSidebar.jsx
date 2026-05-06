"use client";
import { useAuthStore } from "@/store/authStore";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, PlusCircle, BookOpen, Tag, BarChart2, LogOut } from "lucide-react";

const NAV = [
  { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/quiz/new", icon: PlusCircle, label: "Create Quiz" },
  { href: "/admin/quizzes", icon: BookOpen, label: "All Quizzes" },
  { href: "/admin/subjects", icon: Tag, label: "Subjects" },
  { href: "/admin/analytics", icon: BarChart2, label: "Analytics" },
];

export default function AdminSidebar() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    router.push("/auth/login");
  };

  return (
    <aside className="w-64 min-h-screen flex flex-col shrink-0"
      style={{ background: "linear-gradient(180deg,#0f172a 0%,#1e1b4b 100%)" }}>

      {/* Logo */}
      <div className="px-6 py-7 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg font-bold text-white"
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>Q</div>
          <div>
            <p className="text-white font-bold text-base leading-none">QuizMaster</p>
            <p className="text-indigo-400 text-xs mt-0.5">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-6 space-y-1">
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
          return (
            <Link key={href} href={href} className={`sidebar-link ${active ? "active" : ""}`}>
              <Icon size={18} className="shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="px-4 py-5 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
            style={{ background: "linear-gradient(135deg,#f59e0b,#ef4444)" }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <p className="text-white text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-indigo-400 text-xs truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="w-full text-sm text-slate-400 hover:text-white py-2 px-3 rounded-xl hover:bg-white/10 transition text-left flex items-center gap-2">
          <LogOut size={15} /> Sign out
        </button>
      </div>
    </aside>
  );
}
