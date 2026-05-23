import { api } from "@/lib/api/axios";
import type { IncomeSource, IncomeType } from "@/lib/types";

export async function createIncome(
  groupId: string,
  budgetId: string,
  payload: {
    name: string;
    amount: number;
    type: IncomeType;
    contributorId?: string;
  }
) {
  const { data } = await api.post<IncomeSource>(
    `/v1/groups/${groupId}/budgets/${budgetId}/incomes`,
    payload
  );
  return data;
}

export async function updateIncome(
  groupId: string,
  budgetId: string,
  incomeId: string,
  payload: Partial<{
    name: string;
    amount: number;
    type: IncomeType;
    contributorId: string | null;
  }>
) {
  const { data } = await api.patch<IncomeSource>(
    `/v1/groups/${groupId}/budgets/${budgetId}/incomes/${incomeId}`,
    payload
  );
  return data;
}

export async function deleteIncome(
  groupId: string,
  budgetId: string,
  incomeId: string
) {
  await api.delete(
    `/v1/groups/${groupId}/budgets/${budgetId}/incomes/${incomeId}`
  );
}
