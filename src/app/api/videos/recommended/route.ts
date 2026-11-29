import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const excludeId = searchParams.get("excludeId") || "";

  const take = 10; // 🌟 每次最多加载 10 个
  const skip = (page - 1) * take;

  try {
    const videos = await prisma.video.findMany({
      where: {
        isPublished: true,
        id: { not: excludeId }
      },
      take: take,
      skip: skip,
      orderBy: [
        { views: 'desc' },
        { favorites: { _count: 'desc' } },
        { duration: 'desc' }
      ]
    });

    return NextResponse.json(videos);
  } catch (error) {
    return NextResponse.json({ error: "获取推荐失败" }, { status: 500 });
  }
}