import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
type Compatibility = {
  id: string;
  brand: { name: string };
  model: { displayName: string };
  generation: { name: string } | null;
  yearFrom: number | null;
  yearTo: number | null;
  compatibilityNotes: string | null;
};

type CompatibilityTableProps = {
  compatibilities: Compatibility[];
  locale: Locale;
};

function formatYears(yearFrom: number | null, yearTo: number | null): string {
  if (!yearFrom && !yearTo) return "\u2014";
  if (yearFrom && yearTo) return `${yearFrom}\u2013${yearTo}`;
  if (yearFrom) return `${yearFrom}+`;
  return `\u2014${yearTo}`;
}

export function CompatibilityTable({ compatibilities, locale }: CompatibilityTableProps) {
  const t = getDictionary(locale).product;
  if (compatibilities.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {t.noCompatibility}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left">
            <th className="pb-3 pr-4 font-semibold">{t.make}</th>
            <th className="pb-3 pr-4 font-semibold">{t.model}</th>
            <th className="pb-3 pr-4 font-semibold">{t.generation}</th>
            <th className="pb-3 pr-4 font-semibold">{t.years}</th>
            <th className="pb-3 font-semibold">{t.notes}</th>
          </tr>
        </thead>
        <tbody>
          {compatibilities.map((c: Compatibility) => (
            <tr
              key={c.id}
              className="border-b border-border/50 transition-colors even:bg-muted/30 hover:bg-muted/50"
            >
              <td className="py-3 pr-4">{c.brand.name}</td>
              <td className="py-3 pr-4">{c.model.displayName}</td>
              <td className="py-3 pr-4 text-muted-foreground">
                {c.generation?.name ?? "\u2014"}
              </td>
              <td className="py-3 pr-4 tabular-nums">
                {formatYears(c.yearFrom, c.yearTo)}
              </td>
              <td className="py-3 text-muted-foreground">
                {c.compatibilityNotes ?? "\u2014"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
