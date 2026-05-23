# Planwise Web

Frontend em Next.js para gestão financeira pessoal e em grupo, integrado ao backend **planwise-api**.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4 + shadcn/ui
- TanStack Query, React Hook Form + Zod
- Axios (interceptors JWT + refresh automático)
- Recharts, Sonner, next-themes

## Pré-requisitos

- Node.js 20+
- API backend em `http://localhost:3000`

## Instalação

```bash
cd planwise-web
npm install
```

Configure `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Executar

```bash
# Backend na 3000 — frontend na 3001
npm run dev -- -p 3001
```

Acesse: http://localhost:3001

## Rotas

| Rota | Descrição |
|------|-----------|
| `/login`, `/register` | Autenticação |
| `/invite/[token]` | Aceitar convite de grupo |
| `/dashboard` | Lista de grupos |
| `/groups/[groupId]` | Membros e convites |
| `/groups/[groupId]/budgets` | Orçamentos mensais |
| `/groups/[groupId]/budgets/[budgetId]` | Receitas e despesas |
| `/groups/[groupId]/budgets/[budgetId]/summary` | Análise e gráficos |
| `/groups/[groupId]/categories` | Categorias |
| `/profile` | Perfil do usuário |

## Autenticação

Tokens em `localStorage` (`access_token`, `refresh_token`). O Axios adiciona `Authorization: Bearer` e tenta refresh em 401.

## Build

```bash
npm run build
npm start
```
