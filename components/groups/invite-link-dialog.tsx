"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Copy, Link2 } from "lucide-react";
import { toast } from "sonner";
import { createInvite } from "@/lib/api/groups";
import { getErrorMessage } from "@/lib/get-error-message";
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

interface InviteLinkDialogProps {
  groupId: string;
}

export function InviteLinkDialog({ groupId }: InviteLinkDialogProps) {
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState("");
  const [email, setEmail] = useState("");

  const mutation = useMutation({
    mutationFn: () => createInvite(groupId, email || undefined),
    onSuccess: (data) => {
      setLink(data.link);
      toast.success("Link de convite gerado!");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const copyLink = async () => {
    await navigator.clipboard.writeText(link);
    toast.success("Link copiado!");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button type="button" variant="outline" className="gap-2">
          <Link2 className="h-4 w-4" />
          Gerar convite
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Convidar membro</DialogTitle>
          <DialogDescription>
            Gere um link de convite. O e-mail é opcional.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="invite-email">E-mail (opcional)</Label>
            <Input
              id="invite-email"
              type="email"
              placeholder="membro@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          {link && (
            <div className="space-y-2">
              <Label>Link do convite</Label>
              <div className="flex gap-2">
                <Input readOnly value={link} className="text-xs" />
                <Button type="button" size="icon" variant="outline" onClick={copyLink}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? "Gerando..." : "Gerar link"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
