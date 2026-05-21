import { withMetric } from "@/lib/units";

type Attribute = {
  id: string;
  name: string;
  value: string;
};

type ProductAttributesProps = {
  attributes: Attribute[];
};

export function ProductAttributes({ attributes }: ProductAttributesProps) {
  if (attributes.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Характеристики пока не добавлены.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left">
            <th className="pb-3 pr-4 font-semibold">Характеристика</th>
            <th className="pb-3 font-semibold">Значение</th>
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
              <td className="py-3">{withMetric(attr.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
