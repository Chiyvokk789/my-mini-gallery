"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth-store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface OwnerActionsProps {
  exhibitionId: string;
  authorId: string;
}

export function OwnerActions({ exhibitionId, authorId }: OwnerActionsProps) {
  const { user } = useAuthStore();
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isOwner = user?.id === authorId;
  if (!isOwner) return null;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/exhibitions/${exhibitionId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      toast.success("展览已删除");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("删除失败，请重试");
    } finally {
      setDeleting(false);
      setDialogOpen(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 text-red-600 hover:text-red-700 border-red-200 hover:bg-red-50"
          onClick={() => setDialogOpen(true)}
        >
          <Trash2 className="h-3.5 w-3.5" />
          删除
        </Button>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              删除展览后，所有展品和统计数据将永久丢失，无法恢复。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  删除中
                </>
              ) : (
                "确认删除"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
