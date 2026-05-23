import { api } from "@/lib/api/axios";
import type { AuthResponse, User } from "@/lib/types";

export async function login(email: string, password: string) {
  const { data } = await api.post<AuthResponse>("/v1/auth/login", {
    email,
    password,
  });
  return data;
}

export async function register(name: string, email: string, password: string) {
  const { data } = await api.post<AuthResponse>("/v1/auth/register", {
    name,
    email,
    password,
  });
  return data;
}

export async function refreshAuth(refreshToken: string) {
  const { data } = await api.post<AuthResponse>("/v1/auth/refresh", {
    refreshToken,
  });
  return data;
}

export async function getMe() {
  const { data } = await api.get<User>("/v1/auth/me");
  return data;
}
