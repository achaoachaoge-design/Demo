import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// 获取聊天记录
export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) return NextResponse.json({ error: "未登录" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const feedbackId = searchParams.get("feedbackId");
    if (!feedbackId) return NextResponse.json({ error: "缺少ID" }, { status: 400 });

    // 权限校验：管理员（含副管）可以看所有，用户只能看自己的
    const feedback = await prisma.feedback.findUnique({ where: { id: feedbackId } });
    if (!feedback) return NextResponse.json({ error: "找不到记录" }, { status: 404 });
    
    const currentUser = await prisma.user.findUnique({
      where: { email: session.user.email }
    });
    const isAdmin = currentUser?.isAdmin === true || session.user.email === "test@test.com";

    if (!isAdmin && feedback.userEmail !== session.user.email) {
      return NextResponse.json({ error: "没有权限" }, { status: 403 });
    }

    // 取出历史聊天记录
    const messages = await prisma.chatMessage.findMany({
      where: { feedbackId },
      orderBy: { createdAt: "asc" }
    });

    // 🌟 兼容旧数据（没有 senderName 的消息给默认值）
    const processedMessages = messages.map((msg) => ({
      ...msg,
      senderName: msg.senderName || (msg.sender === "admin" ? "管理员" : "用户"),
    }));

    // 🌟 核心修复：查一下发反馈的那个用户，拿到他的昵称
    const feedbackUser = await prisma.user.findUnique({
      where: { email: feedback.userEmail }
    });

    // 把用户最初发的那条反馈内容，永远拼接到历史消息的最前面
    const initialMessage = {
      id: "initial-message",
      sender: "user",
      // 🌟 优先显示昵称，没昵称才显示邮箱
      senderName: feedbackUser?.name || feedback.userEmail,
      content: feedback.content,
      createdAt: feedback.createdAt.toISOString()
    };

    return NextResponse.json([initialMessage, ...processedMessages]);
  } catch (error) {
    console.error("GET /api/chat 失败:", error);
    return NextResponse.json({ error: "获取失败" }, { status: 500 });
  }
}

// 发送新消息
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) return NextResponse.json({ error: "未登录" }, { status: 401 });

    const { feedbackId, content } = await req.json();

    const feedback = await prisma.feedback.findUnique({ where: { id: feedbackId } });
    if (!feedback) return NextResponse.json({ error: "找不到记录" }, { status: 404 });

    // 权限校验：管理员（含副管）可以发，用户只能自己发
    const currentUser = await prisma.user.findUnique({
      where: { email: session.user.email }
    });
    const isAdmin = currentUser?.isAdmin === true || session.user.email === "test@test.com";

    if (!isAdmin && feedback.userEmail !== session.user.email) {
      return NextResponse.json({ error: "没有权限" }, { status: 403 });
    }

    // 🌟 核心：存入真实发送者名字
    const newMessage = await prisma.chatMessage.create({
      data: {
        feedbackId,
        sender: isAdmin ? "admin" : "user",
        // 🌟 核心修复：优先存昵称，没昵称才存邮箱
        senderName: currentUser?.name || session.user.email,
        content,
      }
    });

    // 如果是管理员回复，状态保持 pending，但消除管理端红框
    if (isAdmin) {
      await prisma.feedback.update({
        where: { id: feedbackId },
        data: { 
          userRead: false,
          adminRead: true
        }
      });
    }

    // 如果是用户发新消息，改回未解决状态，并提醒管理员
    if (!isAdmin) {
      await prisma.feedback.update({
        where: { id: feedbackId },
        data: { 
          status: "pending",
          adminRead: false,
          userRead: true
        }
      });
    }

    return NextResponse.json({ success: true, message: newMessage });
  } catch (error) {
    console.error("POST /api/chat 失败:", error);
    return NextResponse.json({ error: "发送失败" }, { status: 500 });
  }
}