import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "请先登录" }, { status: 401 });

    const { name, image, contact, oldSecurityAnswer, securityAnswer, oldPassword, newPassword } = await req.json();

    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    if (!user) return NextResponse.json({ error: "用户不存在" }, { status: 404 });

    // 如果要改密码，先验证旧密码
    let hashedPassword = user.password;
    if (newPassword) {
      if (!oldPassword) return NextResponse.json({ error: "请输入旧密码" }, { status: 400 });
      const isValid = await bcrypt.compare(oldPassword, user.password || "");
      if (!isValid) return NextResponse.json({ error: "旧密码错误" }, { status: 400 });
      hashedPassword = await bcrypt.hash(newPassword, 10);
    }

    // 🌟 如果要改密保答案，先验证旧答案
    let finalSecurityAnswer = user.securityAnswer;
    if (securityAnswer) {
      if (!oldSecurityAnswer) {
        return NextResponse.json({ error: "请输入旧密保答案" }, { status: 400 });
      }
      const oldInput = oldSecurityAnswer.trim().toLowerCase();
      if (user.securityAnswer !== oldInput) {
        return NextResponse.json({ error: "旧密保答案不正确" }, { status: 400 });
      }
      finalSecurityAnswer = securityAnswer.trim().toLowerCase();
    }

    // 更新用户信息
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: name !== undefined ? name : user.name,
        image: image !== undefined ? image : user.image,
        contact: contact !== undefined ? contact : user.contact,
        securityAnswer: finalSecurityAnswer,
        password: hashedPassword,
      }
    });

    return NextResponse.json({ success: true, message: "资料更新成功" });
  } catch (error) {
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
}