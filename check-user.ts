import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter })

async function main() {
  const users = await prisma.user.findMany()
  console.log("数据库里的用户列表：")
  users.forEach(user => {
    console.log(`- ${user.email} (ID: ${user.id})`)
  })
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect())