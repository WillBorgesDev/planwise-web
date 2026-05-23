"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { formatBRL } from "@/lib/formatters";
import type { ExpenseByCategory } from "@/lib/types";

interface CategoryChartProps {
  data: ExpenseByCategory[];
}

export function CategoryChart({ data }: CategoryChartProps) {
  if (data.length === 0) {
    return (
      <p className="flex h-64 items-center justify-center text-sm text-muted-foreground">
        Sem despesas por categoria
      </p>
    );
  }

  const chartData = data.map((item) => ({
    name: item.categoryName,
    value: item.total,
    color: item.color,
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={2}
          dataKey="value"
          nameKey="name"
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) => formatBRL(Number(value ?? 0))}
          contentStyle={{
            borderRadius: "8px",
            border: "1px solid var(--border)",
            background: "var(--popover)",
          }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
