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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { INCOME_TYPE_LABELS } from "@/lib/constants";
import type { GroupMember, IncomeSource } from "@/lib/types";

const schema = z.object({
  name: z.string().min(1, "Nome obrigatório"),
  amount: z.number().positive("Valor deve ser maior que zero"),
  type: z.enum(["fixed", "variable"]),
  contributorId: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface IncomeFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  members: GroupMember[];
  income?: IncomeSource | null;
  onSubmit: (data: FormData) => Promise<void>;
  loading?: boolean;
}

export function IncomeFormDialog({
  open,
  onOpenChange,
  members,
  income,
  onSubmit,
  loading,
}: IncomeFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      amount: 0,
      type: "fixed",
      contributorId: undefined,
    },
  });

  const type = watch("type");
  const contributorId = watch("contributorId");

  useEffect(() => {
    if (open) {
      reset(
        income
          ? {
              name: income.name,
              amount: income.amount,
              type: income.type,
              contributorId: income.contributorId ?? undefined,
            }
          : { name: "", amount: 0, type: "fixed", contributorId: undefined }
      );
    }
  }, [open, income, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{income ? "Editar receita" : "Nova receita"}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(async (data) => {
            await onSubmit(data);
          })}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="income-name">Nome</Label>
            <Input id="income-name" {...register("name")} />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="income-amount">Valor (R$)</Label>
            <Input
              id="income-amount"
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
            <Label>Tipo</Label>
            <Select
              value={type}
              onValueChange={(v) => v && setValue("type", v as FormData["type"])}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(INCOME_TYPE_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Contribuinte</Label>
            <Select
              value={contributorId ?? "none"}
              onValueChange={(v) =>
                v &&
                setValue("contributorId", v === "none" ? undefined : v)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione (opcional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhum</SelectItem>
                {members.map((m) => (
                  <SelectItem key={m.userId} value={m.userId}>
                    {m.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
