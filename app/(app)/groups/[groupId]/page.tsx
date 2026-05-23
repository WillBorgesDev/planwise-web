"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Calendar,
  FolderOpen,
  Tags,
  UserMinus,
} from "lucide-react";
import { toast } from "sonner";
import { getGroup, removeMember } from "@/lib/api/groups";
import { getInitials } from "@/lib/formatters";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/lib/auth-context";
import { Header } from "@/components/layout/header";
import { InviteLinkDialog } from "@/components/groups/invite-link-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function GroupDetailPage() {
  const params = useParams();
  const groupId = params.groupId as string;
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [removingUserId, setRemovingUserId] = useState<string | null>(null);

  const { data: group, isLoading } = useQuery({
    queryKey: queryKeys.group(groupId),
    queryFn: () => getGroup(groupId),
  });

  const removeMutation = useMutation({
    mutationFn: (userId: string) => removeMember(groupId, userId),
    onSuccess: () => {
      toast.success("Membro removido");
      setRemovingUserId(null);
      queryClient.invalidateQueries({ queryKey: queryKeys.group(groupId) });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  if (isLoading) {
    return (
      <>
        <Header title="Carregando..." />
        <div className="space-y-4 p-6">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </>
    );
  }

  if (!group) return null;

  return (
    <>
      <Header
        title={group.name}
        description="Detalhes do grupo e membros"
        actions={<InviteLinkDialog groupId={groupId} />}
      />
      <div className="flex-1 space-y-6 p-4 md:p-6">
        <div className="flex flex-wrap gap-2">
          <LinkButton
            href={`/groups/${groupId}/budgets`}
            variant="outline"
            className="gap-2"
          >
            <Calendar className="h-4 w-4" />
            Orçamentos
          </LinkButton>
          <LinkButton
            href={`/groups/${groupId}/categories`}
            variant="outline"
            className="gap-2"
          >
            <Tags className="h-4 w-4" />
            Categorias
          </LinkButton>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FolderOpen className="h-4 w-4" />
              Membros ({group.members.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0 pb-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Membro</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead className="w-24 text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {group.members.map((member) => (
                  <TableRow key={member.userId}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>
                            {getInitials(member.name, member.email)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">
                          {member.name || member.email}
                        </span>
                        {member.userId === user?.id && (
                          <Badge variant="secondary">Você</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {member.email}
                    </TableCell>
                    <TableCell className="text-right">
                      {member.userId !== user?.id && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setRemovingUserId(member.userId)}
                        >
                          <UserMinus className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={!!removingUserId}
        onOpenChange={(o) => !o && setRemovingUserId(null)}
        title="Remover membro"
        description="Deseja remover este membro do grupo?"
        confirmLabel="Remover"
        onConfirm={() => removeMutation.mutate(removingUserId!)}
        loading={removeMutation.isPending}
      />
    </>
  );
}
