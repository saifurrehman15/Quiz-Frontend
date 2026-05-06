"use server";
import { apiFetch } from "@/utils/helpers/api-method";

export async function getCurrentUser() {
  const result = await apiFetch({
    method: "GET",
    endpoint: "user/current",
    needToken: true,
  });
  return result;
}
