import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (session?.user?.email !== "test@test.com") {
      return NextResponse.json({ error: "没有权限" }, { status: 403 });
    }

    const { id } = await req.json();

    // 🌟 核心：点开对话时，不仅标记已读，顺手把状态改成“已解决”，这样红点数字立刻变 0
    await prisma.feedback.update({
      where: { id },
      data: { 
        adminRead: true,
        status: "resolved" // 自动变已解决
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "操作失败" }, { status: 500 });
  }
}