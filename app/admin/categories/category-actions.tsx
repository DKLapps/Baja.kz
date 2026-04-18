"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteCategory } from "@/server/actions/admin/categories";

export function CategoryDeleteButton({ categoryId }: { categoryId: string }) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Удалить эту категорию?")) return;
    const result = await deleteCategory(categoryId);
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
