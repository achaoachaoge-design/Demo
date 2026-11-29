import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter })

async function main() {
  const videos = await prisma.video.findMany()
  
  // 给前三个视频分配不同的时长（秒）
  const durations = [300, 60, 120] // 5分钟，1分钟，2分钟
  
  for (let i = 0; i < videos.length && i < 3; i++) {
    await prisma.video.update({
      where: { id: videos[i].id },
      data: { duration: durations[i] }
    })
    console.log(`✅ 已给 "${videos[i].title}" 加上时长 ${durations[i]} 秒`)
  }
  console.log("🎉 时长补充完毕！现在去刷新首页点“时长最长”试试！")
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect())