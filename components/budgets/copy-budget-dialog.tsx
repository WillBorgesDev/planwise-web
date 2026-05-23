"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { copyBudget } from "@/lib/api/budgets";
import { MONTH_NAMES } from "@/lib/constants";
import { formatMonthYear } from "@/lib/formatters";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import type { Budget } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const schema = z.object({
  sourceBudgetId: z.string().min(1, "Selecione o mês de origem"),
  year: z.number().min(2020).max(2100),
  month: z.number().min(1).max(12),
});

type FormData = z.infer<typeof schema>;

interface CopyBudgetDialogProps {
  groupId: string;
  budgets: Budget[];
}

export function CopyBudgetDialog({ groupId, budgets }: CopyBudgetDialogProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  const now = new Date();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      sourceBudgetId: budgets[0]?.id ?? "",
      year: now.getFullYear(),
      month: now.getMonth() + 1,
    },
  });

  const sourceBudgetId = watch("sourceBudgetId");
  const month = watch("month");

  const mutation = useMutation({
    mutationFn: (data: FormData) => copyBudget(groupId, data),
    onSuccess: (budget) => {
      toast.success("Orçamento copiado! Status de pagamento zerado.");
      queryClient.invalidateQueries({ queryKey: queryKeys.budgets(groupId) });
      setOpen(false);
      router.push(`/groups/${groupId}/budgets/${budget.id}`);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  if (budgets.length === 0) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button type="button" variant="outline" className="gap-2">
          <Copy className="h-4 w-4" />
          Copiar mês anterior
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Copiar orçamento</DialogTitle>
          <DialogDescription>
            Copia receitas e despesas. Todos os itens ficam como não pagos.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit((data) => mutation.mutate(data))}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label>Copiar de</Label>
            <Select
              value={sourceBudgetId}
              onValueChange={(v) => v && setValue("sourceBudgetId", v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {budgets.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {formatMonthYear(b.month, b.year)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.sourceBudgetId && (
              <p className="text-xs text-destructive">
                {errors.sourceBudgetId.message}
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Destino — mês</Label>
              <Select
                value={String(month)}
                onValueChange={(v) => v && setValue("month", Number(v))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MONTH_NAMES.map((name, i) => (
                    <SelectItem key={i + 1} value={String(i + 1)}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="copy-year">Ano</Label>
              <Input
                id="copy-year"
                type="number"
                {...register("year", { valueAsNumber: true })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Copiando..." : "Copiar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
