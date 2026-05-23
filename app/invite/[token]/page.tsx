"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { toast } from "sonner";
import { acceptInvite, getInvitePreview } from "@/lib/api/groups";
import { useAuth } from "@/lib/auth-context";
import { formatDate } from "@/lib/formatters";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function InvitePage() {
  const params = useParams();
  const token = params.token as string;
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: invite, isLoading, error } = useQuery({
    queryKey: queryKeys.invite(token),
    queryFn: () => getInvitePreview(token),
    enabled: !!token,
  });

  const acceptMutation = useMutation({
    mutationFn: () => acceptInvite(token),
    onSuccess: (group) => {
      toast.success(`Você entrou no grupo ${group.name}!`);
      router.push(`/groups/${group.id}`);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  if (isLoading || authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-full" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !invite) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle>Convite inválido</CardTitle>
            <CardDescription>
              Este convite expirou ou não existe.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LinkButton href="/login">Ir para login</LinkButton>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleJoin = () => {
    if (!isAuthenticated) {
      router.push(`/login?invite=${token}`);
      return;
    }
    acceptMutation.mutate();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Users className="h-6 w-6 text-primary" />
          </div>
          <CardTitle>Convite para grupo</CardTitle>
          <CardDescription>
            Você foi convidado para participar do grupo
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-2xl font-semibold">{invite.groupName}</p>
          <p className="text-sm text-muted-foreground">
            Expira em {formatDate(invite.expiresAt)}
          </p>
          {!isAuthenticated ? (
            <div className="flex flex-col gap-2">
              <LinkButton href={`/login?invite=${token}`}>
                Entrar e participar
              </LinkButton>
              <LinkButton href={`/register?invite=${token}`} variant="outline">
                Criar conta e participar
              </LinkButton>
            </div>
          ) : (
            <Button
              className="w-full"
              onClick={handleJoin}
              disabled={acceptMutation.isPending}
            >
              {acceptMutation.isPending ? "Entrando..." : "Entrar no grupo"}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
