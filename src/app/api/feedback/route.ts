import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    const { content } = await req.json();

    if (!content || content.trim() === "") {
      return NextResponse.json({ error: "反馈内容不能为空" }, { status: 400 });
    }

    await prisma.feedback.create({
      data: {
        content,
        userEmail: session.user.email,
        userRead: true,   // 🌟 用户自己发的消息，对用户自己来说是已读的
        adminRead: false, // 🌟 管理员还没看，所以管理员端是未读
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "提交失败" }, { status: 500 });
  }
}