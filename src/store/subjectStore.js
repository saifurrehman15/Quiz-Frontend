import { create } from "zustand";
import { apiFetch } from "@/utils/helpers/api-method";

export const useSubjectStore = create((set, get) => ({
  subjects: [],

  getSubjects: async () => {
    const { success, data } = await apiFetch({
      endpoint: "subject/show",
      needToken: true,
    });
    if (success) set({ subjects: data });
  },

  addSubject: async (subject) => {
    delete subject.icon
    const { success, data, message } = await apiFetch({
      method: "POST",
      endpoint: "subject/create",
      needToken: true,
      data: subject,
    });
    console.log('MESSAGE',message);
    
    if (!success) return { error: message || "Failed to create subject" };
    set({ subjects: [...get().subjects, data] });
    return { success: true };
  },

  updateSubject: (id, updated) => {
    set({ subjects: get().subjects.map((s) => (s.id === id ? { ...s, ...updated } : s)) });
  },

  deleteSubject: (id) => {
    set({ subjects: get().subjects.filter((s) => s.id !== id) });
  },
}));
