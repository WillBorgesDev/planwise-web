import { api } from "@/lib/api/axios";
import type { Budget, BudgetDetail, BudgetSummary } from "@/lib/types";

export async function getBudgets(groupId: string) {
  const { data } = await api.get<Budget[]>(`/v1/groups/${groupId}/budgets`);
  return data;
}

export async function getBudget(groupId: string, budgetId: string) {
  const { data } = await api.get<BudgetDetail>(
    `/v1/groups/${groupId}/budgets/${budgetId}`
  );
  return data;
}

export async function getBudgetSummary(groupId: string, budgetId: string) {
  const { data } = await api.get<BudgetSummary>(
    `/v1/groups/${groupId}/budgets/${budgetId}/summary`
  );
  return data;
}

export async function createBudget(
  groupId: string,
  payload: { year: number; month: number; notes?: string }
) {
  const { data } = await api.post<Budget>(
    `/v1/groups/${groupId}/budgets`,
    payload
  );
  return data;
}

export async function copyBudget(
  groupId: string,
  payload: { sourceBudgetId: string; year: number; month: number }
) {
  const { data } = await api.post<Budget>(
    `/v1/groups/${groupId}/budgets/copy`,
    payload
  );
  return data;
}

export async function deleteBudget(groupId: string, budgetId: string) {
  await api.delete(`/v1/groups/${groupId}/budgets/${budgetId}`);
}
