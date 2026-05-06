"use client";
import { useSubjectStore } from "@/store/subjectStore";
import { useQuizStore } from "@/store/quizStore";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import AdminSidebar from "@/components/AdminSidebar";

const PRESET_COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#ef4444", "#f97316",
  "#f59e0b", "#10b981", "#06b6d4", "#3b82f6", "#64748b",
];

function SubjectModal({ subject, onClose, onSave }) {
  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    defaultValues: subject || { name: "", color: "#6366f1", icon: "📝" },
  });
  const selectedColor = watch("color");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)" }}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 animate-fade-up">
        <h3 className="text-xl font-bold text-slate-800 mb-6">
          {subject ? "Edit Subject" : "Create Subject"}
        </h3>

        <form onSubmit={handleSubmit(onSave)} className="space-y-5">
          {/* Preview */}
          <div className="flex items-center justify-center py-6 rounded-2xl mb-2"
            style={{ background: `${selectedColor}18`, border: `2px dashed ${selectedColor}40` }}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black text-white shadow-lg"
              style={{ background: `linear-gradient(135deg, ${selectedColor}, ${selectedColor}cc)` }}>
              {watch("icon") || "📝"}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Subject Name</label>
            <input {...register("name", { required: "Name is required" })}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. React, Python..." />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Icon / Emoji</label>
            <input {...register("icon", { required: "Icon is required" })}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. ⚛ or JS or 🐍" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wide">Color</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {PRESET_COLORS.map((c) => (
                <label key={c} className="cursor-pointer">
                  <input type="radio" {...register("color")} value={c} className="sr-only" />
                  <div className="w-8 h-8 rounded-xl transition-all hover:scale-110"
                    style={{
                      background: c,
                      outline: selectedColor === c ? `3px solid ${c}` : "none",
                      outlineOffset: "2px",
                    }} />
                </label>
              ))}
            </div>
            <input type="color" {...register("color")}
              className="w-full h-10 rounded-xl border border-slate-200 cursor-pointer px-1" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50 transition">
              Cancel
            </button>
            <button type="submit"
              className="flex-1 py-2.5 rounded-xl text-white font-semibold text-sm transition hover:opacity-90"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
              {subject ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function SubjectsPage() {
  const { subjects, addSubject, updateSubject, deleteSubject, getSubjects } = useSubjectStore();
  const { quizzes } = useQuizStore();
  const [modal, setModal] = useState(null); // null | "new" | subject object
  const [error, setError] = useState("");

  const handleSave = async (data) => {
    if (modal === "new") {
      const result = await addSubject(data);
      if (result?.error) { setError(result.error); return; }
    } else {
      updateSubject(modal.id, data);
    }
    setModal(null);
    setError("");
  };

  const handleDelete = (id) => {
    const inUse = quizzes.some((q) => {
      const subj = subjects.find((s) => s.id === id);
      return subj && q.subject === subj.name;
    });
    if (inUse) { setError("Cannot delete — subject is used by existing quizzes."); return; }
    deleteSubject(id);
  };

  useEffect(() => {
    if (subjects.length < 1) {
      getSubjects()
    }
  }, [])

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <main className="flex-1 overflow-auto">
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-slate-100 px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800">Subjects</h1>
            <p className="text-slate-400 text-sm">{subjects.length} subjects total</p>
          </div>
          <button onClick={() => { setError(""); setModal("new"); }}
            className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition hover:opacity-90"
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
            + New Subject
          </button>
        </div>

        <div className="px-8 py-8">
          {error && (
            <div className="mb-6 flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
              <span>⚠</span> {error}
              <button onClick={() => setError("")} className="ml-auto text-red-400 hover:text-red-600">✕</button>
            </div>
          )}

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Total Subjects", value: subjects.length, grad: "linear-gradient(135deg,#6366f1,#4f46e5)" },
              { label: "Total Quizzes", value: quizzes.length, grad: "linear-gradient(135deg,#8b5cf6,#7c3aed)" },
              { label: "Most Quizzes", value: (() => { const counts = subjects.map((s) => ({ name: s.name, c: quizzes.filter((q) => q.subject === s.name).length })); const top = counts.sort((a, b) => b.c - a.c)[0]; return top?.c ? top.name : "—"; })(), grad: "linear-gradient(135deg,#ec4899,#db2777)" },
              { label: "Unused", value: subjects.filter((s) => !quizzes.some((q) => q.subject === s.name)).length, grad: "linear-gradient(135deg,#f59e0b,#d97706)" },
            ].map(({ label, value, grad }) => (
              <div key={label} className="metric-card" style={{ background: grad }}>
                <p className="text-white/70 text-xs font-medium mb-1">{label}</p>
                <p className="text-2xl font-bold text-white truncate">{value}</p>
              </div>
            ))}
          </div>

          {/* Subjects grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {subjects?.map((subject) => {
              const quizCount = quizzes.filter((q) => q.subject === subject.name).length;
              return (
                <div key={subject.id}
                  className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition group">
                  {/* Color bar */}
                  <div className="h-2" style={{ background: subject.color }} />

                  <div className="p-5">
                    {/* Icon + name */}
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black text-white shrink-0 shadow-sm"
                        style={{ background: `linear-gradient(135deg, ${subject.color}, ${subject.color}bb)` }}>
                        {subject.icon}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800">{subject.name}</h3>
                        <p className="text-xs text-slate-400">{quizCount} {quizCount === 1 ? "quiz" : "quizzes"}</p>
                      </div>
                    </div>

                    {/* Quiz count bar */}
                    <div className="mb-4">
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div className="h-1.5 rounded-full transition-all"
                          style={{ width: `${Math.min((quizCount / Math.max(...subjects.map(s => quizzes.filter(q => q.subject === s.name).length), 1)) * 100, 100)}%`, background: subject.color }} />
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button onClick={() => { setError(""); setModal(subject); }}
                        className="flex-1 text-xs font-semibold py-2 rounded-xl transition"
                        style={{ background: `${subject.color}18`, color: subject.color }}>
                        Edit
                      </button>
                      <button onClick={() => handleDelete(subject.id)}
                        className="flex-1 text-xs font-semibold py-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition">
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Add new card */}
            <button onClick={() => { setError(""); setModal("new"); }}
              className="bg-white rounded-2xl border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 transition flex flex-col items-center justify-center gap-2 p-8 text-slate-400 hover:text-indigo-500 min-h-[160px]">
              <span className="text-3xl">+</span>
              <span className="text-sm font-semibold">New Subject</span>
            </button>
          </div>
        </div>
      </main>

      {modal && (
        <SubjectModal
          subject={modal === "new" ? null : modal}
          onClose={() => { setModal(null); setError(""); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
