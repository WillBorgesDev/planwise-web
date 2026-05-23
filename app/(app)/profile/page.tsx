"use client";

import { useQuery } from "@tanstack/react-query";
import { getMe } from "@/lib/api/auth";
import { formatDate } from "@/lib/formatters";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/lib/auth-context";
import { Header } from "@/components/layout/header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProfilePage() {
  const { user: authUser } = useAuth();

  const { data: user, isLoading } = useQuery({
    queryKey: queryKeys.me,
    queryFn: getMe,
    initialData: authUser ?? undefined,
  });

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <>
      <Header title="Perfil" description="Seus dados de conta" />
      <div className="flex-1 p-4 md:p-6">
        <Card className="max-w-lg">
          <CardHeader className="flex flex-row items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-lg">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>
                {isLoading ? <Skeleton className="h-6 w-32" /> : user?.name}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">E-mail</p>
              {isLoading ? (
                <Skeleton className="mt-1 h-5 w-48" />
              ) : (
                <p className="font-medium">{user?.email}</p>
              )}
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Membro desde</p>
              {isLoading ? (
                <Skeleton className="mt-1 h-5 w-32" />
              ) : (
                <p className="font-medium">{formatDate(user?.createdAt)}</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
