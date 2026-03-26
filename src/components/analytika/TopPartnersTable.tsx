import { formatCurrency } from "@/lib/utils";
import type { TopPartner } from "@/types";

interface Props {
  title: string;
  partners: TopPartner[];
}

export default function TopPartnersTable({ title, partners }: Props) {
  const maxAmount = Math.max(...partners.map((p) => p.totalAmount), 1);

  return (
    <div className="card p-5">
      <h3 className="font-semibold text-gray-900 mb-4">{title}</h3>
      {partners.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">Žádná data</p>
      ) : (
        <div className="space-y-3">
          {partners.map((partner, idx) => (
            <div key={partner.name} className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-400 w-5 text-right flex-shrink-0">
                {idx + 1}.
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-900 truncate">{partner.name}</span>
                  <span className="text-sm font-semibold text-gray-900 ml-2 flex-shrink-0">
                    {formatCurrency(partner.totalAmount)}
                  </span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-500 rounded-full"
                    style={{ width: `${(partner.totalAmount / maxAmount) * 100}%` }}
                  />
                </div>
                <div className="text-xs text-gray-400 mt-0.5">{partner.invoiceCount} faktur</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
