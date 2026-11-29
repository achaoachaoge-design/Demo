import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// 1. 获取所有反馈列表（并带上最新的一条聊天记录 + 用户昵称）
export async function GET() {
  try {
    const session = await auth();
    
    // 🌟 放行超级管理员和副管理员
    if (!session?.user?.email) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }
    const currentUser = await prisma.user.findUnique({
      where: { email: session.user.email }
    });
    if (currentUser?.isAdmin !== true && session.user.email !== "test@test.com") {
      return NextResponse.json({ error: "没有权限" }, { status: 403 });
    }

    const feedbacks = await prisma.feedback.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1
        }
      }
    });

    // 🌟 核心修复：批量查出所有相关用户的昵称，避免在 map 里循环查库
    const userEmails = Array.from(new Set(feedbacks.map(fb => fb.userEmail)));
    const users = await prisma.user.findMany({
      where: { email: { in: userEmails } },
      select: { email: true, name: true }
    });
    const userMap = new Map(users.map(u => [u.email, u.name]));

    const formattedMessages = feedbacks.map(fb => {
      const latestMsg = fb.messages.length > 0 ? fb.messages[0] : null;
      
      return {
        id: fb.id,
        userEmail: fb.userEmail,
        // 🌟 返回昵称，没昵称就用邮箱兜底
        userName: userMap.get(fb.userEmail) || fb.userEmail,
        status: fb.status,
        adminRead: fb.adminRead,
        content: latestMsg ? latestMsg.content : fb.content,
        sender: latestMsg ? latestMsg.sender : "user", // "user" 或 "admin"
        // 🌟 新增：最新消息是谁发的（比如具体的管理员账号），没有则为 null
        senderName: latestMsg?.senderName || null,
        createdAt: latestMsg ? latestMsg.createdAt : fb.createdAt,
        rating: fb.rating
      };
    });

    return NextResponse.json(formattedMessages);
  } catch (error) {
    console.error("GET /api/admin/messages 失败:", error);
    return NextResponse.json({ error: "获取失败" }, { status: 500 });
  }
}

// 2. 处理"标记解决"和"改回待解决"操作
export async function PATCH(req: Request) {
  try {
    const session = await auth();
    
    // 🌟 放行超级管理员和副管理员
    if (!session?.user?.email) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }
    const currentUser = await prisma.user.findUnique({
      where: { email: session.user.email }
    });
    if (currentUser?.isAdmin !== true && session.user.email !== "test@test.com") {
      return NextResponse.json({ error: "没有权限" }, { status: 403 });
    }

    const { id, action } = await req.json();

    if (action === "resolve") {
      await prisma.feedback.update({
        where: { id },
        data: { 
          status: "resolved",
          adminRead: true, // 🌟 标记已解决时，顺手把未读状态清掉
          userRead: true   // 🌟 顺便把用户端也标记为已读，消除用户端的红点
        }
      });
      return NextResponse.json({ success: true, message: "已标记为已解决" });
    } 

    // 改回待解决
    if (action === "unresolve") {
      await prisma.feedback.update({
        where: { id },
        data: { 
          status: "pending",
          adminRead: true, // 🌟 改回待解决时，顺手把未读状态清掉
          userRead: true
        }
      });
      return NextResponse.json({ success: true, message: "已改回待解决" });
    }

    return NextResponse.json({ error: "未知操作" }, { status: 400 });
  } catch (error) {
    console.error("PATCH /api/admin/messages 失败:", error);
    return NextResponse.json({ error: "操作失败" });
  }
}

// 3. 彻底删除某条消息
export async function DELETE(req: Request) {
  try {
    const session = await auth();
    
    // 🌟 放行超级管理员和副管理员
    if (!session?.user?.email) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }
    const currentUser = await prisma.user.findUnique({
      where: { email: session.user.email }
    });
    if (currentUser?.isAdmin !== true && session.user.email !== "test@test.com") {
      return NextResponse.json({ error: "没有权限" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "缺少消息 ID" }, { status: 400 });
    }

    await prisma.feedback.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: "已删除该消息" });
  } catch (error) {
    console.error("DELETE /api/admin/messages 失败:", error);
    return NextResponse.json({ error: "删除失败" });
  }
}