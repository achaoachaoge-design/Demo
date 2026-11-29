import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { videoId } = await req.json();

  try {
    // 查一下这个用户有没有收藏过这个视频
    const existing = await prisma.favorite.findUnique({
      where: {
        userId_videoId: { userId: session.user.id, videoId }
      }
    });

    if (existing) {
      // 如果收藏过，就删掉（取消收藏）
      await prisma.favorite.delete({ where: { id: existing.id } });
      return NextResponse.json({ status: "removed" });
    } else {
      // 如果没收藏，就新建一条记录
      await prisma.favorite.create({
        data: { userId: session.user.id, videoId }
      });
      return NextResponse.json({ status: "added" });
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "操作失败" }, { status: 500 });
  }
}