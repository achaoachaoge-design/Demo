import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// 🌟 处理“封锁”、“解除封锁”、“赠送 VIP”和“副管理员”操作
export async function PATCH(req: Request) {
  try {
    const session = await auth();
    // 只有超级管理员能执行以下所有操作
    if (session?.user?.email !== "test@test.com") {
      return NextResponse.json({ error: "没有权限" }, { status: 403 });
    }

    const { id, action, days } = await req.json();

    // 核心安全检查：先查出目标用户，如果是超级管理员，拒绝所有操作
    const targetUser = await prisma.user.findUnique({ where: { id } });
    if (!targetUser) {
      return NextResponse.json({ error: "用户不存在" }, { status: 404 });
    }
    if (targetUser.email === "test@test.com") {
      return NextResponse.json({ error: "不能对超级管理员执行此操作！" }, { status: 400 });
    }

    if (action === "block") {
      await prisma.user.update({
        where: { id },
        data: { isBlocked: true }
      });
      return NextResponse.json({ success: true, message: "用户已封锁" });
    }

    if (action === "unblock") {
      await prisma.user.update({
        where: { id },
        data: { isBlocked: false }
      });
      return NextResponse.json({ success: true, message: "用户已解除封锁" });
    }

    // 赠送 VIP
    if (action === "gift") {
      const userSub = await prisma.subscription.findUnique({ where: { userId: id } });
      const baseDate = userSub?.currentPeriodEnd ? new Date(userSub.currentPeriodEnd) : new Date();
      const newEndDate = new Date(baseDate.setDate(baseDate.getDate() + Number(days)));

      await prisma.subscription.upsert({
        where: { userId: id },
        update: { 
          status: "active", 
          currentPeriodEnd: newEndDate 
        },
        create: {
          userId: id,
          status: "active",
          stripeCustomerId: "admin-gift",
          stripeSubscriptionId: "admin-gift",
          currentPeriodEnd: newEndDate
        }
      });

      return NextResponse.json({ success: true, message: "赠送成功" });
    }

    // 🌟 新增：设为副管理员
    if (action === "set-admin") {
      await prisma.user.update({
        where: { id },
        data: { isAdmin: true }
      });
      return NextResponse.json({ success: true, message: "已提升为副管理员" });
    }

    // 🌟 新增：撤销副管理员
    if (action === "remove-admin") {
      await prisma.user.update({
        where: { id },
        data: { isAdmin: false }
      });
      return NextResponse.json({ success: true, message: "已撤销副管理员权限" });
    }

    return NextResponse.json({ error: "未知操作" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: "操作失败" }, { status: 500 });
  }
}

// 🌟 处理“彻底删除”
export async function DELETE(req: Request) {
  try {
    const session = await auth();
    if (session?.user?.email !== "test@test.com") {
      return NextResponse.json({ error: "没有权限" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "缺少用户 ID" }, { status: 400 });
    }

    // 核心安全检查：先查出目标用户，如果是超级管理员，拒绝删除
    const targetUser = await prisma.user.findUnique({ where: { id } });
    if (targetUser?.email === "test@test.com") {
      return NextResponse.json({ error: "不能删除超级管理员账号！" }, { status: 400 });
    }

    await prisma.user.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: "用户已彻底删除" });
  } catch (error) {
    return NextResponse.json({ error: "删除失败" }, { status: 500 });
  }
}