"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import { deleteProduct } from "@/server/actions/admin/products";

export function ProductActions({ productId }: { productId: string }) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Удалить этот товар?")) return;
    const result = await deleteProduct(productId);
    if (result?.error) {
      alert(result.error);
    } else {
      router.refresh();
    }
  }

  return (
    <div className="flex items-center gap-1">
      <Link href={`/admin/products/${productId}/edit`}>
        <Button variant="ghost" size="icon-sm">
          <Pencil className="size-3.5" />
        </Button>
      </Link>
      <Button variant="ghost" size="icon-sm" onClick={handleDelete}>
        <Trash2 className="size-3.5 text-destructive" />
      </Button>
    </div>
  );
}
