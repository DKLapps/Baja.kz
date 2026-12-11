import { Link } from "@/components/i18n/link";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { JsonLd, createBreadcrumbJsonLd } from "./json-ld";

interface BreadcrumbsProps {
  /** Trail after the home link. The last item is the current page. */
  items: { label: string; href?: string }[];
  /** Path of the current page — used for the last JSON-LD item. */
  currentPath?: string;
  className?: string;
  locale: Locale;
}

/** Site paths are Russian (unprefixed); links and JSON-LD get the locale prefix. */
export function Breadcrumbs({ items, currentPath, className, locale }: BreadcrumbsProps) {
  const allItems = [{ label: getDictionary(locale).common.home, href: "/" }, ...items];

  // Every ListItem needs an URL; the current page uses its own path.
  const jsonLdItems = allItems.flatMap((item, index) => {
    const isLast = index === allItems.length - 1;
    const path = item.href ?? (isLast ? currentPath : undefined);
    return path ? [{ name: item.label, path }] : [];
  });

  return (
    <>
      <JsonLd data={createBreadcrumbJsonLd(jsonLdItems, locale)} />
      <Breadcrumb className={className ?? "mb-4 hidden md:block"}>
        <BreadcrumbList>
          {allItems.map((item, index) => {
            const isLast = index === allItems.length - 1;
            return (
              <BreadcrumbItem key={index}>
                {index > 0 && <BreadcrumbSeparator />}
                {isLast || !item.href ? (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink render={<Link href={item.href} />}>
                    {item.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
    </>
  );
}
