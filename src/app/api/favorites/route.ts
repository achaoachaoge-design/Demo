import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    // 去数据库里把该用户收藏的视频连表查出来
    const favorites = await prisma.favorite.findMany({
      where: { userId: session.user.id },
      include: {
        video: true, // 连带查出视频的详细信息
      },
      orderBy: { createdAt: 'desc' } // 按收藏时间倒序
    });

    return NextResponse.json(favorites);
  } catch (error) {
    console.error("获取收藏列表失败:", error);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}