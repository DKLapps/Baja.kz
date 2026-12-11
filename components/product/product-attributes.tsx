import { withMetric } from "@/lib/units";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

type Attribute = {
  id: string;
  name: string;
  value: string;
};

type ProductAttributesProps = {
  attributes: Attribute[];
};

export function ProductAttributes({ attributes, locale }: ProductAttributesProps & { locale: Locale }) {
  const t = getDictionary(locale).product;
  if (attributes.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {t.noSpecs}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left">
            <th className="pb-3 pr-4 font-semibold">{t.spec}</th>
            <th className="pb-3 font-semibold">{t.value}</th>
          </tr>
        </thead>
        <tbody>
          {attributes.map((attr: Attribute) => (
            <tr
              key={attr.id}
              className="border-b border-border/50 even:bg-muted/30"
            >
              <td className="py-3 pr-4 font-medium text-muted-foreground">
                {attr.name}
              </td>
              <td className="py-3">{withMetric(attr.value, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
