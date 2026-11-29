import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({});

  const sub = await prisma.subscription.findUnique({ where: { userId: session.user.id } });
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });

  return NextResponse.json({
    isVip: sub?.status === "active",
    trialStartedAt: user?.trialStartedAt?.toISOString() || null
  });
}