import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const CreatePostSchema = z.object({
  title: z.string().min(1).max(255),
  content: z.string().min(1),
  category: z.enum(["GENERAL", "IMPORTANT", "EVENT", "IT", "HR"]).default("GENERAL"),
  pinned: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });

  const role = (session.user as { role?: string }).role;
  if (!["ADMIN", "MANAGER"].includes(role ?? "")) {
    return NextResponse.json({ error: "Nedostatečná oprávnění" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = CreatePostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Neplatná data" }, { status: 400 });
  }

  const post = await prisma.post.create({
    data: {
      ...parsed.data,
      authorId: session.user.id!,
    },
    include: {
      author: { select: { id: true, name: true, avatar: true, position: true } },
      _count: { select: { comments: true } },
    },
  });

  return NextResponse.json(post, { status: 201 });
}
