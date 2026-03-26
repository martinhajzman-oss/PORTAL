import { PrismaClient, UserRole, PostCategory, TaskStatus, TaskPriority, InvoiceType, InvoiceStatus } from "@prisma/client";
import { hash } from "crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  return hash("sha256", password);
}

async function main() {
  console.log("🌱 Spouštím seed databáze...");

  // Uživatelé
  const admin = await prisma.user.upsert({
    where: { email: "admin@firma.cz" },
    update: {},
    create: {
      email: "admin@firma.cz",
      name: "Jan Novák",
      password: hashPassword("Admin1234!"),
      role: UserRole.ADMIN,
      position: "Ředitel",
      phone: "+420 777 001 001",
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: "manager@firma.cz" },
    update: {},
    create: {
      email: "manager@firma.cz",
      name: "Petra Svobodová",
      password: hashPassword("Manager1234!"),
      role: UserRole.MANAGER,
      position: "Vedoucí prodeje",
      phone: "+420 777 001 002",
    },
  });

  const user1 = await prisma.user.upsert({
    where: { email: "tomas@firma.cz" },
    update: {},
    create: {
      email: "tomas@firma.cz",
      name: "Tomáš Kratochvíl",
      password: hashPassword("User1234!"),
      role: UserRole.USER,
      position: "Obchodní zástupce",
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: "lucie@firma.cz" },
    update: {},
    create: {
      email: "lucie@firma.cz",
      name: "Lucie Horáková",
      password: hashPassword("User1234!"),
      role: UserRole.USER,
      position: "Účetní",
    },
  });

  console.log("✅ Uživatelé vytvořeni");

  // Projekt
  const project = await prisma.project.upsert({
    where: { id: "project-1" },
    update: {},
    create: {
      id: "project-1",
      name: "Rekonstrukce webu",
      description: "Nový firemní web Q1 2026",
      color: "#8b5cf6",
    },
  });

  // Nástěnka
  await prisma.post.createMany({
    skipDuplicates: true,
    data: [
      {
        id: "post-1",
        title: "Vítejte na novém interním portálu!",
        content: "S radostí oznamujeme spuštění nového interního portálu. Najdete zde nástěnku s firemními novinkami, správu úkolů, sdílení dokumentů a analytická data z ABRA GEN. V případě problémů kontaktujte IT oddělení.",
        category: PostCategory.IMPORTANT,
        pinned: true,
        authorId: admin.id,
      },
      {
        id: "post-2",
        title: "Firemní vánoční večírek – potvrzení účasti",
        content: "Prosím všechny zaměstnance o potvrzení účasti na firemním večírku do 15. 12. Místo konání: Restaurant U Zlaté koruny, Praha 1. Začátek v 18:00.",
        category: PostCategory.EVENT,
        pinned: false,
        authorId: manager.id,
      },
      {
        id: "post-3",
        title: "Aktualizace VPN klienta",
        content: "IT oddělení upozorňuje na nutnost aktualizace VPN klienta na verzi 5.2.1. Aktualizaci proveďte do konce týdne. Instalátor naleznete v sekci Dokumenty → IT.",
        category: PostCategory.IT,
        pinned: false,
        authorId: admin.id,
      },
    ],
  });

  console.log("✅ Příspěvky na nástěnce vytvořeny");

  // Úkoly
  await prisma.task.createMany({
    skipDuplicates: true,
    data: [
      {
        id: "task-1",
        title: "Připravit nabídku pro klienta Alfa s.r.o.",
        description: "Zpracovat cenovou nabídku dle specifikace z meetingu 10.3.",
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        dueDate: new Date("2026-04-05"),
        assigneeId: user1.id,
        creatorId: manager.id,
        projectId: null,
        tags: ["obchod", "nabídka"],
      },
      {
        id: "task-2",
        title: "Odsouhlasení faktur za únor",
        description: "Zkontrolovat a odsouhlasit přijaté faktury za únor 2026.",
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        dueDate: new Date("2026-03-31"),
        assigneeId: user2.id,
        creatorId: admin.id,
        tags: ["účetnictví", "faktury"],
      },
      {
        id: "task-3",
        title: "Redesign úvodní stránky webu",
        description: "Vytvořit nový wireframe v Figma a poslat ke schválení.",
        status: TaskStatus.REVIEW,
        priority: TaskPriority.MEDIUM,
        dueDate: new Date("2026-04-15"),
        assigneeId: user1.id,
        creatorId: manager.id,
        projectId: project.id,
        tags: ["web", "design"],
      },
      {
        id: "task-4",
        title: "Aktualizovat ceník produktů",
        status: TaskStatus.DONE,
        priority: TaskPriority.LOW,
        assigneeId: user2.id,
        creatorId: admin.id,
        tags: ["produkty"],
      },
      {
        id: "task-5",
        title: "Nastavit zálohu databáze",
        description: "Nakonfigurovat automatické zálohování PostgreSQL každou noc.",
        status: TaskStatus.TODO,
        priority: TaskPriority.URGENT,
        dueDate: new Date("2026-03-30"),
        assigneeId: admin.id,
        creatorId: admin.id,
        tags: ["IT", "infrastruktura"],
      },
    ],
  });

  console.log("✅ Úkoly vytvořeny");

  // Složky a dokumenty
  const itFolder = await prisma.folder.upsert({
    where: { id: "folder-it" },
    update: {},
    create: { id: "folder-it", name: "IT" },
  });

  const hrFolder = await prisma.folder.upsert({
    where: { id: "folder-hr" },
    update: {},
    create: { id: "folder-hr", name: "HR" },
  });

  await prisma.document.createMany({
    skipDuplicates: true,
    data: [
      {
        id: "doc-1",
        title: "Onboarding příručka",
        content: "# Příručka pro nové zaměstnance\n\nVítejte ve firmě! Tato příručka vám pomůže zorientovat se...",
        type: "WIKI",
        authorId: admin.id,
        folderId: hrFolder.id,
        tags: ["HR", "onboarding"],
      },
      {
        id: "doc-2",
        title: "VPN instalační průvodce v5.2.1",
        content: "# Instalace VPN klienta\n\n## Krok 1\nStáhněte instalátor...",
        type: "WIKI",
        authorId: admin.id,
        folderId: itFolder.id,
        tags: ["IT", "VPN", "bezpečnost"],
      },
      {
        id: "doc-3",
        title: "Ceník 2026 Q1.xlsx",
        type: "FILE",
        mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        size: 24576,
        authorId: manager.id,
        tags: ["ceník", "obchod"],
      },
      {
        id: "doc-4",
        title: "Pracovní řád",
        content: "# Pracovní řád\n\n## Čl. 1 – Základní ustanovení\n\nTento pracovní řád...",
        type: "WIKI",
        authorId: admin.id,
        folderId: hrFolder.id,
        tags: ["HR", "předpisy"],
      },
    ],
  });

  console.log("✅ Dokumenty vytvořeny");

  // ABRA GEN – vzorová data (faktur)
  const now = new Date();
  const invoices = [];

  // Vydané faktury (tržby) – posledních 6 měsíců
  const months = [
    { offset: 5, amount: 485000, vat: 101850 },
    { offset: 4, amount: 521000, vat: 109410 },
    { offset: 3, amount: 398000, vat: 83580 },
    { offset: 2, amount: 612000, vat: 128520 },
    { offset: 1, amount: 589000, vat: 123690 },
    { offset: 0, amount: 634000, vat: 133140 },
  ];

  for (const m of months) {
    const date = new Date(now.getFullYear(), now.getMonth() - m.offset, 1);
    // 4–6 faktur za měsíc
    for (let i = 1; i <= 5; i++) {
      const invoiceDate = new Date(date.getFullYear(), date.getMonth(), i * 4);
      invoices.push({
        abraId: `VF-${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${i}`,
        number: `VF${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(i).padStart(3, "0")}`,
        type: InvoiceType.ISSUED,
        date: invoiceDate,
        dueDate: new Date(invoiceDate.getTime() + 14 * 24 * 60 * 60 * 1000),
        totalAmount: Math.round((m.amount / 5) * (0.8 + Math.random() * 0.4)),
        vatAmount: Math.round((m.vat / 5) * (0.8 + Math.random() * 0.4)),
        status: m.offset > 0 ? InvoiceStatus.PAID : (i <= 3 ? InvoiceStatus.PAID : InvoiceStatus.UNPAID),
        partnerName: ["Alfa s.r.o.", "Beta a.s.", "Gama s.r.o.", "Delta Corp", "Epsilon spol."][i - 1],
        partnerIco: `${12345678 + i}`,
        description: `Dodávka zboží ${date.getMonth() + 1}/${date.getFullYear()}`,
        currency: "CZK",
      });
    }
  }

  // Přijaté faktury (náklady) – posledních 6 měsíců
  const costMonths = [
    { offset: 5, amount: 210000 },
    { offset: 4, amount: 195000 },
    { offset: 3, amount: 230000 },
    { offset: 2, amount: 215000 },
    { offset: 1, amount: 245000 },
    { offset: 0, amount: 228000 },
  ];

  for (const m of costMonths) {
    const date = new Date(now.getFullYear(), now.getMonth() - m.offset, 1);
    for (let i = 1; i <= 4; i++) {
      const invoiceDate = new Date(date.getFullYear(), date.getMonth(), i * 5);
      invoices.push({
        abraId: `PF-${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${i}`,
        number: `PF${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(i).padStart(3, "0")}`,
        type: InvoiceType.RECEIVED,
        date: invoiceDate,
        dueDate: new Date(invoiceDate.getTime() + 30 * 24 * 60 * 60 * 1000),
        totalAmount: Math.round((m.amount / 4) * (0.7 + Math.random() * 0.6)),
        vatAmount: Math.round((m.amount / 4) * 0.21 * (0.7 + Math.random() * 0.6)),
        status: m.offset > 0 ? InvoiceStatus.PAID : InvoiceStatus.UNPAID,
        partnerName: ["Dodavatel Praha s.r.o.", "TechSupply a.s.", "LogiCo s.r.o.", "Office Pro"][i - 1],
        partnerIco: `${87654321 + i}`,
        description: `Faktura za služby ${date.getMonth() + 1}/${date.getFullYear()}`,
        currency: "CZK",
      });
    }
  }

  for (const invoice of invoices) {
    await prisma.abraInvoice.upsert({
      where: { abraId: invoice.abraId },
      update: {},
      create: {
        ...invoice,
        totalAmount: invoice.totalAmount,
        vatAmount: invoice.vatAmount,
      },
    });
  }

  console.log("✅ ABRA GEN vzorová data vytvořena");
  console.log("\n🎉 Seed dokončen!\n");
  console.log("Přihlašovací údaje:");
  console.log("  Admin:   admin@firma.cz   / Admin1234!");
  console.log("  Manager: manager@firma.cz / Manager1234!");
  console.log("  User:    tomas@firma.cz   / User1234!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
