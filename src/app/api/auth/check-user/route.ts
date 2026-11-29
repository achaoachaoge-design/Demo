import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return NextResponse.json({ status: "not_found" });
    }

    if (user.isBlocked) {
      return NextResponse.json({ status: "blocked" });
    }

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    return NextResponse.json({ error: "查询失败" }, { status: 500 });
  }
}