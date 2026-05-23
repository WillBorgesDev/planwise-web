export const queryKeys = {
  me: ["me"] as const,
  groups: ["groups"] as const,
  group: (id: string) => ["groups", id] as const,
  budgets: (groupId: string) => ["budgets", groupId] as const,
  budget: (groupId: string, budgetId: string) =>
    ["budgets", groupId, budgetId] as const,
  budgetSummary: (groupId: string, budgetId: string) =>
    ["budget-summary", groupId, budgetId] as const,
  categories: (groupId: string) => ["categories", groupId] as const,
  invite: (token: string) => ["invite", token] as const,
};
