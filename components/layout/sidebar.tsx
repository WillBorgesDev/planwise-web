"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  FolderKanban,
  LayoutDashboard,
  LogOut,
  User,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getGroups } from "@/lib/api/groups";
import { useAuth } from "@/lib/auth-context";
import { queryKeys } from "@/lib/query-keys";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/layout/theme-toggle";

interface SidebarProps {
  onNavigate?: () => void;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const { data: groups, isLoading } = useQuery({
    queryKey: queryKeys.groups,
    queryFn: getGroups,
  });

  const navLink = (href: string, label: string, icon: React.ReactNode) => {
    const active = pathname === href || pathname.startsWith(href + "/");
    return (
      <Link
        href={href}
        onClick={onNavigate}
        className={cn(
          "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
          active
            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
            : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
        )}
      >
        {icon}
        {label}
      </Link>
    );
  };

  return (
    <aside className="flex h-full w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-2 border-b border-sidebar-border px-4 py-4">
        <Wallet className="h-6 w-6 text-sidebar-primary" />
        <span className="font-semibold tracking-tight">Planwise</span>
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navLink(
            "/dashboard",
            "Dashboard",
            <LayoutDashboard className="h-4 w-4" />
          )}
          {navLink("/profile", "Perfil", <User className="h-4 w-4" />)}
        </nav>

        <Separator className="my-4" />

        <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Meus grupos
        </p>
        <nav className="space-y-1">
          {isLoading &&
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="mx-3 h-8 w-[calc(100%-1.5rem)]" />
            ))}
          {groups?.map((group) => {
            const href = `/groups/${group.id}`;
            const active = pathname.startsWith(href);
            return (
              <Link
                key={group.id}
                href={href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60"
                )}
              >
                <FolderKanban className="h-4 w-4 shrink-0" />
                <span className="truncate">{group.name}</span>
              </Link>
            );
          })}
          {!isLoading && groups?.length === 0 && (
            <p className="px-3 text-xs text-muted-foreground">
              Nenhum grupo ainda
            </p>
          )}
        </nav>
      </ScrollArea>

      <div className="border-t border-sidebar-border p-3">
        <p className="mb-2 truncate px-1 text-xs text-muted-foreground">
          {user?.name}
        </p>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="sm"
            className="flex-1 justify-start gap-2"
            onClick={logout}
          >
            <LogOut className="h-4 w-4" />
            Sair
          </Button>
        </div>
      </div>
    </aside>
  );
}
