/**
 * ABRA GEN REST API klient
 *
 * Dokumentace ABRA GEN REST API:
 * https://abragen.cz/api/documentation
 *
 * Konfigurace přes proměnné prostředí:
 *   ABRA_API_URL     – base URL vaší ABRA instance
 *   ABRA_API_KEY     – API klíč (nebo Bearer token)
 *   ABRA_COMPANY_ID  – ID firmy v ABRA GEN
 */

import { InvoiceType, InvoiceStatus } from "@prisma/client";
import { prisma } from "../prisma";

const ABRA_BASE_URL = process.env.ABRA_API_URL;
const ABRA_API_KEY = process.env.ABRA_API_KEY;
const ABRA_COMPANY_ID = process.env.ABRA_COMPANY_ID;

interface AbraApiOptions {
  path: string;
  params?: Record<string, string>;
}

interface AbraRawInvoice {
  id: string;
  DocQueue: { Abbr: string };
  DocumentNumber: string;
  DateOfTransaction: string;
  DueDate?: string;
  TotalAmountHC: number;
  VATTotalHC: number;
  CurrencyAbbr: string;
  PaymentStatus: string;
  Firm?: { CompanyName: string; RegNumber: string };
  Description?: string;
}

async function abraFetch<T>(options: AbraApiOptions): Promise<T> {
  if (!ABRA_BASE_URL || !ABRA_API_KEY || !ABRA_COMPANY_ID) {
    throw new Error(
      "ABRA GEN API není nakonfigurováno. Nastavte proměnné ABRA_API_URL, ABRA_API_KEY a ABRA_COMPANY_ID."
    );
  }

  const url = new URL(`${ABRA_BASE_URL}/${ABRA_COMPANY_ID}${options.path}`);

  if (options.params) {
    Object.entries(options.params).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${ABRA_API_KEY}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    next: { revalidate: 0 }, // No cache for live data
  });

  if (!response.ok) {
    throw new Error(`ABRA API chyba ${response.status}: ${response.statusText}`);
  }

  return response.json() as T;
}

function mapAbraStatus(abraStatus: string): InvoiceStatus {
  switch (abraStatus?.toLowerCase()) {
    case "paid":
    case "uhrazeno":
      return "PAID";
    case "overdue":
    case "po splatnosti":
      return "OVERDUE";
    case "cancelled":
    case "zrušeno":
      return "CANCELLED";
    default:
      return "UNPAID";
  }
}

/**
 * Synchronizuje vydané faktury (tržby) z ABRA GEN REST API
 */
export async function syncIssuedInvoices(from?: Date, to?: Date): Promise<number> {
  const params: Record<string, string> = {
    limit: "200",
    select: "id,DocQueue,DocumentNumber,DateOfTransaction,DueDate,TotalAmountHC,VATTotalHC,CurrencyAbbr,PaymentStatus,Firm,Description",
  };

  if (from) params.DateOfTransactionGe = from.toISOString().split("T")[0];
  if (to) params.DateOfTransactionLe = to.toISOString().split("T")[0];

  // ABRA GEN endpoint pro vydané faktury
  const result = await abraFetch<{ items: AbraRawInvoice[] }>({
    path: "/issuedInvoices",
    params,
  });

  let count = 0;
  for (const inv of result.items) {
    await prisma.abraInvoice.upsert({
      where: { abraId: inv.id },
      update: {
        status: mapAbraStatus(inv.PaymentStatus),
        totalAmount: inv.TotalAmountHC,
        vatAmount: inv.VATTotalHC,
        syncedAt: new Date(),
      },
      create: {
        abraId: inv.id,
        number: inv.DocumentNumber,
        type: InvoiceType.ISSUED,
        date: new Date(inv.DateOfTransaction),
        dueDate: inv.DueDate ? new Date(inv.DueDate) : null,
        totalAmount: inv.TotalAmountHC,
        vatAmount: inv.VATTotalHC,
        currency: inv.CurrencyAbbr || "CZK",
        status: mapAbraStatus(inv.PaymentStatus),
        partnerName: inv.Firm?.CompanyName,
        partnerIco: inv.Firm?.RegNumber,
        description: inv.Description,
      },
    });
    count++;
  }

  return count;
}

/**
 * Synchronizuje přijaté faktury (náklady/dodavatelé) z ABRA GEN REST API
 */
export async function syncReceivedInvoices(from?: Date, to?: Date): Promise<number> {
  const params: Record<string, string> = {
    limit: "200",
    select: "id,DocQueue,DocumentNumber,DateOfTransaction,DueDate,TotalAmountHC,VATTotalHC,CurrencyAbbr,PaymentStatus,Firm,Description",
  };

  if (from) params.DateOfTransactionGe = from.toISOString().split("T")[0];
  if (to) params.DateOfTransactionLe = to.toISOString().split("T")[0];

  const result = await abraFetch<{ items: AbraRawInvoice[] }>({
    path: "/receivedInvoices",
    params,
  });

  let count = 0;
  for (const inv of result.items) {
    await prisma.abraInvoice.upsert({
      where: { abraId: inv.id },
      update: {
        status: mapAbraStatus(inv.PaymentStatus),
        totalAmount: inv.TotalAmountHC,
        vatAmount: inv.VATTotalHC,
        syncedAt: new Date(),
      },
      create: {
        abraId: inv.id,
        number: inv.DocumentNumber,
        type: InvoiceType.RECEIVED,
        date: new Date(inv.DateOfTransaction),
        dueDate: inv.DueDate ? new Date(inv.DueDate) : null,
        totalAmount: inv.TotalAmountHC,
        vatAmount: inv.VATTotalHC,
        currency: inv.CurrencyAbbr || "CZK",
        status: mapAbraStatus(inv.PaymentStatus),
        partnerName: inv.Firm?.CompanyName,
        partnerIco: inv.Firm?.RegNumber,
        description: inv.Description,
      },
    });
    count++;
  }

  return count;
}

/**
 * Plná synchronizace (vydané + přijaté faktury)
 */
export async function syncAll(monthsBack: number = 6): Promise<{ issued: number; received: number }> {
  const from = new Date();
  from.setMonth(from.getMonth() - monthsBack);
  from.setDate(1);

  const [issued, received] = await Promise.all([
    syncIssuedInvoices(from),
    syncReceivedInvoices(from),
  ]);

  return { issued, received };
}
