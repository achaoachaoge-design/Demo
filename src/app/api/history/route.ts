import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// 获取观看历史
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    const history = await prisma.watchHistory.findMany({
      where: { userId: session.user.id },
      orderBy: { watchedAt: "desc" },
      include: { video: true }
    });

    return NextResponse.json(history);
  } catch (error) {
    return NextResponse.json({ error: "获取失败" }, { status: 500 });
  }
}

// 一键清空观看历史
export async function DELETE() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    await prisma.watchHistory.deleteMany({
      where: { userId: session.user.id }
    });

    return NextResponse.json({ success: true, message: "观看历史已清空" });
  } catch (error) {
    return NextResponse.json({ error: "清空失败" }, { status: 500 });
  }
}