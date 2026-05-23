export interface User {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface Group {
  id: string;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface GroupMember {
  userId: string;
  name: string;
  email: string;
  role?: string;
}

export interface GroupDetail extends Group {
  members: GroupMember[];
}

export interface InvitePreview {
  token: string;
  groupId: string;
  groupName: string;
  expiresAt: string;
}

export interface InviteResponse {
  token: string;
  link: string;
  expiresAt: string;
}

export type IncomeType = "fixed" | "variable";
export type CategoryType = "fixed" | "variable" | "investment";

export interface Category {
  id: string;
  name: string;
  color: string;
  type: CategoryType;
  groupId?: string;
}

export interface Budget {
  id: string;
  groupId: string;
  year: number;
  month: number;
  notes?: string | null;
  createdAt?: string;
}

export interface IncomeSource {
  id: string;
  budgetId?: string;
  name: string;
  amount: number;
  type: IncomeType;
  contributorId?: string | null;
  contributor?: GroupMember | null;
}

export interface ExpenseItem {
  id: string;
  budgetId?: string;
  name: string;
  amount: number;
  categoryId?: string | null;
  category?: Category | null;
  dueDate?: string | null;
  notes?: string | null;
  isPaid: boolean;
  paidAt?: string | null;
}

export interface BudgetDetail extends Budget {
  incomeSources: IncomeSource[];
  expenseItems: ExpenseItem[];
}

export interface ExpenseByCategory {
  categoryId: string;
  categoryName: string;
  color: string;
  total: number;
}

export interface AllocationSuggestion {
  needs: number;
  wants: number;
  savings: number;
}

export interface BudgetSummary {
  totalIncome: number;
  totalExpenses: number;
  totalPaid: number;
  totalPending: number;
  balance: number;
  expensesByCategory: ExpenseByCategory[];
  allocationSuggestion: AllocationSuggestion | null;
}
