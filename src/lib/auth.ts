import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "./prisma"
import bcrypt from "bcryptjs"

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("请输入用户名和密码")
        }
        
        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string }
        })

        // 🌟 核心 1：检查用户是否存在
        if (!user) {
          throw new Error("USER_NOT_FOUND")
        }

        if (!user.password) {
          throw new Error("该账号无法密码登录")
        }

        // 校验密码
        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        )

        // 🌟 核心 2：检查密码是否正确
        if (!isValid) {
          throw new Error("WRONG_PASSWORD")
        }

        // 🌟 核心 3：检查是否被封禁
        if (user.isBlocked) {
          throw new Error("USER_BLOCKED")
        }

        return user
      }
    })
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    // 🌟 核心修复：每次刷新令牌时，重新从数据库查最新的昵称和头像
    async jwt({ token, user, trigger, session }) {
      // 如果是刚登录，直接带上用户信息
      if (user) {
        token.sub = user.id
        token.name = user.name
        token.picture = user.image
      }

      // 如果触发了更新（也就是在个人资料页保存了修改），强制刷新 token
      if (trigger === "update" && session) {
        token.name = session.name
        token.picture = session.image
      }

      // 🌟 每次刷新页面，都去数据库查一次最新的用户信息，保证右上角立刻更新
      if (token.sub) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.sub }
        })
        if (dbUser) {
          token.name = dbUser.name
          token.picture = dbUser.image
        }
      }

      return token
    },
    async session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub
      }
      if (session.user) {
        session.user.name = token.name
        session.user.image = token.picture as string | null
      }
      return session
    }
  }
})