"use client";
import { useForm, useFieldArray } from "react-hook-form";
import { useSubjectStore } from "@/store/subjectStore";
import { useEffect } from "react";

export default function QuizForm({ defaultValues, onSubmit, submitLabel = "Save Quiz", isEdit = false }) {
  const { subjects, getSubjects } = useSubjectStore();
  console.log(defaultValues);

  const { register, control, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: defaultValues || {
      quiz: {
        quiz_name: "", subject_id: "", quiz_time: 60,
      },
      questions: [{ question: "", options: ["", "", "", ""], answer: 0, description: "", destroy: 0 }],
    },
  });

  const { fields, append, remove, replace } = useFieldArray({ control, name: "questions",
      keyName: "_id" 
   });

  useEffect(() => {
    setValue("quiz.subject_id", defaultValues?.subject_id || "")
    setValue("quiz.quiz_key", defaultValues?.quiz_key || "")
    setValue("quiz.quiz_name", defaultValues?.quiz_name || "")
    setValue("quiz.quiz_time", defaultValues?.quiz_time || 60)
    replace(defaultValues?.questions?.map(q => ({ ...q, destroy: 0 })) || [{ question: "", options: ["", "", "", ""], answer: 0, description: "" }])

  }, [defaultValues, setValue])

  const inputCls = "w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white transition";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Quiz Info */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs"
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>①</span>
          Quiz Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Title</label>
            <input {...register("quiz.quiz_name", { required: "Title is required" })} className={inputCls} placeholder="e.g. React Fundamentals" />
            {errors.quiz?.quiz_name && <p className="text-red-500 text-xs mt-1">{errors.quiz?.quiz_name.message}</p>}
          </div>
          <div onClick={() => !subjects.length && getSubjects()}>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Subject</label>
            <select {...register("quiz.subject_id")} className={inputCls}>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Duration (seconds / minutes)</label>
            <input type="text" {...register("quiz.quiz_time", { required: true, min: 10 })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Quiz Pass key</label>
            <input type="text" {...register("quiz.quiz_key", { required: true, min: 3 })} className={inputCls} />
          </div>
        </div>
      </div>

      {/* Questions */}
      {fields.map((field, qi) => {
        const isDestroyed = watch(`questions.${qi}.destroy`);

        if (isDestroyed) return;

        return <div key={field?._id + qi} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          {isEdit && field.id && <input type="text" value={qi?.id} hidden
            {...register(`questions.${qi}.id`)} />}
          <div className="flex items-center justify-between mb-5">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>{qi + 1}</span>
              Question {qi + 1}
            </h4>
            {fields.length > 1 && (
              <button type="button" onClick={() => {
                if (isEdit) {
                  setValue(`questions.${qi}.destroy`, 1, { shouldDirty: true });
                } else {
                  remove(qi)
                }
              }}
                className="text-xs px-3 py-1.5 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 font-semibold transition">
                Remove
              </button>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Question</label>
              <input {...register(`questions.${qi}.question`, { required: "Required" })} className={inputCls} placeholder="Enter your question" />
              {errors.questions?.[qi]?.question && <p className="text-red-500 text-xs mt-1">{errors.questions[qi].question.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wide">Options</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[0, 1, 2, 3].map((oi) => (
                  <div key={oi} className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
                      style={{ background: ["#6366f1", "#8b5cf6", "#ec4899", "#f59e0b"][oi] }}>
                      {String.fromCharCode(65 + oi)}
                    </span>
                    <input {...register(`questions.${qi}.options.${oi}`, { required: "Required" })}
                      className={inputCls} placeholder={`Option ${String.fromCharCode(65 + oi)}`} />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Correct Answer</label>
                <select {...register(`questions.${qi}.answer`, { valueAsNumber: true })} className={inputCls}>
                  {[0, 1, 2, 3].map((oi) => (
                    <option key={oi} value={oi}>Option {String.fromCharCode(65 + oi)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">Answer Description</label>
                <textarea {...register(`questions.${qi}.description`)} rows={2}
                  className={`${inputCls} resize-none`} placeholder="Explain why this answer is correct..." />
              </div>
            </div>
          </div>
        </div>
      })}

      <button type="button"
        onClick={() => append({ question: "", options: ["", "", "", ""], answer: 0, description: "" })}
        className="w-full border-2 border-dashed border-indigo-200 text-indigo-500 font-semibold py-3.5 rounded-2xl hover:bg-indigo-50 hover:border-indigo-400 transition text-sm">
        + Add Question
      </button>

      <button type="submit"
        className="w-full text-white font-semibold py-3.5 rounded-2xl transition hover:opacity-90 text-sm"
        style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
        {submitLabel}
      </button>
    </form >
  );
}
