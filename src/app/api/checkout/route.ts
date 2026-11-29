import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    // 创建一个 Stripe 结账会话
    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "subscription", // 订阅模式
      customer_email: session.user.email,
      client_reference_id: session.user.id, // 🌟 加上这一行！把用户ID传给 Stripe
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "视频网站 VIP 会员",
              description: "解锁所有专属视频内容",
            },
            unit_amount: 999, // 9.99 美元（单位是美分）
            recurring: { interval: "month" }, // 每个月扣费
          },
          quantity: 1,
        },
      ],
      // 支付成功后跳转回你的网站
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/watch/1`, // 取消后回到视频页
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    console.error("Stripe 错误:", error);
    return NextResponse.json({ error: "创建支付失败" }, { status: 500 });
  }
}