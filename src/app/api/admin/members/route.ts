import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (session?.user?.email !== "test@test.com") {
      return NextResponse.json({ error: "没有权限" }, { status: 403 });
    }

    // 查出所有用户以及他们的订阅信息
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        subscription: true, // 顺带查出订阅状态
      }
    });

    return NextResponse.json(users);
  } catch (error) {
    return NextResponse.json({ error: "获取失败" }, { status: 500 });
  }
}