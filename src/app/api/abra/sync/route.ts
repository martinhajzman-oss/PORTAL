import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { syncAll } from "@/lib/abra/api";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  }

  // Pouze admin a manager
  const role = (session.user as { role?: string }).role;
  if (!["ADMIN", "MANAGER"].includes(role ?? "")) {
    return NextResponse.json({ error: "Nedostatečná oprávnění" }, { status: 403 });
  }

  // Zaznamenat start synchronizace
  const syncLog = await prisma.abraSyncLog.create({
    data: {
      type: "FULL",
      status: "RUNNING",
      source: "API",
    },
  });

  try {
    const result = await syncAll(6);

    await prisma.abraSyncLog.update({
      where: { id: syncLog.id },
      data: {
        status: "SUCCESS",
        recordsIn: result.issued + result.received,
        recordsOut: result.issued + result.received,
        finishedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      issued: result.issued,
      received: result.received,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Neznámá chyba";

    await prisma.abraSyncLog.update({
      where: { id: syncLog.id },
      data: {
        status: "FAILED",
        error: message,
        finishedAt: new Date(),
      },
    });

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
