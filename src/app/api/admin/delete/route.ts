import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    
    // 只有管理员能删除
    if (!session?.user?.email || session.user.email !== "test@test.com") {
      return NextResponse.json({ error: "你没有管理员权限" }, { status: 403 });
    }

    const { videoId } = await req.json();

    if (!videoId) {
      return NextResponse.json({ error: "缺少视频ID" }, { status: 400 });
    }

    // 从数据库里删除（关联的点赞、收藏等会因为有 Cascade 自动删除）
    await prisma.video.delete({
      where: { id: videoId }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("删除失败:", error);
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}