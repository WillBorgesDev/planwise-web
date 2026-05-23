"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { BarChart3 } from "lucide-react";
import { getBudget, getBudgetSummary } from "@/lib/api/budgets";
import { getCategories } from "@/lib/api/categories";
import { getGroup } from "@/lib/api/groups";
import { formatMonthYear } from "@/lib/formatters";
import { queryKeys } from "@/lib/query-keys";
import { Header } from "@/components/layout/header";
import { BudgetSummaryCards } from "@/components/budgets/budget-summary-cards";
import { ExpenseTable } from "@/components/budgets/expense-table";
import { IncomeTable } from "@/components/budgets/income-table";
import { LinkButton } from "@/components/ui/link-button";
import { Skeleton } from "@/components/ui/skeleton";

export default function BudgetDetailPage() {
  const params = useParams();
  const groupId = params.groupId as string;
  const budgetId = params.budgetId as string;

  const { data: group } = useQuery({
    queryKey: queryKeys.group(groupId),
    queryFn: () => getGroup(groupId),
  });

  const { data: budget, isLoading: budgetLoading } = useQuery({
    queryKey: queryKeys.budget(groupId, budgetId),
    queryFn: () => getBudget(groupId, budgetId),
  });

  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: queryKeys.budgetSummary(groupId, budgetId),
    queryFn: () => getBudgetSummary(groupId, budgetId),
  });

  const { data: categories } = useQuery({
    queryKey: queryKeys.categories(groupId),
    queryFn: () => getCategories(groupId),
  });

  const title = budget
    ? formatMonthYear(budget.month, budget.year)
    : "Orçamento";

  return (
    <>
      <Header
        title={title}
        description={group?.name}
        actions={
          <LinkButton
            href={`/groups/${groupId}/budgets/${budgetId}/summary`}
            variant="outline"
            className="gap-2"
          >
            <BarChart3 className="h-4 w-4" />
            Ver resumo completo
          </LinkButton>
        }
      />
      <div className="flex-1 p-4 md:p-6">
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <aside>
            {summaryLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : summary ? (
              <BudgetSummaryCards
                compact
                items={[
                  { label: "Renda total", value: summary.totalIncome },
                  {
                    label: "Total gasto",
                    value: summary.totalExpenses,
                    variant: "danger",
                  },
                  {
                    label: "Total pago",
                    value: summary.totalPaid,
                    variant: "success",
                  },
                  {
                    label: "Pendente",
                    value: summary.totalPending,
                    variant: "warning",
                  },
                  {
                    label: "Sobra",
                    value: summary.balance,
                    variant: summary.balance >= 0 ? "success" : "danger",
                  },
                ]}
              />
            ) : null}
          </aside>

          <div className="space-y-6">
            {budgetLoading || !budget ? (
              <>
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-48 w-full" />
              </>
            ) : (
              <>
                <IncomeTable
                  groupId={groupId}
                  budgetId={budgetId}
                  incomes={budget.incomeSources}
                  members={group?.members ?? []}
                />
                <ExpenseTable
                  groupId={groupId}
                  budgetId={budgetId}
                  expenses={budget.expenseItems}
                  categories={categories ?? []}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
