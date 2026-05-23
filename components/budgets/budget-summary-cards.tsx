import { formatBRL } from "@/lib/formatters";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SummaryItem {
  label: string;
  value: number;
  variant?: "default" | "success" | "warning" | "danger";
}

interface BudgetSummaryCardsProps {
  items: SummaryItem[];
  compact?: boolean;
}

const variantStyles = {
  default: "",
  success: "text-emerald-600 dark:text-emerald-400",
  warning: "text-amber-600 dark:text-amber-400",
  danger: "text-red-600 dark:text-red-400",
};

export function BudgetSummaryCards({ items, compact }: BudgetSummaryCardsProps) {
  return (
    <div
      className={cn(
        "grid gap-3",
        compact ? "grid-cols-1" : "grid-cols-2 lg:grid-cols-1 xl:grid-cols-1"
      )}
    >
      {items.map((item) => (
        <Card key={item.label} size="sm">
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              {item.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p
              className={cn(
                "text-lg font-semibold tabular-nums",
                variantStyles[item.variant ?? "default"]
              )}
            >
              {formatBRL(item.value)}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
