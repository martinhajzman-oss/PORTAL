"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { formatCurrency, formatDateShort, cn } from "@/lib/utils";

interface Invoice {
  id: string;
  number: string;
  type: string;
  date: Date;
  dueDate?: Date | null;
  totalAmount: number | { toNumber(): number };
  status: string;
  partnerName?: string | null;
  description?: string | null;
  currency: string;
}

interface Props {
  invoices: Invoice[];
  type: "ISSUED" | "RECEIVED";
  total: number;
  page: number;
  pageSize: number;
}

const STATUS_COLORS: Record<string, string> = {
  PAID: "bg-green-100 text-green-700",
  UNPAID: "bg-yellow-100 text-yellow-700",
  OVERDUE: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-500",
};

const STATUS_LABELS: Record<string, string> = {
  PAID: "Uhrazeno",
  UNPAID: "Neuhrazeno",
  OVERDUE: "Po splatnosti",
  CANCELLED: "Zrušeno",
};

function getAmount(v: number | { toNumber(): number }): number {
  return typeof v === "number" ? v : v.toNumber();
}

export default function InvoiceList({ invoices, type, total, page, pageSize }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function setType(t: "vydane" | "prijate") {
    const params = new URLSearchParams(searchParams.toString());
    params.set("typ", t);
    params.set("strana", "1");
    router.push(`/analytika?${params.toString()}`);
  }

  function setPage(p: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("strana", String(p));
    router.push(`/analytika?${params.toString()}`);
  }

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="card">
      {/* Záložky */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setType("vydane")}
          className={cn(
            "px-6 py-3.5 text-sm font-medium transition-colors border-b-2",
            type === "ISSUED"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          )}
        >
          Vydané faktury
          {type === "ISSUED" && <span className="ml-2 text-xs bg-brand-50 text-brand-600 px-1.5 py-0.5 rounded-full">{total}</span>}
        </button>
        <button
          onClick={() => setType("prijate")}
          className={cn(
            "px-6 py-3.5 text-sm font-medium transition-colors border-b-2",
            type === "RECEIVED"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          )}
        >
          Přijaté faktury
          {type === "RECEIVED" && <span className="ml-2 text-xs bg-brand-50 text-brand-600 px-1.5 py-0.5 rounded-full">{total}</span>}
        </button>
      </div>

      {/* Tabulka */}
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Číslo faktury</th>
              <th>Datum</th>
              <th>Splatnost</th>
              <th>{type === "ISSUED" ? "Zákazník" : "Dodavatel"}</th>
              <th>Částka</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center text-gray-400 py-8">
                  Žádné faktury
                </td>
              </tr>
            ) : (
              invoices.map((inv) => {
                const isOverdue = inv.status === "OVERDUE";
                return (
                  <tr key={inv.id}>
                    <td className="font-mono text-sm font-medium text-gray-900">{inv.number}</td>
                    <td className="whitespace-nowrap">{formatDateShort(inv.date)}</td>
                    <td className={cn("whitespace-nowrap", isOverdue && "text-red-600 font-medium")}>
                      {inv.dueDate ? formatDateShort(inv.dueDate) : "—"}
                    </td>
                    <td className="max-w-xs truncate">{inv.partnerName ?? "—"}</td>
                    <td className="font-semibold text-gray-900 whitespace-nowrap">
                      {formatCurrency(getAmount(inv.totalAmount), inv.currency)}
                    </td>
                    <td>
                      <span className={cn("badge", STATUS_COLORS[inv.status])}>
                        {STATUS_LABELS[inv.status] ?? inv.status}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Stránkování */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
          <span className="text-sm text-gray-500">
            Zobrazeno {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} z {total}
          </span>
          <div className="flex gap-1">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="btn-secondary py-1.5 px-3 disabled:opacity-40"
            >
              ←
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={cn(
                  "py-1.5 px-3 text-sm font-medium rounded-lg transition-colors",
                  p === page ? "bg-brand-600 text-white" : "btn-secondary"
                )}
              >
                {p}
              </button>
            ))}
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="btn-secondary py-1.5 px-3 disabled:opacity-40"
            >
              →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
