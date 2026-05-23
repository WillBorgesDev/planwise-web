"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import {
  createExpense,
  deleteExpense,
  updateExpense,
} from "@/lib/api/expenses";
import { fromDateInputToISO } from "@/lib/formatters";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import type { Category, ExpenseItem } from "@/lib/types";
import {
  ExpenseFormDialog,
  type ExpenseFormData,
} from "@/components/budgets/expense-form-dialog";
import { ExpenseRow } from "@/components/budgets/expense-row";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface ExpenseTableProps {
  groupId: string;
  budgetId: string;
  expenses: ExpenseItem[];
  categories: Category[];
}

export function ExpenseTable({
  groupId,
  budgetId,
  expenses,
  categories,
}: ExpenseTableProps) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ExpenseItem | null>(null);
  const [deleting, setDeleting] = useState<ExpenseItem | null>(null);

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: queryKeys.budget(groupId, budgetId),
    });
    queryClient.invalidateQueries({
      queryKey: queryKeys.budgetSummary(groupId, budgetId),
    });
  };

  const toPayload = (data: ExpenseFormData) => ({
    name: data.name,
    amount: data.amount,
    categoryId: data.categoryId,
    dueDate: fromDateInputToISO(data.dueDate ?? ""),
    notes: data.notes || undefined,
  });

  const saveMutation = useMutation({
    mutationFn: async (data: ExpenseFormData) => {
      const payload = toPayload(data);
      if (editing) {
        return updateExpense(groupId, budgetId, editing.id, payload);
      }
      return createExpense(groupId, budgetId, payload);
    },
    onSuccess: () => {
      toast.success(editing ? "Despesa atualizada" : "Despesa adicionada");
      setDialogOpen(false);
      setEditing(null);
      invalidate();
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteExpense(groupId, budgetId, deleting!.id),
    onSuccess: () => {
      toast.success("Despesa removida");
      setDeleting(null);
      invalidate();
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Despesas</CardTitle>
        <Button
          size="sm"
          className="gap-1"
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Adicionar
        </Button>
      </CardHeader>
      <CardContent className="overflow-x-auto p-0 pb-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">Pago</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Vencimento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-24 text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center text-muted-foreground"
                >
                  Nenhuma despesa cadastrada
                </TableCell>
              </TableRow>
            )}
            {expenses.map((expense) => (
              <ExpenseRow
                key={expense.id}
                expense={expense}
                groupId={groupId}
                budgetId={budgetId}
                onEdit={(e) => {
                  setEditing(e);
                  setDialogOpen(true);
                }}
                onDelete={setDeleting}
              />
            ))}
          </TableBody>
        </Table>
      </CardContent>

      <ExpenseFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        categories={categories}
        expense={editing}
        loading={saveMutation.isPending}
        onSubmit={async (data) => {
          await saveMutation.mutateAsync(data);
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Excluir despesa"
        description={`Deseja excluir "${deleting?.name}"? Esta ação não pode ser desfeita.`}
        onConfirm={() => deleteMutation.mutate()}
        loading={deleteMutation.isPending}
      />
    </Card>
  );
}
