/**
 * ABRA GEN CSV Import
 *
 * Umožňuje importovat faktury z CSV exportů z ABRA GEN.
 * Podporované formáty:
 *   - Vydané faktury (IssuedInvoices export)
 *   - Přijaté faktury (ReceivedInvoices export)
 *
 * Jak exportovat z ABRA GEN:
 *   Vydané faktury → Vybrat záznamy → Export → CSV (UTF-8)
 */

import { parse } from "csv-parse/sync";
import { InvoiceType, InvoiceStatus } from "@prisma/client";
import { prisma } from "../prisma";

interface CsvInvoiceRow {
  [key: string]: string;
}

// Mapování sloupců ABRA GEN CSV exportu
const COLUMN_MAP = {
  id: ["Id", "ID", "Číslo záznamu"],
  number: ["ČísloDokumentu", "DocumentNumber", "Číslo dokladu"],
  date: ["DatumVystavení", "DateOfTransaction", "Datum"],
  dueDate: ["DatumSplatnosti", "DueDate", "Datum splatnosti"],
  totalAmount: ["CelkováČástkaVMěněDokladu", "TotalAmountHC", "Celkem s DPH"],
  vatAmount: ["DPHCelkemVMěněDokladu", "VATTotalHC", "DPH celkem"],
  currency: ["Měna", "Currency", "CurrencyAbbr"],
  status: ["StavUhrady", "PaymentStatus", "Stav úhrady"],
  partnerName: ["NázevFirmy", "CompanyName", "Firma"],
  partnerIco: ["IČ", "RegNumber", "IČO"],
  description: ["Popis", "Description", "Poznámka"],
};

function getColumnValue(row: CsvInvoiceRow, aliases: string[]): string {
  for (const alias of aliases) {
    if (row[alias] !== undefined) return row[alias];
  }
  return "";
}

function parseDate(str: string): Date | null {
  if (!str) return null;
  // Zkusíme různé formáty datumů (CZ i ISO)
  const parts = str.match(/(\d{1,2})[.\-\/](\d{1,2})[.\-\/](\d{4})/);
  if (parts) {
    return new Date(Number(parts[3]), Number(parts[2]) - 1, Number(parts[1]));
  }
  const iso = new Date(str);
  return isNaN(iso.getTime()) ? null : iso;
}

function parseAmount(str: string): number {
  if (!str) return 0;
  // Odstraní mezery a nahradí čárku desetinnou tečkou
  const clean = str.replace(/\s/g, "").replace(",", ".");
  return parseFloat(clean) || 0;
}

function mapStatus(str: string): InvoiceStatus {
  const val = str.toLowerCase().trim();
  if (val.includes("uhrazen") || val.includes("paid")) return "PAID";
  if (val.includes("po splatnosti") || val.includes("overdue")) return "OVERDUE";
  if (val.includes("zrušen") || val.includes("cancel")) return "CANCELLED";
  return "UNPAID";
}

export interface ImportResult {
  imported: number;
  updated: number;
  skipped: number;
  errors: string[];
}

export async function importInvoicesFromCsv(
  csvContent: string,
  type: InvoiceType
): Promise<ImportResult> {
  const result: ImportResult = { imported: 0, updated: 0, skipped: 0, errors: [] };

  let rows: CsvInvoiceRow[];
  try {
    rows = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true, // Podpora BOM (UTF-8 s BOM z Windows)
      delimiter: [";", ","], // ABRA GEN používá středník
    }) as CsvInvoiceRow[];
  } catch (err) {
    result.errors.push(`Chyba parsování CSV: ${err instanceof Error ? err.message : String(err)}`);
    return result;
  }

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    try {
      const abraId = getColumnValue(row, COLUMN_MAP.id);
      const number = getColumnValue(row, COLUMN_MAP.number);

      if (!abraId && !number) {
        result.skipped++;
        continue;
      }

      const dateStr = getColumnValue(row, COLUMN_MAP.date);
      const date = parseDate(dateStr);
      if (!date) {
        result.errors.push(`Řádek ${i + 2}: Neplatné datum "${dateStr}"`);
        result.skipped++;
        continue;
      }

      const uniqueId = abraId || `CSV-${type}-${number}-${dateStr}`;

      const invoiceData = {
        number: number || uniqueId,
        type,
        date,
        dueDate: parseDate(getColumnValue(row, COLUMN_MAP.dueDate)),
        totalAmount: parseAmount(getColumnValue(row, COLUMN_MAP.totalAmount)),
        vatAmount: parseAmount(getColumnValue(row, COLUMN_MAP.vatAmount)),
        currency: getColumnValue(row, COLUMN_MAP.currency) || "CZK",
        status: mapStatus(getColumnValue(row, COLUMN_MAP.status)),
        partnerName: getColumnValue(row, COLUMN_MAP.partnerName) || null,
        partnerIco: getColumnValue(row, COLUMN_MAP.partnerIco) || null,
        description: getColumnValue(row, COLUMN_MAP.description) || null,
        syncedAt: new Date(),
      };

      const existing = await prisma.abraInvoice.findUnique({
        where: { abraId: uniqueId },
      });

      if (existing) {
        await prisma.abraInvoice.update({
          where: { abraId: uniqueId },
          data: invoiceData,
        });
        result.updated++;
      } else {
        await prisma.abraInvoice.create({
          data: { abraId: uniqueId, ...invoiceData },
        });
        result.imported++;
      }
    } catch (err) {
      result.errors.push(`Řádek ${i + 2}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return result;
}
