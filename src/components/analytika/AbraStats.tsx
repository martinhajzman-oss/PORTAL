import { formatCurrency, formatPercentChange, formatDate, cn } from "@/lib/utils";
import type { AbraStats } from "@/types";

interface Props {
  stats: AbraStats;
}

export default function AbraStats({ stats }: Props) {
  const cards = [
    {
      label: "Tržby (aktuální měsíc)",
      value: formatCurrency(stats.totalRevenue),
      change: stats.revenueChange,
      icon: "📈",
      bg: "bg-green-50",
      border: "border-green-200",
    },
    {
      label: "Náklady (aktuální měsíc)",
      value: formatCurrency(stats.totalCosts),
      change: stats.costsChange,
      changeInverse: true,
      icon: "📉",
      bg: "bg-red-50",
      border: "border-red-200",
    },
    {
      label: "Zisk (aktuální měsíc)",
      value: formatCurrency(stats.profit),
      positive: stats.profit >= 0,
      icon: "💰",
      bg: stats.profit >= 0 ? "bg-blue-50" : "bg-orange-50",
      border: stats.profit >= 0 ? "border-blue-200" : "border-orange-200",
    },
    {
      label: "Neuhrazeno (vydané)",
      value: formatCurrency(stats.unpaidIssued),
      subtext: stats.overdueCount > 0 ? `${stats.overdueCount} faktur po splatnosti` : undefined,
      subtextColor: "text-red-600",
      icon: "📋",
      bg: "bg-yellow-50",
      border: "border-yellow-200",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card, idx) => (
        <div key={idx} className={cn("card p-5 border", card.border, card.bg)}>
          <div className="text-2xl mb-2">{card.icon}</div>
          <div className="text-2xl font-bold text-gray-900">{card.value}</div>
          <div className="text-sm text-gray-600 mt-0.5">{card.label}</div>
          {card.change !== undefined && (
            <div className={cn(
              "text-xs font-medium mt-1.5",
              (card.changeInverse ? card.change > 0 : card.change < 0) ? "text-red-600" : "text-green-600"
            )}>
              {formatPercentChange(card.change)} oproti min. měsíci
            </div>
          )}
          {card.subtext && (
            <div className={cn("text-xs font-medium mt-1.5", card.subtextColor ?? "text-gray-500")}>
              {card.subtext}
            </div>
          )}
        </div>
      ))}
      {/* Poslední synchronizace */}
      {stats.lastSyncAt && (
        <div className="sm:col-span-2 xl:col-span-4 flex items-center gap-2 text-xs text-gray-400">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Poslední synchronizace: {formatDate(stats.lastSyncAt)}
        </div>
      )}
    </div>
  );
}
