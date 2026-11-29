"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"

export default function GlobalTrialBanner() {
  const { data: session } = useSession()
  const [trialStart, setTrialStart] = useState<string | null>(null)
  const [isVip, setIsVip] = useState(false)
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0, expired: false })

  // 只在登录状态变化时去请求一次状态
  useEffect(() => {
    if (!session?.user) {
      setIsVip(false)
      setTrialStart(null)
      return
    }

    const checkStatus = async () => {
      try {
        const res = await fetch("/api/user/status")
        const data = await res.json()
        
        setIsVip(data.isVip)
        setTrialStart(data.trialStartedAt)
      } catch (err) {}
    }
    checkStatus()
  }, [session])

  // 倒计时跳动逻辑
  useEffect(() => {
    if (!trialStart || isVip) return

    const calculate = () => {
      const expire = new Date(trialStart).getTime() + 24 * 60 * 60 * 1000
      const now = new Date().getTime()
      const diff = expire - now

      if (diff <= 0) {
        setTimeLeft({ h: 0, m: 0, s: 0, expired: true })
      } else {
        const h = Math.floor(diff / (1000 * 60 * 60))
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
        const s = Math.floor((diff % (1000 * 60)) / 1000)
        setTimeLeft({ h, m, s, expired: false })
      }
    }

    calculate()
    const timer = setInterval(calculate, 1000)
    return () => clearInterval(timer)
  }, [trialStart, isVip])

  if (!session?.user || isVip || !trialStart) return null

  return (
    <div className={`w-full text-center py-1.5 text-xs font-bold shadow-sm ${
      timeLeft.expired ? "bg-red-500 text-white" : "bg-blue-600 text-white"
    }`}>
      {timeLeft.expired ? (
        "⏳ 免费体验已到期，充值会员即可解锁全网视频"
      ) : (
        `⏳ 免费体验倒计时：${timeLeft.h} 时 ${timeLeft.m} 分 ${timeLeft.s} 秒，到期后需充值观看`
      )}
    </div>
  )
}