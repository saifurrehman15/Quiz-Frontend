"use client";
import { useQuizStore } from "@/store/quizStore";
import { useRouter, useParams } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import QuizForm from "@/components/QuizForm";
import Link from "next/link";
import { useEffect } from "react";
import { apiFetch } from "@/utils/helpers/api-method";

export default function EditQuizPage() {
  const { quiz, updateQuiz, getSingleQuiz } = useQuizStore();
  const router = useRouter();
  const { id } = useParams();

  useEffect(() => {
    if (id && !quiz) {
      getSingleQuiz(id)
    }
  }, [id])

  const onSubmit = async (data) => {
    try {
      delete data?.createdAt;
      delete data?.updatedAt
      const { success, message } = await apiFetch({
        endpoint: `quiz/update/${id}`,
        method: "PUT",
        needToken: true,
        data
      })
      console.log('DATA', data,message);

      if (success) {
        getSingleQuiz(id)
        console.log(message);
      }
    } catch (error) {
      console.log(error);

    }
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-slate-100 px-8 py-4 flex items-center gap-3">
          <Link href="/admin" className="text-slate-400 hover:text-slate-600 transition text-sm">← Dashboard</Link>
          <span className="text-slate-300">/</span>
          <h1 className="text-xl font-bold text-slate-800">Edit Quiz</h1>
        </div>
        <div className="max-w-3xl mx-auto px-8 py-8">
          <QuizForm isEdit={true} defaultValues={quiz} onSubmit={onSubmit} submitLabel="Update Quiz" />
        </div>
      </main>
    </div>
  );
}
