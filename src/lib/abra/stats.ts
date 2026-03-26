/**
 * Výpočty statistik z ABRA GEN dat uložených v databázi
 */

import { prisma } from "../prisma";
import type { AbraStats, MonthlyRevenue, TopPartner } from "@/types";

export async function getAbraStats(): Promise<AbraStats> {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  const [currentRevenue, currentCosts, lastRevenue, lastCosts, unpaidIssued, unpaidReceived, overdueCount, lastSync] =
    await Promise.all([
      // Tržby aktuální měsíc
      prisma.abraInvoice.aggregate({
        where: { type: "ISSUED", date: { gte: startOfMonth }, status: { not: "CANCELLED" } },
        _sum: { totalAmount: true },
      }),
      // Náklady aktuální měsíc
      prisma.abraInvoice.aggregate({
        where: { type: "RECEIVED", date: { gte: startOfMonth }, status: { not: "CANCELLED" } },
        _sum: { totalAmount: true },
      }),
      // Tržby minulý měsíc
      prisma.abraInvoice.aggregate({
        where: { type: "ISSUED", date: { gte: startOfLastMonth, lte: endOfLastMonth }, status: { not: "CANCELLED" } },
        _sum: { totalAmount: true },
      }),
      // Náklady minulý měsíc
      prisma.abraInvoice.aggregate({
        where: { type: "RECEIVED", date: { gte: startOfLastMonth, lte: endOfLastMonth }, status: { not: "CANCELLED" } },
        _sum: { totalAmount: true },
      }),
      // Neuhrazené vydané
      prisma.abraInvoice.aggregate({
        where: { type: "ISSUED", status: "UNPAID" },
        _sum: { totalAmount: true },
      }),
      // Neuhrazené přijaté
      prisma.abraInvoice.aggregate({
        where: { type: "RECEIVED", status: "UNPAID" },
        _sum: { totalAmount: true },
      }),
      // Po splatnosti
      prisma.abraInvoice.count({
        where: { status: "OVERDUE" },
      }),
      // Poslední synchronizace
      prisma.abraInvoice.findFirst({
        orderBy: { syncedAt: "desc" },
        select: { syncedAt: true },
      }),
    ]);

  const totalRevenue = Number(currentRevenue._sum.totalAmount) || 0;
  const totalCosts = Number(currentCosts._sum.totalAmount) || 0;
  const lastRev = Number(lastRevenue._sum.totalAmount) || 1;
  const lastCost = Number(lastCosts._sum.totalAmount) || 1;

  return {
    totalRevenue,
    totalCosts,
    profit: totalRevenue - totalCosts,
    unpaidIssued: Number(unpaidIssued._sum.totalAmount) || 0,
    unpaidReceived: Number(unpaidReceived._sum.totalAmount) || 0,
    overdueCount,
    revenueChange: lastRev > 0 ? ((totalRevenue - lastRev) / lastRev) * 100 : 0,
    costsChange: lastCost > 0 ? ((totalCosts - lastCost) / lastCost) * 100 : 0,
    lastSyncAt: lastSync?.syncedAt ?? null,
  };
}

export async function getMonthlyRevenue(months: number = 6): Promise<MonthlyRevenue[]> {
  const result: MonthlyRevenue[] = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

    const [issued, received] = await Promise.all([
      prisma.abraInvoice.aggregate({
        where: { type: "ISSUED", date: { gte: start, lte: end }, status: { not: "CANCELLED" } },
        _sum: { totalAmount: true },
      }),
      prisma.abraInvoice.aggregate({
        where: { type: "RECEIVED", date: { gte: start, lte: end }, status: { not: "CANCELLED" } },
        _sum: { totalAmount: true },
      }),
    ]);

    const issuedAmount = Number(issued._sum.totalAmount) || 0;
    const receivedAmount = Number(received._sum.totalAmount) || 0;

    const monthKey = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}`;
    const label = new Intl.DateTimeFormat("cs-CZ", { month: "short", year: "numeric" }).format(start);

    result.push({
      month: monthKey,
      label,
      issued: issuedAmount,
      received: receivedAmount,
      profit: issuedAmount - receivedAmount,
    });
  }

  return result;
}

export async function getTopPartners(type: "ISSUED" | "RECEIVED", limit: number = 10): Promise<TopPartner[]> {
  const result = await prisma.abraInvoice.groupBy({
    by: ["partnerName", "partnerIco"],
    where: { type, status: { not: "CANCELLED" } },
    _sum: { totalAmount: true },
    _count: { id: true },
    orderBy: { _sum: { totalAmount: "desc" } },
    take: limit,
  });

  return result
    .filter((r) => r.partnerName)
    .map((r) => ({
      name: r.partnerName!,
      ico: r.partnerIco,
      totalAmount: Number(r._sum.totalAmount) || 0,
      invoiceCount: r._count.id,
      type,
    }));
}
