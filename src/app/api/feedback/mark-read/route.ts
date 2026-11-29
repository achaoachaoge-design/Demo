import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) return NextResponse.json({ error: "未登录" }, { status: 401 });

    const { id } = await req.json();

    // 把这个反馈记录设为已读
    await prisma.feedback.update({
      where: { id, userEmail: session.user.email },
      data: { userRead: true }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "操作失败" }, { status: 500 });
  }
}