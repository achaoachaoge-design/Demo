import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    // 🌟 核心修改：查出反馈的同时，关联查询最新的一条聊天记录
    const feedbacks = await prisma.feedback.findMany({
      where: { 
        userEmail: session.user.email,
        status: { not: "resolved" } // 🌟 核心：已解决的消息不参与未读检测
      },
      orderBy: { createdAt: "desc" },
      include: {
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1
        }
      }
    });

    // 格式化数据，把最新消息替换到 content 上
    const formattedMessages = feedbacks.map(fb => {
      const latestMsg = fb.messages.length > 0 ? fb.messages[0] : null;
      return {
        id: fb.id,
        content: latestMsg ? latestMsg.content : fb.content, // 🌟 变成最新消息
        status: fb.status,
        rating: fb.rating,
        userRead: fb.userRead,
        sender: latestMsg ? latestMsg.sender : "user", // 🌟 判断是谁发的
        createdAt: latestMsg ? latestMsg.createdAt : fb.createdAt
      };
    });

    return NextResponse.json(formattedMessages);
  } catch (error) {
    return NextResponse.json({ error: "获取失败" }, { status: 500 });
  }
}