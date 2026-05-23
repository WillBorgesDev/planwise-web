"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toISODateInput } from "@/lib/formatters";
import type { Category, ExpenseItem } from "@/lib/types";

const schema = z.object({
  name: z.string().min(1, "Nome obrigatório"),
  amount: z.number().positive("Valor deve ser maior que zero"),
  categoryId: z.string().optional(),
  dueDate: z.string().optional(),
  notes: z.string().optional(),
});

export type ExpenseFormData = z.infer<typeof schema>;

interface ExpenseFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  expense?: ExpenseItem | null;
  onSubmit: (data: ExpenseFormData) => Promise<void>;
  loading?: boolean;
}

export function ExpenseFormDialog({
  open,
  onOpenChange,
  categories,
  expense,
  onSubmit,
  loading,
}: ExpenseFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ExpenseFormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", amount: 0 },
  });

  const categoryId = watch("categoryId");

  useEffect(() => {
    if (open) {
      reset(
        expense
          ? {
              name: expense.name,
              amount: expense.amount,
              categoryId: expense.categoryId ?? undefined,
              dueDate: toISODateInput(expense.dueDate),
              notes: expense.notes ?? "",
            }
          : { name: "", amount: 0, categoryId: undefined, dueDate: "", notes: "" }
      );
    }
  }, [open, expense, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{expense ? "Editar despesa" : "Nova despesa"}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(async (data) => onSubmit(data))}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="expense-name">Nome</Label>
            <Input id="expense-name" {...register("name")} />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="expense-amount">Valor (R$)</Label>
            <Input
              id="expense-amount"
              type="number"
              step="0.01"
              min="0"
              {...register("amount", { valueAsNumber: true })}
            />
            {errors.amount && (
              <p className="text-xs text-destructive">{errors.amount.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Categoria</Label>
            <Select
              value={categoryId ?? "none"}
              onValueChange={(v) =>
                v && setValue("categoryId", v === "none" ? undefined : v)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sem categoria</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    <span className="flex items-center gap-2">
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: c.color }}
                      />
                      {c.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="expense-due">Vencimento</Label>
            <Input id="expense-due" type="date" {...register("dueDate")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="expense-notes">Observações</Label>
            <Textarea id="expense-notes" rows={2} {...register("notes")} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
