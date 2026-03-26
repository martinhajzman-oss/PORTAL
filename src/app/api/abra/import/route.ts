import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { importInvoicesFromCsv } from "@/lib/abra/import";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  }

  const role = (session.user as { role?: string }).role;
  if (!["ADMIN", "MANAGER"].includes(role ?? "")) {
    return NextResponse.json({ error: "Nedostatečná oprávnění" }, { status: 403 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const type = (formData.get("type") as string) || "ISSUED";

  if (!file) {
    return NextResponse.json({ error: "Soubor nebyl nahrán" }, { status: 400 });
  }

  if (!["ISSUED", "RECEIVED"].includes(type)) {
    return NextResponse.json({ error: "Neplatný typ faktur" }, { status: 400 });
  }

  // Max 5MB
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: "Soubor je příliš velký (max 5 MB)" }, { status: 400 });
  }

  const syncLog = await prisma.abraSyncLog.create({
    data: {
      type: type === "ISSUED" ? "INVOICES" : "INVOICES",
      status: "RUNNING",
      source: "CSV",
    },
  });

  try {
    const content = await file.text();
    const result = await importInvoicesFromCsv(content, type as "ISSUED" | "RECEIVED");

    await prisma.abraSyncLog.update({
      where: { id: syncLog.id },
      data: {
        status: "SUCCESS",
        recordsIn: result.imported + result.updated + result.skipped,
        recordsOut: result.imported + result.updated,
        error: result.errors.length > 0 ? result.errors.slice(0, 5).join("; ") : null,
        finishedAt: new Date(),
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Chyba importu";

    await prisma.abraSyncLog.update({
      where: { id: syncLog.id },
      data: { status: "FAILED", error: message, finishedAt: new Date() },
    });

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
