import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    const { id, rating } = await req.json();

    // 确保打分在 1-10 之间
    if (rating < 1 || rating > 10) {
      return NextResponse.json({ error: "评分必须在 1-10 之间" }, { status: 400 });
    }

    // 更新打分，注意要核对这条记录是不是这个用户的，防止乱改别人的
    await prisma.feedback.update({
      where: { 
        id,
        userEmail: session.user.email // 双重保险
      },
      data: { rating }
    });

    return NextResponse.json({ success: true, message: "评分成功" });
  } catch (error) {
    return NextResponse.json({ error: "评分失败" }, { status: 500 });
  }
}