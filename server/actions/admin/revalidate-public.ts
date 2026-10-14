import { revalidatePath, updateTag } from "next/cache";

/**
 * Purge the public site after an admin edit. Public pages are ISR (1h) and
 * model pages are prerendered, so without this edits only showed up after the
 * cache expired or the next deploy. Call from Server Actions only.
 */
export function revalidatePublicSite() {
  for (const tag of ["products", "models", "categories", "product-brands"]) {
    updateTag(tag);
  }
  revalidatePath("/", "layout");
}
