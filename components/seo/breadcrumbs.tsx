import Link from "next/link";
import { SITE_URL } from "@/lib/constants";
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
  items: { label: string; href?: string }[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  const allItems = [{ label: "Главная", href: "/" }, ...items];

  const jsonLdItems = allItems
    .filter((item: { label: string; href?: string }) => item.href)
    .map((item: { label: string; href?: string }) => ({
      name: item.label,
      url: `${SITE_URL}${item.href}`,
    }));

  // Add the last item (current page) without a link
  const lastItem = allItems[allItems.length - 1];
  if (!lastItem.href) {
    jsonLdItems.push({
      name: lastItem.label,
      url: `${SITE_URL}`,
    });
  }

  return (
    <>
      <JsonLd data={createBreadcrumbJsonLd(jsonLdItems)} />
      <Breadcrumb className="mb-4 hidden md:block">
        <BreadcrumbList>
          {allItems.map((item: { label: string; href?: string }, index: number) => {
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
