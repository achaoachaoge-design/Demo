import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter })

async function main() {
  // 将所有人的试用期改成昨天（这样 24 小时就肯定过了）
  await prisma.user.updateMany({
    data: { trialStartedAt: new Date(new Date().setDate(new Date().getDate() - 1)) }
  })
  
  console.log("✅ 已将所有人的试用期改为昨天，现在去点开视频，绝对会看到上锁！")
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect())