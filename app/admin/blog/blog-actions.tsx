"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteBlogPost } from "@/server/actions/admin/blog";

export function BlogDeleteButton({ postId }: { postId: string }) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Удалить эту статью?")) return;
    const result = await deleteBlogPost(postId);
    if (result?.error) {
      alert(result.error);
    } else {
      router.refresh();
    }
  }

  return (
    <Button variant="ghost" size="icon-sm" onClick={handleDelete}>
      <Trash2 className="size-3.5 text-destructive" />
    </Button>
  );
}
