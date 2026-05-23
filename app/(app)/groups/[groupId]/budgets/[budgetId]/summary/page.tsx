"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { getBudget, getBudgetSummary } from "@/lib/api/budgets";
import { getGroup } from "@/lib/api/groups";
import { formatBRL, formatMonthYear, formatPercent } from "@/lib/formatters";
import { queryKeys } from "@/lib/query-keys";
import { CategoryChart } from "@/components/budgets/category-chart";
import { Header } from "@/components/layout/header";
import { LinkButton } from "@/components/ui/link-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function BudgetSummaryPage() {
  const params = useParams();
  const groupId = params.groupId as string;
  const budgetId = params.budgetId as string;

  const { data: group } = useQuery({
    queryKey: queryKeys.group(groupId),
    queryFn: () => getGroup(groupId),
  });

  const { data: budget } = useQuery({
    queryKey: queryKeys.budget(groupId, budgetId),
    queryFn: () => getBudget(groupId, budgetId),
  });

  const { data: summary, isLoading } = useQuery({
    queryKey: queryKeys.budgetSummary(groupId, budgetId),
    queryFn: () => getBudgetSummary(groupId, budgetId),
  });

  const title = budget
    ? `Resumo — ${formatMonthYear(budget.month, budget.year)}`
    : "Resumo";

  const spentPercent =
    summary && summary.totalIncome > 0
      ? (summary.totalExpenses / summary.totalIncome) * 100
      : 0;

  const ranked = [...(summary?.expensesByCategory ?? [])].sort(
    (a, b) => b.total - a.total
  );

  return (
    <>
      <Header
        title={title}
        description={group?.name}
        actions={
          <LinkButton
            href={`/groups/${groupId}/budgets/${budgetId}`}
            variant="outline"
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao orçamento
          </LinkButton>
        }
      />
      <div className="flex-1 space-y-6 p-4 md:p-6">
        {isLoading && <Skeleton className="h-64 w-full" />}

        {summary && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground">
                    Renda total
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {formatBRL(summary.totalIncome)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground">
                    Total gasto
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold tabular-nums">
                    {formatBRL(summary.totalExpenses)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground">
                    Sobra
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p
                    className={`text-2xl font-bold tabular-nums ${
                      summary.balance >= 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {formatBRL(summary.balance)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground">
                    % gasto da renda
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold tabular-nums">
                    {spentPercent.toFixed(1)}%
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Gastos por categoria</CardTitle>
                </CardHeader>
                <CardContent>
                  <CategoryChart data={summary.expensesByCategory} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Ranking de gastos</CardTitle>
                </CardHeader>
                <CardContent className="overflow-x-auto p-0 pb-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Categoria</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>%</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {ranked.length === 0 && (
                        <TableRow>
                          <TableCell
                            colSpan={3}
                            className="text-center text-muted-foreground"
                          >
                            Sem dados
                          </TableCell>
                        </TableRow>
                      )}
                      {ranked.map((item) => (
                        <TableRow key={item.categoryId}>
                          <TableCell>
                            <span className="flex items-center gap-2">
                              <span
                                className="inline-block h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: item.color }}
                              />
                              {item.categoryName}
                            </span>
                          </TableCell>
                          <TableCell className="tabular-nums">
                            {formatBRL(item.total)}
                          </TableCell>
                          <TableCell>
                            {formatPercent(item.total, summary.totalExpenses)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>

            {summary.allocationSuggestion ? (
              <Card>
                <CardHeader>
                  <CardTitle>Sugestão de alocação 50/30/20</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-lg border p-4">
                      <p className="text-sm text-muted-foreground">
                        Necessidades (50%)
                      </p>
                      <p className="text-xl font-semibold tabular-nums">
                        {formatBRL(summary.allocationSuggestion.needs)}
                      </p>
                    </div>
                    <div className="rounded-lg border p-4">
                      <p className="text-sm text-muted-foreground">
                        Desejos (30%)
                      </p>
                      <p className="text-xl font-semibold tabular-nums">
                        {formatBRL(summary.allocationSuggestion.wants)}
                      </p>
                    </div>
                    <div className="rounded-lg border p-4">
                      <p className="text-sm text-muted-foreground">
                        Poupança (20%)
                      </p>
                      <p className="text-xl font-semibold tabular-nums">
                        {formatBRL(summary.allocationSuggestion.savings)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="py-6 text-center text-muted-foreground">
                  Sugestão 50/30/20 indisponível quando a sobra é zero ou
                  negativa.
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </>
  );
}
