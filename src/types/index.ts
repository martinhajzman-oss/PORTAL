// ─── Uživatelé ────────────────────────────────────────────────────────────────

export type UserRole = "ADMIN" | "MANAGER" | "USER";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string | null;
  position?: string | null;
  phone?: string | null;
  createdAt: Date;
}

// ─── Nástěnka ─────────────────────────────────────────────────────────────────

export type PostCategory = "GENERAL" | "IMPORTANT" | "EVENT" | "IT" | "HR";

export interface Post {
  id: string;
  title: string;
  content: string;
  category: PostCategory;
  pinned: boolean;
  author: Pick<User, "id" | "name" | "avatar" | "position">;
  attachments: Attachment[];
  _count: { comments: number };
  createdAt: Date;
  updatedAt: Date;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  size: number;
}

// ─── Úkoly ────────────────────────────────────────────────────────────────────

export type TaskStatus = "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE" | "CANCELLED";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date | null;
  assignee?: Pick<User, "id" | "name" | "avatar"> | null;
  creator: Pick<User, "id" | "name">;
  project?: Pick<Project, "id" | "name" | "color"> | null;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Project {
  id: string;
  name: string;
  description?: string | null;
  color: string;
  _count?: { tasks: number };
}

// ─── Dokumenty ────────────────────────────────────────────────────────────────

export type DocumentType = "FILE" | "WIKI" | "FOLDER";

export interface Document {
  id: string;
  title: string;
  content?: string | null;
  type: DocumentType;
  mimeType?: string | null;
  size?: number | null;
  url?: string | null;
  folder?: Pick<Folder, "id" | "name"> | null;
  author: Pick<User, "id" | "name">;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Folder {
  id: string;
  name: string;
  parentId?: string | null;
  children?: Folder[];
  _count?: { documents: number };
}

// ─── ABRA GEN ─────────────────────────────────────────────────────────────────

export type InvoiceType = "ISSUED" | "RECEIVED";
export type InvoiceStatus = "PAID" | "UNPAID" | "OVERDUE" | "CANCELLED";

export interface AbraInvoice {
  id: string;
  abraId: string;
  number: string;
  type: InvoiceType;
  date: Date;
  dueDate?: Date | null;
  totalAmount: number;
  vatAmount: number;
  currency: string;
  status: InvoiceStatus;
  partnerName?: string | null;
  partnerIco?: string | null;
  description?: string | null;
  syncedAt: Date;
}

export interface MonthlyRevenue {
  month: string; // "2026-01"
  label: string; // "Led 2026"
  issued: number; // Tržby (vydané faktury)
  received: number; // Náklady (přijaté faktury)
  profit: number; // Zisk
}

export interface TopPartner {
  name: string;
  ico?: string | null;
  totalAmount: number;
  invoiceCount: number;
  type: InvoiceType;
}

export interface AbraStats {
  totalRevenue: number; // Celkové tržby (aktuální měsíc)
  totalCosts: number; // Celkové náklady (aktuální měsíc)
  profit: number; // Zisk
  unpaidIssued: number; // Neuhrazené vydané faktury
  unpaidReceived: number; // Neuhrazené přijaté faktury
  overdueCount: number;
  revenueChange: number; // % změna oproti minulému měsíci
  costsChange: number;
  lastSyncAt?: Date | null;
}

// ─── API odpovědi ─────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface DashboardStats {
  tasks: {
    total: number;
    todo: number;
    inProgress: number;
    done: number;
  };
  posts: {
    total: number;
    pinned: number;
  };
  documents: {
    total: number;
  };
  abra: AbraStats;
}
