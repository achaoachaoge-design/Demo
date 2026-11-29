import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    const { id } = await req.json();

    // 校验：只能删自己的反馈
    const feedback = await prisma.feedback.findUnique({ where: { id } });
    if (!feedback) {
      return NextResponse.json({ error: "找不到记录" }, { status: 404 });
    }

    if (feedback.userEmail !== session.user.email) {
      return NextResponse.json({ error: "没有权限" }, { status: 403 });
    }

    // 彻底删除（关联的 ChatMessage 会因为有 onDelete: Cascade 自动删除）
    await prisma.feedback.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: "对话已彻底删除" });
  } catch (error) {
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}