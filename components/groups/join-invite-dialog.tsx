"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Link2 } from "lucide-react";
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

export function JoinInviteDialog() {
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState("");
  const router = useRouter();

  const handleJoin = () => {
    const trimmed = token.trim();
    if (!trimmed) return;
    const extracted = trimmed.includes("/invite/")
      ? trimmed.split("/invite/").pop()?.split("?")[0]
      : trimmed;
    if (extracted) {
      router.push(`/invite/${extracted}`);
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button type="button" variant="outline" className="gap-2">
          <Link2 className="h-4 w-4" />
          Entrar com convite
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Entrar com convite</DialogTitle>
          <DialogDescription>
            Cole o token ou o link completo do convite.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="invite-token">Token ou link</Label>
          <Input
            id="invite-token"
            placeholder="token ou https://.../invite/abc"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
        </div>
        <DialogFooter>
          <Button onClick={handleJoin}>Continuar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
