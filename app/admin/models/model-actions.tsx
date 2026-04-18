"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteModel } from "@/server/actions/admin/models";

export function ModelDeleteButton({ modelId }: { modelId: string }) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Удалить эту модель?")) return;
    const result = await deleteModel(modelId);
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
