import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { contact } = await req.json();

    // 用注册时填写的手机或邮箱去查用户
    const user = await prisma.user.findFirst({
      where: { contact }
    });

    if (!user || !user.securityQuestion) {
      return NextResponse.json({ error: "该账号未设置密保问题，请联系管理员" }, { status: 404 });
    }

    // 把密保问题返回给前端
    return NextResponse.json({ 
      success: true, 
      question: user.securityQuestion 
    });
  } catch (error) {
    return NextResponse.json({ error: "查询失败" }, { status: 500 });
  }
}