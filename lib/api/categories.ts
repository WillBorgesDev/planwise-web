import { api } from "@/lib/api/axios";
import type { Category, CategoryType } from "@/lib/types";

export async function getCategories(groupId: string) {
  const { data } = await api.get<Category[]>(`/v1/groups/${groupId}/categories`);
  return data;
}

export async function createCategory(
  groupId: string,
  payload: { name: string; color: string; type: CategoryType }
) {
  const { data } = await api.post<Category>(
    `/v1/groups/${groupId}/categories`,
    payload
  );
  return data;
}

export async function updateCategory(
  groupId: string,
  categoryId: string,
  payload: Partial<{ name: string; color: string; type: CategoryType }>
) {
  const { data } = await api.patch<Category>(
    `/v1/groups/${groupId}/categories/${categoryId}`,
    payload
  );
  return data;
}

export async function deleteCategory(groupId: string, categoryId: string) {
  await api.delete(`/v1/groups/${groupId}/categories/${categoryId}`);
}
