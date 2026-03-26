import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Header from "@/components/layout/Header";
import TaskBoard from "@/components/ukoly/TaskBoard";
import NewTaskButton from "@/components/ukoly/NewTaskButton";

export const metadata: Metadata = { title: "Úkoly" };

export const dynamic = "force-dynamic";

export default async function UkolyPage() {
  const session = await auth();

  const tasks = await prisma.task.findMany({
    include: {
      assignee: { select: { id: true, name: true, avatar: true } },
      creator: { select: { id: true, name: true } },
      project: { select: { id: true, name: true, color: true } },
    },
    orderBy: [{ priority: "desc" }, { dueDate: "asc" }, { createdAt: "desc" }],
    where: { status: { not: "CANCELLED" } },
  });

  const projects = await prisma.project.findMany({
    orderBy: { name: "asc" },
  });

  const users = await prisma.user.findMany({
    select: { id: true, name: true, avatar: true },
    orderBy: { name: "asc" },
  });

  return (
    <>
      <Header
        title="Úkoly"
        user={session?.user}
        actions={<NewTaskButton />}
      />
      <main className="flex-1 p-6">
        <TaskBoard
          tasks={tasks}
          projects={projects}
          users={users}
          currentUserId={session?.user?.id ?? ""}
        />
      </main>
    </>
  );
}
