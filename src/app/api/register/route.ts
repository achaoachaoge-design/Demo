import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    // 🌟 接收前端传来的密保字段
    const { email, password, contact, securityQuestion, securityAnswer } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ message: "用户名和密码不能为空" }, { status: 400 })
    }

    if (!contact) {
      return NextResponse.json({ message: "请填写邮箱或手机号，方便日后找回密码" }, { status: 400 })
    }

    // 🌟 强制校验密保问题
    if (!securityQuestion || !securityAnswer) {
      return NextResponse.json({ message: "请务必选择密保问题并填写答案" }, { status: 400 })
    }

    // 检查用户名（存在 email 字段里）是否重复
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json({ message: "该用户名已被注册" }, { status: 400 })
    }

    // 检查这个邮箱或手机号是不是已经被别人用过了
    const existingContact = await prisma.user.findFirst({
      where: { contact }
    })

    if (existingContact) {
      return NextResponse.json({ message: "该邮箱或手机号已被其他账号绑定" }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    
    // 🌟 把密保答案统一转成小写并去掉空格，方便以后校验时忽略大小写
    const normalizedAnswer = securityAnswer.trim().toLowerCase()

    const user = await prisma.user.create({
      data: {
        email,      
        contact,    
        password: hashedPassword,
        securityQuestion: securityQuestion,     // 🌟 存入密保问题
        securityAnswer: normalizedAnswer,       // 🌟 存入密保答案
        trialStartedAt: new Date(), 
      }
    })

    return NextResponse.json({ message: "注册成功", userId: user.id }, { status: 201 })
  } catch (error) {
    console.error("注册错误:", error)
    return NextResponse.json({ message: "服务器内部错误" }, { status: 500 })
  }
}