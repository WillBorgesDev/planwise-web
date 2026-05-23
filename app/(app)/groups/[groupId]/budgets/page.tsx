"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteBudget, getBudgets } from "@/lib/api/budgets";
import { getGroup } from "@/lib/api/groups";
import { formatMonthYear } from "@/lib/formatters";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { Header } from "@/components/layout/header";
import { CopyBudgetDialog } from "@/components/budgets/copy-budget-dialog";
import { CreateBudgetDialog } from "@/components/budgets/create-budget-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function BudgetsListPage() {
  const params = useParams();
  const groupId = params.groupId as string;
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: group } = useQuery({
    queryKey: queryKeys.group(groupId),
    queryFn: () => getGroup(groupId),
  });

  const { data: budgets, isLoading } = useQuery({
    queryKey: queryKeys.budgets(groupId),
    queryFn: () => getBudgets(groupId),
  });

  const deleteMutation = useMutation({
    mutationFn: (budgetId: string) => deleteBudget(groupId, budgetId),
    onSuccess: () => {
      toast.success("Orçamento excluído");
      setDeletingId(null);
      queryClient.invalidateQueries({ queryKey: queryKeys.budgets(groupId) });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const sorted = [...(budgets ?? [])].sort(
    (a, b) => b.year - a.year || b.month - a.month
  );

  return (
    <>
      <Header
        title="Orçamentos"
        description={group?.name ?? "Carregando..."}
        actions={
          <div className="flex flex-wrap gap-2">
            <CopyBudgetDialog groupId={groupId} budgets={sorted} />
            <CreateBudgetDialog groupId={groupId} />
          </div>
        }
      />
      <div className="flex-1 p-4 md:p-6">
        {isLoading && (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        )}
        {!isLoading && sorted.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
            <p className="mb-4 text-muted-foreground">
              Nenhum orçamento mensal ainda.
            </p>
            <CreateBudgetDialog groupId={groupId} />
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((budget) => (
            <Card key={budget.id} className="relative">
              <Link href={`/groups/${groupId}/budgets/${budget.id}`}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-base">
                    {formatMonthYear(budget.month, budget.year)}
                  </CardTitle>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {budget.notes && (
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {budget.notes}
                    </p>
                  )}
                </CardContent>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-2 top-2"
                onClick={() => setDeletingId(budget.id)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </Card>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={!!deletingId}
        onOpenChange={(o) => !o && setDeletingId(null)}
        title="Excluir orçamento"
        description="Todas as receitas e despesas deste mês serão excluídas."
        onConfirm={() => deleteMutation.mutate(deletingId!)}
        loading={deleteMutation.isPending}
      />
    </>
  );
}
