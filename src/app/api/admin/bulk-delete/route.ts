import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (session?.user?.email !== "test@test.com") {
      return NextResponse.json({ error: "没有权限" }, { status: 403 });
    }

    const { ids } = await req.json(); // ids 是一个数组，比如 ["id1", "id2"]

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: "缺少视频 ID 列表" }, { status: 400 });
    }

    // 使用 Prisma 的 in 操作符，一次性删除多个
    await prisma.video.deleteMany({
      where: {
        id: { in: ids }
      }
    });

    return NextResponse.json({ success: true, message: `成功删除了 ${ids.length} 个视频` });
  } catch (error) {
    return NextResponse.json({ error: "批量删除失败" }, { status: 500 });
  }
}