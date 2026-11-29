import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter })

async function main() {
  // 这是一个 W3C 提供的经典测试视频，国内一般能顺畅加载
  const newUrl = "https://www.w3schools.com/html/mov_bbb.mp4"

  await prisma.video.updateMany({
    data: { videoUrl: newUrl }
  })

  console.log("✅ 视频链接已全部替换为国内可访问的测试链接！")
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect())