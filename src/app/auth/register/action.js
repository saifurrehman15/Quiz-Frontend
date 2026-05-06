"use server";
import { apiFetch } from "@/utils/helpers/api-method";

export async function registerAction(data) {
  const result = await apiFetch({
    method: "POST",
    endpoint: "auth/register",
    data,
  });
  return result;
}
