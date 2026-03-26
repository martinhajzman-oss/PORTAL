import { Metadata } from "next";
import { auth } from "@/lib/auth";
import Header from "@/components/layout/Header";
import AbraStats from "@/components/analytika/AbraStats";
import RevenueChart from "@/components/analytika/RevenueChart";
import TopPartnersTable from "@/components/analytika/TopPartnersTable";
import InvoiceList from "@/components/analytika/InvoiceList";
import SyncButton from "@/components/analytika/SyncButton";
import CsvImportButton from "@/components/analytika/CsvImportButton";
import { getAbraStats, getMonthlyRevenue, getTopPartners } from "@/lib/abra/stats";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Analytika ABRA GEN" };

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ typ?: string; strana?: string }>;
}

export default async function AnalitikaPage({ searchParams }: Props) {
  const session = await auth();
  const params = await searchParams;

  const invoiceType = (params.typ === "prijate" ? "RECEIVED" : "ISSUED") as "ISSUED" | "RECEIVED";
  const page = parseInt(params.strana ?? "1");
  const pageSize = 20;

  const [abraStats, monthlyRevenue, topCustomers, topSuppliers, invoicesResult] = await Promise.all([
    getAbraStats(),
    getMonthlyRevenue(6),
    getTopPartners("ISSUED", 5),
    getTopPartners("RECEIVED", 5),
    prisma.abraInvoice.findMany({
      where: { type: invoiceType },
      orderBy: { date: "desc" },
      take: pageSize,
      skip: (page - 1) * pageSize,
    }),
  ]);

  const totalInvoices = await prisma.abraInvoice.count({ where: { type: invoiceType } });
  const lastSync = await prisma.abraSyncLog.findFirst({
    where: { status: "SUCCESS" },
    orderBy: { finishedAt: "desc" },
  });

  return (
    <>
      <Header
        title="Analytika ABRA GEN"
        user={session?.user}
        actions={
          <div className="flex gap-2">
            <CsvImportButton />
            <SyncButton lastSyncAt={lastSync?.finishedAt ?? null} />
          </div>
        }
      />
      <main className="flex-1 p-6 space-y-6">
        {/* KPI */}
        <AbraStats stats={abraStats} />

        {/* Graf */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-gray-900">Vývoj tržeb a nákladů</h3>
              <p className="text-sm text-gray-500">Posledních 6 měsíců</p>
            </div>
          </div>
          <RevenueChart data={monthlyRevenue} />
        </div>

        {/* Top partneři */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TopPartnersTable title="Top zákazníci (tržby)" partners={topCustomers} />
          <TopPartnersTable title="Top dodavatelé (náklady)" partners={topSuppliers} />
        </div>

        {/* Faktury */}
        <InvoiceList
          invoices={invoicesResult}
          type={invoiceType}
          total={totalInvoices}
          page={page}
          pageSize={pageSize}
        />
      </main>
    </>
  );
}
