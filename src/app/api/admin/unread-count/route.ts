import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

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

    // 只统计“未读”的，而不是“未解决”的，这样点进去红点就没了
    const count = await prisma.feedback.count({
      where: { 
        adminRead: false, 
        status: "pending"
      }
    });

    return NextResponse.json({ count });
  } catch (error) {
    return NextResponse.json({ error: "查询失败" }, { status: 500 });
  }
}