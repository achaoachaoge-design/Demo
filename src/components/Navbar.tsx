import Link from "next/link"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import UserDropdown from "@/components/UserDropdown"
import TrialCountdown from "@/components/TrialCountdown"

export default async function Navbar() {
  const session = await auth()
  
  let vipTimeString = ""
  let isAdmin = false
  let trialStartTime = null
  
  if (session?.user) {
    // 从数据库里查当前用户的 isAdmin 字段
    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    })
    
    // 只要数据库里是管理员，或者邮箱是超级管理员，就显示管理入口
    isAdmin = user?.isAdmin === true || session.user.email === "test@test.com"
    
    const subscription = await prisma.subscription.findUnique({
      where: { userId: session.user.id }
    })
    
    // 🌟 核心修复：超级管理员和副管理员直接显示“永久”
    if (session.user.email === "test@test.com" || user?.isAdmin) {
      vipTimeString = "永久"
    } else if (subscription?.status === "active" && subscription.currentPeriodEnd) {
      const startTime = new Date(subscription.createdAt).toLocaleString("zh-CN", {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit'
      })
      const endTime = new Date(subscription.currentPeriodEnd).toLocaleString("zh-CN", {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit'
      })
      vipTimeString = `${startTime} 至 ${endTime}`
    } else {
      if (user?.trialStartedAt) {
        trialStartTime = user.trialStartedAt.toISOString()
      }
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm px-4 py-3">
      <div className="mx-auto max-w-7xl flex items-center justify-between gap-2 sm:gap-4">
        
        <div className="flex items-center gap-2 shrink-0">
          <Link href="/" className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-1">
            <span className="text-blue-600 text-2xl sm:text-3xl">▶</span> 世外桃源
          </Link>
        </div>

        <form action="/search" method="GET" className="hidden sm:flex flex-1 max-w-2xl mx-auto">
          <div className="flex w-full items-center rounded-full border border-gray-300 bg-white overflow-hidden shadow-sm hover:shadow-md transition">
            <input
              type="text"
              name="q"
              placeholder="搜索"
              className="w-full px-4 py-2 text-gray-900 focus:outline-none"
            />
            <button type="submit" className="bg-gray-50 px-5 py-2 border-l border-gray-300 hover:bg-gray-100">
              <svg className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </div>
        </form>

        <Link href="/search" className="sm:hidden p-2 text-gray-600 hover:text-blue-600">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {session && session.user ? (
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-1 sm:gap-2">
                <div className="hidden md:block">
                  {!vipTimeString && trialStartTime && (
                    <TrialCountdown trialStartedAt={trialStartTime} />
                  )}
                </div>
                <UserDropdown
                  email={session.user.email || ""}
                  name={session.user.name} // 🌟 把昵称传过去
                  image={session.user.image}
                  isAdmin={isAdmin}
                />
              </div>

              {vipTimeString && (
                <div className="hidden sm:flex mt-1 items-center gap-1 bg-gradient-to-r from-amber-100 to-orange-100 border border-orange-200 px-3 py-1 rounded-full shadow-sm">
                  <span className="text-xs">👑</span>
                  <span className="text-xs font-semibold text-orange-600">
                    VIP 会员：{vipTimeString}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full border border-blue-600 px-3 sm:px-4 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50 transition"
            >
              登录
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}