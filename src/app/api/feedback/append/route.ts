import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) return NextResponse.json({ error: "请先登录" }, { status: 401 });

    const { content } = await req.json();

    // 1. 查找该用户最近一条未解决的反馈
    const latestFeedback = await prisma.feedback.findFirst({
      where: { 
        userEmail: session.user.email,
        status: "pending"
      },
      orderBy: { createdAt: "desc" }
    });

    // 2. 如果找到了，就往聊天记录里追加
    if (latestFeedback) {
      await prisma.chatMessage.create({
        data: {
          feedbackId: latestFeedback.id,
          sender: "user",
          content,
        }
      });
      
      // 顺便把状态改回未解决，提醒管理员
      await prisma.feedback.update({
        where: { id: latestFeedback.id },
        data: { adminRead: false, userRead: true }
      });
      
      return NextResponse.json({ success: true, appended: true });
    }

    // 3. 如果没找到，就新建一条反馈
    await prisma.feedback.create({
      data: {
        content,
        userEmail: session.user.email,
        userRead: true,
        adminRead: false,
      }
    });

    return NextResponse.json({ success: true, appended: false });
  } catch (error) {
    return NextResponse.json({ error: "提交失败" }, { status: 500 });
  }
}