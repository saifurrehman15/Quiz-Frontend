"use client";
import { useAuthStore } from "@/store/authStore";
import { useQuizStore } from "@/store/quizStore";
import AdminSidebar from "@/components/AdminSidebar";
import QuizForm from "@/components/QuizForm";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCallback } from "react";
import { apiFetch } from "@/utils/helpers/api-method";
import toast, { Toaster } from "react-hot-toast";
import { SquareCheck, X } from "lucide-react";
import axios from "axios";

export default function NewQuizPage() {
  const router = useRouter();

  const onSubmit = useCallback(async (data) => {
    try {
      const { success, message } = await apiFetch({
        endpoint: 'quiz/create',
        needToken: true,
        method: 'POST',
        data
      })
    

      if (!success) {
        console.log(message);
        toast(message, { icon: <SquareCheck /> })
      } else {
        toast(message, { icon: <X /> })
      }
    } catch (error) {
      console.log(error);
    }
  }, [])

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <Toaster />
      <main className="flex-1 overflow-auto">
        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-slate-100 px-8 py-4 flex items-center gap-3">
          <Link href="/admin" className="text-slate-400 hover:text-slate-600 transition text-sm">← Dashboard</Link>
          <span className="text-slate-300">/</span>
          <h1 className="text-xl font-bold text-slate-800">Create New Quiz</h1>
        </div>
        <div className="max-w-3xl mx-auto px-8 py-8">
          <QuizForm onSubmit={onSubmit} submitLabel="Create Quiz" />
        </div>
      </main>
    </div>
  );
}
