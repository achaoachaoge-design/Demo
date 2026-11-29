import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { contact, answer, newPassword } = await req.json();

    // 1. 找到用户
    const user = await prisma.user.findFirst({
      where: { contact }
    });

    if (!user || !user.securityAnswer) {
      return NextResponse.json({ error: "用户不存在或未设置密保" }, { status: 400 });
    }

    // 2. 比对答案（注意：我们在注册时把答案转成了小写，所以这里也要转小写比对）
    const inputAnswer = answer.trim().toLowerCase();
    
    if (inputAnswer !== user.securityAnswer) {
      return NextResponse.json({ error: "密保答案错误，请重试" }, { status: 400 });
    }

    // 3. 密码加密并更新
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword }
    });

    return NextResponse.json({ success: true, message: "密码重置成功" });
  } catch (error) {
    return NextResponse.json({ error: "重置失败" }, { status: 500 });
  }
}