import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./dev.db" });
const prisma = new PrismaClient({ adapter })

async function main() {
  await prisma.user.update({
    where: { email: "test@test.com" },
    data: { isBlocked: false }
  })
  console.log("✅ 管理员账号已成功解封！")
}

main().finally(() => prisma.$disconnect())