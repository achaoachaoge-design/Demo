import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter })

async function main() {
  const myEmail = "test@test.com" // ⚠️ 这里一定要改成你自己的注册邮箱！

  const user = await prisma.user.findUnique({
    where: { email: myEmail }
  })

  if (!user) {
    console.log("❌ 没找到这个用户，请确认邮箱是否输入正确。");
    return;
  }

  // 给他发一张永久有效的订阅卡
  await prisma.subscription.upsert({
    where: { userId: user.id },
    update: { status: "active" },
    create: {
      userId: user.id,
      status: "active",
      stripeCustomerId: "fake_customer_id",
      stripeSubscriptionId: "fake_sub_id",
      currentPeriodEnd: new Date(new Date().setFullYear(new Date().getFullYear() + 1)) // 一年后过期
    }
  })

  console.log(`✅ 已经给 ${myEmail} 开通了 VIP 会员！`);
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })