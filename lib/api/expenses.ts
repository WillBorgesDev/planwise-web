import { api } from "@/lib/api/axios";
import type { ExpenseItem } from "@/lib/types";

export async function createExpense(
  groupId: string,
  budgetId: string,
  payload: {
    name: string;
    amount: number;
    categoryId?: string;
    dueDate?: string;
    notes?: string;
  }
) {
  const { data } = await api.post<ExpenseItem>(
    `/v1/groups/${groupId}/budgets/${budgetId}/expenses`,
    payload
  );
  return data;
}

export async function updateExpense(
  groupId: string,
  budgetId: string,
  expenseId: string,
  payload: Partial<{
    name: string;
    amount: number;
    categoryId: string | null;
    dueDate: string | null;
    notes: string | null;
  }>
) {
  const { data } = await api.patch<ExpenseItem>(
    `/v1/groups/${groupId}/budgets/${budgetId}/expenses/${expenseId}`,
    payload
  );
  return data;
}

export async function toggleExpensePaid(
  groupId: string,
  budgetId: string,
  expenseId: string
) {
  const { data } = await api.patch<ExpenseItem>(
    `/v1/groups/${groupId}/budgets/${budgetId}/expenses/${expenseId}/toggle-paid`
  );
  return data;
}

export async function deleteExpense(
  groupId: string,
  budgetId: string,
  expenseId: string
) {
  await api.delete(
    `/v1/groups/${groupId}/budgets/${budgetId}/expenses/${expenseId}`
  );
}
