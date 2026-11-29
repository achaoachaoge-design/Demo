import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { sessionId } = await req.json();

    if (!sessionId) {
      return NextResponse.json({ error: "缺少 sessionId" }, { status: 400 });
    }

    // 去 Stripe 验证这个 session 到底有没有付钱
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === "paid") {
      const userId = session.client_reference_id;
      
      if (userId) {
        // 1. 先查一下这个用户当前的订阅状态
        const userSub = await prisma.subscription.findUnique({ 
          where: { userId } 
        });
        
        // 2. 计算新的到期时间
        // 如果用户之前已经是会员，就在原到期时间上叠加；否则从当前时间开始算
        const baseDate = userSub?.currentPeriodEnd 
          ? new Date(userSub.currentPeriodEnd) 
          : new Date();
          
        const newEndDate = new Date(baseDate.setMonth(baseDate.getMonth() + 1));

        // 3. 更新或创建订阅记录
        await prisma.subscription.upsert({
          where: { userId },
          update: { 
            status: "active",
            stripeCustomerId: session.customer as string,
            stripeSubscriptionId: session.subscription as string,
            currentPeriodEnd: newEndDate // 🌟 叠加一个月
          },
          create: {
            userId,
            status: "active",
            stripeCustomerId: session.customer as string,
            stripeSubscriptionId: session.subscription as string,
            currentPeriodEnd: newEndDate
          }
        });

        return NextResponse.json({ success: true });
      }
    }

    return NextResponse.json({ error: "支付未完成" }, { status: 400 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "验证失败" }, { status: 500 });
  }
}