"use client"

import { useState, useEffect } from "react"

export default function TrialCountdown({ trialStartedAt }: { trialStartedAt: string }) {
  // 计算精确的到期时间点
  const startDate = new Date(trialStartedAt)
  const expireDate = new Date(startDate.getTime() + 24 * 60 * 60 * 1000)

  // 格式化到期时间（例如：2023年10月25日 14:30:00）
  const expireString = expireDate.toLocaleString("zh-CN", {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  })

  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0, isExpired: false })

  useEffect(() => {
    const calculateTime = () => {
      const now = new Date().getTime()
      const expireTime = expireDate.getTime()
      const remaining = expireTime - now

      if (remaining <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0, isExpired: true })
      } else {
        const hours = Math.floor(remaining / (1000 * 60 * 60))
        const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((remaining % (1000 * 60)) / 1000)
        setTimeLeft({ hours, minutes, seconds, isExpired: false })
      }
    }

    calculateTime()
    const timer = setInterval(calculateTime, 1000)
    return () => clearInterval(timer)
  }, [trialStartedAt])

  if (timeLeft.isExpired) {
    return (
      <div className="flex flex-col items-end gap-1">
        <span className="text-xs font-bold px-2 py-1 rounded-full border bg-red-50 text-red-600 border-red-200">
          ⏳ 免费体验已到期
        </span>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-end gap-1">
      {/* 实时倒计时 */}
      <span className="text-xs font-bold px-2 py-1 rounded-full border bg-blue-50 text-blue-600 border-blue-200 tabular-nums">
        ⏳ 剩余 {timeLeft.hours} 时 {timeLeft.minutes} 分 {timeLeft.seconds} 秒
      </span>
      {/* 具体的到期时间点 */}
      <span className="text-[10px] text-gray-400">
        将于 {expireString} 到期
      </span>
    </div>
  )
}