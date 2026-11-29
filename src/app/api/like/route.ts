import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "请先登录" }, { status: 401 });

  const { videoId, type } = await req.json();

  try {
    const existing = await prisma.videoLike.findUnique({
      where: {
        userId_videoId: { userId: session.user.id, videoId }
      }
    });

    if (existing) {
      if (existing.type === type) {
        // 如果点的是同一个（比如已经赞了又点赞），就取消
        await prisma.videoLike.delete({ where: { id: existing.id } });
      } else {
        // 如果换了（比如从赞变踩），就更新
        await prisma.videoLike.update({
          where: { id: existing.id },
          data: { type }
        });
      }
    } else {
      // 没点过，新建记录
      await prisma.videoLike.create({
        data: { userId: session.user.id, videoId, type }
      });
    }

    // 重新统计最新的赞和踩数量
    const likesCount = await prisma.videoLike.count({ where: { videoId, type: "like" } });
    const dislikesCount = await prisma.videoLike.count({ where: { videoId, type: "dislike" } });

    return NextResponse.json({ 
      success: true, 
      likes: likesCount, 
      dislikes: dislikesCount,
      status: existing && existing.type === type ? "removed" : "added"
    });
  } catch (error) {
    return NextResponse.json({ error: "操作失败" }, { status: 500 });
  }
}