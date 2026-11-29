import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter })

async function main() {
  // 先清空以前的测试数据（防止重复添加）
  await prisma.video.deleteMany()

  // 插入真实的测试视频数据（用的是公开的测试 mp4 链接）
  await prisma.video.createMany({
    data: [
      {
        title: "Next.js 全栈开发实战",
        description: "从零开始，搭建你的第一个视频会员网站。",
        thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=600&auto=format&fit=crop",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", // 真实测试视频
      },
      {
        title: "React 进阶秘籍",
        description: "深入理解 Hooks、性能优化与状态管理。",
        thumbnail: "https://images.unsplash.com/photo-1555099962-4199c345e5dd?q=80&w=600&auto=format&fit=crop",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
      },
      {
        title: "Tailwind CSS 快速布局",
        description: "掌握原子化 CSS，飞速画出漂亮界面。",
        thumbnail: "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?q=80&w=600&auto=format&fit=crop",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      },
    ]
  })
  
  console.log("✅ 视频数据注入成功！")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })