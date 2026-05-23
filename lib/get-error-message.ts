import { isAxiosError } from "axios";

export function getErrorMessage(error: unknown, fallback = "Ocorreu um erro"): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as { message?: string | string[] };
    if (Array.isArray(data?.message)) return data.message.join(", ");
    if (typeof data?.message === "string") return data.message;
    if (error.response?.status === 401) return "Credenciais inválidas";
    if (error.response?.status === 403) return "Acesso negado";
    if (error.response?.status === 404) return "Recurso não encontrado";
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
