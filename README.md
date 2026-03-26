# Interní portál

Firemní interní portál s nástěnkou, správou úkolů, sdílením dokumentů a analytickými daty z ABRA GEN.

## Technologie

- **Frontend / Backend**: Next.js 15 (App Router) + TypeScript
- **Databáze**: PostgreSQL + Prisma ORM
- **Auth**: NextAuth.js v5 (credentials)
- **UI**: Tailwind CSS + Recharts (grafy)
- **ERP integrace**: ABRA GEN REST API + CSV import

## Moduly

| Modul | URL | Popis |
|---|---|---|
| Dashboard | `/dashboard` | Přehled KPI, tržby, aktivní úkoly |
| Nástěnka | `/nastenska` | Interní oznámení a novinky |
| Úkoly | `/ukoly` | Kanban board + listový pohled |
| Dokumenty | `/dokumenty` | Wiki stránky + sdílené soubory |
| Analytika | `/analytika` | Data z ABRA GEN (tržby, nákupy) |

## Spuštění

### 1. Instalace závislostí

```bash
npm install
```

### 2. Konfigurace prostředí

```bash
cp .env.example .env
# Upravte .env dle vašeho prostředí
```

Povinné proměnné:
```
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=<min 32 znaků>
NEXTAUTH_URL=http://localhost:3000
```

Pro ABRA GEN REST API (volitelné, lze použít CSV import):
```
ABRA_API_URL=https://vaše-abra-instance.cz/api/v1
ABRA_API_KEY=váš-api-klíč
ABRA_COMPANY_ID=id-firmy
```

### 3. Databáze

```bash
# Aplikovat schéma
npm run db:push

# Naplnit vzorová data
npm run db:seed
```

### 4. Spuštění vývojového serveru

```bash
npm run dev
```

Portál bude dostupný na http://localhost:3000

## Testovací přihlašovací údaje (po seed)

| Role | E-mail | Heslo |
|---|---|---|
| Admin | admin@firma.cz | Admin1234! |
| Manager | manager@firma.cz | Manager1234! |
| Uživatel | tomas@firma.cz | User1234! |

## ABRA GEN integrace

### REST API
Nakonfigurujte proměnné `ABRA_API_*` a klikněte na **Synchronizovat ABRA** v sekci Analytika.

### CSV Import
1. V ABRA GEN otevřete Vydané/Přijaté faktury
2. Vyberte záznamy → Export → CSV (UTF-8 s BOM)
3. V portálu klikněte na **Import CSV** a nahrajte soubor

## Produkční nasazení

```bash
npm run build
npm start
```

Doporučujeme nasadit na Vercel nebo vlastní server s PostgreSQL (např. Supabase, Neon, Railway).

## Struktura projektu

```
src/
├── app/
│   ├── (portal)/          # Chráněné stránky portálu
│   │   ├── dashboard/
│   │   ├── nastenska/
│   │   ├── ukoly/
│   │   ├── dokumenty/
│   │   └── analytika/
│   ├── api/               # REST API endpointy
│   │   ├── auth/
│   │   ├── tasks/
│   │   ├── posts/
│   │   └── abra/
│   └── login/
├── components/            # React komponenty
├── lib/
│   ├── abra/              # ABRA GEN integrace
│   ├── auth.ts
│   ├── prisma.ts
│   └── utils.ts
└── types/
prisma/
├── schema.prisma
└── seed.ts
```
