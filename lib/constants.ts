export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export const INCOME_TYPE_LABELS: Record<string, string> = {
  fixed: "Fixa",
  variable: "Variável",
};

export const CATEGORY_TYPE_LABELS: Record<string, string> = {
  fixed: "Fixa",
  variable: "Variável",
  investment: "Investimento",
};

export const MONTH_NAMES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];
