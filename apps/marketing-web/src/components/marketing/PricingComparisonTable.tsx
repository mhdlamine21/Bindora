import { comparisonRows } from "@/content/pricing";

export function PricingComparisonTable() {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <caption className="sr-only">Comparaison detaillee des paliers Bindora</caption>
        <thead>
          <tr className="border-b border-border bg-surface-light text-left">
            <th scope="col" className="px-4 py-3 font-medium text-ink">
              Fonctionnalite
            </th>
            <th scope="col" className="px-4 py-3 font-medium text-ink">
              Free
            </th>
            <th scope="col" className="px-4 py-3 font-medium text-ink">
              Starter
            </th>
            <th scope="col" className="px-4 py-3 font-medium text-ink">
              Organisation
            </th>
            <th scope="col" className="px-4 py-3 font-medium text-ink">
              Enterprise
            </th>
          </tr>
        </thead>
        <tbody>
          {comparisonRows.map((row) => (
            <tr key={row.feature} className="border-b border-border last:border-0">
              <th scope="row" className="px-4 py-3 text-left font-normal text-text-slate">
                {row.feature}
              </th>
              <td className="px-4 py-3 text-text-muted">{row.free}</td>
              <td className="px-4 py-3 text-text-muted">{row.starter}</td>
              <td className="px-4 py-3 text-text-muted">{row.organization}</td>
              <td className="px-4 py-3 text-text-muted">{row.enterprise}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
