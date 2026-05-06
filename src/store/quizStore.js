import { apiFetch } from "@/utils/helpers/api-method";
import { create } from "zustand";

export const useQuizStore = create((set, get) => ({
  quizzes: [],
  quiz: null,
  results: [],
  questions: [],

  getQuiz: async () => {
    try {
      const { success, data,message } = await apiFetch({
        endpoint: "quiz/show",
        needToken: true,
      });
      console.log('QUIZ CHECK', message, success, data);

      if (success) set({ quizzes: data });
      return data || [];
    } catch (error) {
      console.log(error);
    }
  },

  getSingleQuiz: async (id) => {
    if (!id) throw new Error("ID is required!");

    const { success, data } = await apiFetch({
      endpoint: `quiz/show/${id}`,
      needToken: true,
    });

    if (success) set({ quiz: data });
  },

  getQuestions: async (id) => {
    if (!id) throw new Error("ID is required!");
    const { success, data } = await apiFetch({
      endpoint: `questions/show/${id}`,
      needToken: true,
    });
    if (success) set({ questions: data });
  },

  saveResult: (result) => {
    set({ results: [...get().results, { ...result, id: Date.now(), date: new Date().toISOString() }] });
  },

  getResults: async () => {
    try {
      const { success, data, message } = await apiFetch({
        endpoint: 'quiz/result/show',
        needToken: true
      })
      console.log('check', message, success, data);

      if (success) {
        set({ results: data })
      }

      return data || []
    } catch (error) {
      console.log(error);
    }
  }
}));
