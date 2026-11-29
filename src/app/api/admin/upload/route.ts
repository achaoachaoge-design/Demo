import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    // 1. 安全检查（防止路人甲乱传视频）
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    // 只有 test@test.com 能上传
    if (session.user.email !== "test@test.com") {
      return NextResponse.json({ error: "你没有管理员权限" }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get("video") as File;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const thumbnail = formData.get("thumbnail") as string;
    const country = formData.get("country") as string;       
    const category = formData.get("category") as string;     // 🌟 接收视频分类
    const durationStr = formData.get("duration") as string;  

    if (!file || !title) {
      return NextResponse.json({ error: "缺少视频文件或标题" }, { status: 400 });
    }

    // 2. 把视频保存到 public/uploads 文件夹
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    const uploadDir = path.join(process.cwd(), "public/uploads");
    // 确保目录存在
    await mkdir(uploadDir, { recursive: true });
    
    // 生成一个不会重名的文件名（用时间戳）
    const fileName = `${Date.now()}-${file.name.replace(/\s/g, "_")}`;
    const filePath = path.join(uploadDir, fileName);
    
    await writeFile(filePath, buffer);

    // 3. 把视频信息写入数据库
    const videoUrl = `/uploads/${fileName}`; 
    
    // 封面容错处理：如果前端传的是超长 base64 图片，或者干脆没传，给个默认图
    const finalThumbnail = thumbnail && thumbnail.length > 0 
      ? thumbnail 
      : "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=600&auto=format&fit=crop";

    const newVideo = await prisma.video.create({
      data: {
        title,
        description,
        videoUrl,
        thumbnail: finalThumbnail,
        isPublished: true,
        category: category || null, // 🌟 写入视频分类
        country: country || null, 
        duration: durationStr ? parseInt(durationStr, 10) : null 
      }
    });

    return NextResponse.json({ success: true, video: newVideo });
  } catch (error) {
    console.error("上传失败:", error);
    return NextResponse.json({ error: "上传失败，请稍后再试" }, { status: 500 });
  }
}