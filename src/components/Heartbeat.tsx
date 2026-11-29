"use client"

import { useEffect } from "react"
import { useSession } from "next-auth/react"

export default function Heartbeat() {
  const { data: session } = useSession()

  useEffect(() => {
    if (!session?.user) return

    // 页面加载时发一次
    const ping = async () => {
      try {
        await fetch("/api/user/heartbeat", { method: "POST" })
      } catch (err) {}
    }
    
    ping()

    // 每隔 5 分钟再发一次（保持活跃）
    const timer = setInterval(ping, 5 * 60 * 1000)
    return () => clearInterval(timer)
  }, [session])

  return null
}