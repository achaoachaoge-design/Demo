import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// 获取某个视频的所有评论
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const videoId = searchParams.get("videoId");
    if (!videoId) return NextResponse.json({ error: "缺少视频ID" }, { status: 400 });

    const comments = await prisma.comment.findMany({
      where: { videoId },
      orderBy: { createdAt: "desc" }, // 最新的在最前面
      include: {
        user: { select: { email: true } } // 顺带查出发评论人的用户名
      }
    });

    return NextResponse.json(comments);
  } catch (error) {
    return NextResponse.json({ error: "获取失败" }, { status: 500 });
  }
}

// 发表新评论
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "请先登录" }, { status: 401 });

    const { content, videoId } = await req.json();
    if (!content || !videoId) return NextResponse.json({ error: "内容和视频ID不能为空" }, { status: 400 });

    const newComment = await prisma.comment.create({
      data: {
        content,
        videoId,
        userId: session.user.id,
      },
      include: {
        user: { select: { email: true } }
      }
    });

    return NextResponse.json({ success: true, comment: newComment });
  } catch (error) {
    return NextResponse.json({ error: "发送失败" }, { status: 500 });
  }
}