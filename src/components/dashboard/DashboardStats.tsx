import { formatCurrency, formatPercentChange } from "@/lib/utils";
import type { DashboardStats } from "@/types";
import { cn } from "@/lib/utils";

interface Props {
  stats: DashboardStats;
}

export default function DashboardStats({ stats }: Props) {
  const cards = [
    {
      label: "Tržby (tento měsíc)",
      value: formatCurrency(stats.abra.totalRevenue),
      change: stats.abra.revenueChange,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "Náklady (tento měsíc)",
      value: formatCurrency(stats.abra.totalCosts),
      change: stats.abra.costsChange,
      changeInverse: true,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      label: "Aktivní úkoly",
      value: String(stats.tasks.inProgress + stats.tasks.todo),
      subtext: `${stats.tasks.inProgress} v řešení, ${stats.tasks.todo} nové`,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      ),
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Neuhrazené faktury",
      value: formatCurrency(stats.abra.unpaidIssued),
      subtext: stats.abra.overdueCount > 0 ? `${stats.abra.overdueCount} po splatnosti` : "Vše v pořádku",
      subTextColor: stats.abra.overdueCount > 0 ? "text-red-600" : "text-green-600",
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card, idx) => (
        <div key={idx} className="card p-5">
          <div className="flex items-start justify-between mb-3">
            <div className={cn("p-2.5 rounded-xl", card.bg)}>
              <span className={card.color}>{card.icon}</span>
            </div>
            {card.change !== undefined && (
              <span className={cn(
                "text-xs font-medium px-2 py-1 rounded-full",
                (card.changeInverse ? card.change > 0 : card.change >= 0)
                  ? "bg-red-50 text-red-600"
                  : "bg-green-50 text-green-600",
                card.change === 0 && "bg-gray-100 text-gray-500"
              )}>
                {formatPercentChange(card.change)}
              </span>
            )}
          </div>
          <div className="text-2xl font-bold text-gray-900">{card.value}</div>
          <div className="text-sm text-gray-500 mt-0.5">{card.label}</div>
          {card.subtext && (
            <div className={cn("text-xs mt-1 font-medium", card.subTextColor ?? "text-gray-400")}>
              {card.subtext}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
