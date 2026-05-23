"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createIncome,
  deleteIncome,
  updateIncome,
} from "@/lib/api/incomes";
import { formatBRL } from "@/lib/formatters";
import { getErrorMessage } from "@/lib/get-error-message";
import { INCOME_TYPE_LABELS } from "@/lib/constants";
import { queryKeys } from "@/lib/query-keys";
import type { GroupMember, IncomeSource } from "@/lib/types";
import { IncomeFormDialog } from "@/components/budgets/income-form-dialog";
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

interface IncomeTableProps {
  groupId: string;
  budgetId: string;
  incomes: IncomeSource[];
  members: GroupMember[];
}

export function IncomeTable({
  groupId,
  budgetId,
  incomes,
  members,
}: IncomeTableProps) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<IncomeSource | null>(null);
  const [deleting, setDeleting] = useState<IncomeSource | null>(null);

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: queryKeys.budget(groupId, budgetId),
    });
    queryClient.invalidateQueries({
      queryKey: queryKeys.budgetSummary(groupId, budgetId),
    });
  };

  const saveMutation = useMutation({
    mutationFn: async (data: {
      name: string;
      amount: number;
      type: "fixed" | "variable";
      contributorId?: string;
    }) => {
      if (editing) {
        return updateIncome(groupId, budgetId, editing.id, data);
      }
      return createIncome(groupId, budgetId, data);
    },
    onSuccess: () => {
      toast.success(editing ? "Receita atualizada" : "Receita adicionada");
      setDialogOpen(false);
      setEditing(null);
      invalidate();
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteIncome(groupId, budgetId, deleting!.id),
    onSuccess: () => {
      toast.success("Receita removida");
      setDeleting(null);
      invalidate();
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const getContributorName = (income: IncomeSource) => {
    if (income.contributor?.name) return income.contributor.name;
    const member = members.find((m) => m.userId === income.contributorId);
    return member?.name ?? "—";
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Receitas</CardTitle>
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
              <TableHead>Nome</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Contribuinte</TableHead>
              <TableHead className="w-24 text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {incomes.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Nenhuma receita cadastrada
                </TableCell>
              </TableRow>
            )}
            {incomes.map((income) => (
              <TableRow key={income.id}>
                <TableCell className="font-medium">{income.name}</TableCell>
                <TableCell className="tabular-nums">{formatBRL(income.amount)}</TableCell>
                <TableCell>{INCOME_TYPE_LABELS[income.type]}</TableCell>
                <TableCell>{getContributorName(income)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditing(income);
                        setDialogOpen(true);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleting(income)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

      <IncomeFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        members={members}
        income={editing}
        loading={saveMutation.isPending}
        onSubmit={async (data) => {
          await saveMutation.mutateAsync(data);
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Excluir receita"
        description={`Deseja excluir "${deleting?.name}"? Esta ação não pode ser desfeita.`}
        onConfirm={() => deleteMutation.mutate()}
        loading={deleteMutation.isPending}
      />
    </Card>
  );
}
