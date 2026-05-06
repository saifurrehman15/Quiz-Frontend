"use server";
import { apiFetch } from "@/utils/helpers/api-method";

export async function loginAction(email, password) {
  const result = await apiFetch({
    method: "POST",
    endpoint: "auth/login",
    data: { email, password },
  });
  return result;
}
