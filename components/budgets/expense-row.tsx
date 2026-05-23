"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { toggleExpensePaid } from "@/lib/api/expenses";
import { formatBRL, formatDate } from "@/lib/formatters";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import type { ExpenseItem } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { TableCell, TableRow } from "@/components/ui/table";

interface ExpenseRowProps {
  expense: ExpenseItem;
  groupId: string;
  budgetId: string;
  onEdit: (expense: ExpenseItem) => void;
  onDelete: (expense: ExpenseItem) => void;
}

export function ExpenseRow({
  expense,
  groupId,
  budgetId,
  onEdit,
  onDelete,
}: ExpenseRowProps) {
  const queryClient = useQueryClient();

  const toggleMutation = useMutation({
    mutationFn: () => toggleExpensePaid(groupId, budgetId, expense.id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.budget(groupId, budgetId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.budgetSummary(groupId, budgetId),
      });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <TableRow>
      <TableCell>
        <Checkbox
          checked={expense.isPaid}
          disabled={toggleMutation.isPending}
          onCheckedChange={() => toggleMutation.mutate()}
          aria-label="Marcar como pago"
        />
      </TableCell>
      <TableCell className="font-medium">{expense.name}</TableCell>
      <TableCell className="tabular-nums">{formatBRL(expense.amount)}</TableCell>
      <TableCell>
        {expense.category ? (
          <span className="flex items-center gap-2 text-sm">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: expense.category.color }}
            />
            {expense.category.name}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </TableCell>
      <TableCell>{formatDate(expense.dueDate)}</TableCell>
      <TableCell>
        <Badge
          variant={expense.isPaid ? "default" : "secondary"}
          className={
            expense.isPaid
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
              : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
          }
        >
          {expense.isPaid ? "Pago" : "Pendente"}
        </Badge>
      </TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="icon" onClick={() => onEdit(expense)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onDelete(expense)}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
