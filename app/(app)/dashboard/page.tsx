"use client";

import { useQuery } from "@tanstack/react-query";
import { getGroups } from "@/lib/api/groups";
import { queryKeys } from "@/lib/query-keys";
import { Header } from "@/components/layout/header";
import { GroupCard } from "@/components/groups/group-card";
import { CreateGroupDialog } from "@/components/groups/create-group-dialog";
import { JoinInviteDialog } from "@/components/groups/join-invite-dialog";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const { data: groups, isLoading } = useQuery({
    queryKey: queryKeys.groups,
    queryFn: getGroups,
  });

  return (
    <>
      <Header
        title="Dashboard"
        description="Seus grupos financeiros"
        actions={
          <div className="flex flex-wrap gap-2">
            <JoinInviteDialog />
            <CreateGroupDialog />
          </div>
        }
      />
      <div className="flex-1 p-4 md:p-6">
        {isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        )}
        {!isLoading && groups?.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
            <p className="mb-4 text-muted-foreground">
              Você ainda não participa de nenhum grupo.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <CreateGroupDialog />
              <JoinInviteDialog />
            </div>
          </div>
        )}
        {!isLoading && groups && groups.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {groups.map((group) => (
              <GroupCard key={group.id} group={group} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
