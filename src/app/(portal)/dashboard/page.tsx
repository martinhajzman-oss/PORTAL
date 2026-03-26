import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Header from "@/components/layout/Header";
import DashboardStats from "@/components/dashboard/DashboardStats";
import RecentTasks from "@/components/dashboard/RecentTasks";
import RecentPosts from "@/components/dashboard/RecentPosts";
import RevenueWidget from "@/components/dashboard/RevenueWidget";
import { getAbraStats, getMonthlyRevenue } from "@/lib/abra/stats";

export const metadata: Metadata = { title: "Dashboard" };

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();

  const [taskStats, postStats, docStats, abraStats, monthlyRevenue, recentTasks, pinnedPosts] =
    await Promise.all([
      prisma.task.groupBy({
        by: ["status"],
        _count: { id: true },
      }),
      prisma.post.aggregate({ _count: { id: true } }),
      prisma.document.aggregate({ _count: { id: true } }),
      getAbraStats(),
      getMonthlyRevenue(6),
      prisma.task.findMany({
        where: {
          status: { in: ["TODO", "IN_PROGRESS", "REVIEW"] },
          OR: [
            { assigneeId: session?.user?.id },
            { creatorId: session?.user?.id },
          ],
        },
        include: {
          assignee: { select: { id: true, name: true, avatar: true } },
          project: { select: { id: true, name: true, color: true } },
        },
        orderBy: [{ priority: "desc" }, { dueDate: "asc" }],
        take: 5,
      }),
      prisma.post.findMany({
        where: { pinned: true },
        include: {
          author: { select: { id: true, name: true, avatar: true, position: true } },
          _count: { select: { comments: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
    ]);

  const taskStatusMap = Object.fromEntries(
    taskStats.map((s) => [s.status, s._count.id])
  );

  const stats = {
    tasks: {
      total: taskStats.reduce((sum, s) => sum + s._count.id, 0),
      todo: taskStatusMap["TODO"] ?? 0,
      inProgress: taskStatusMap["IN_PROGRESS"] ?? 0,
      done: taskStatusMap["DONE"] ?? 0,
    },
    posts: { total: postStats._count.id, pinned: pinnedPosts.length },
    documents: { total: docStats._count.id },
    abra: abraStats,
  };

  return (
    <>
      <Header
        title={`Dobrý den, ${session?.user?.name?.split(" ")[0]} 👋`}
        user={session?.user}
      />
      <main className="flex-1 p-6 space-y-6">
        {/* KPI karty */}
        <DashboardStats stats={stats} />

        {/* Druhý řádek: Graf + Úkoly */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <RevenueWidget data={monthlyRevenue} />
          </div>
          <div>
            <RecentTasks tasks={recentTasks} />
          </div>
        </div>

        {/* Třetí řádek: Nástěnka */}
        <RecentPosts posts={pinnedPosts} />
      </main>
    </>
  );
}
