"use client"

import { useEffect } from "react"
import { useSession } from "next-auth/react"

export default function UnreadWatcher() {
  const { data: session } = useSession()

  useEffect(() => {
    if (!session?.user) return

    const checkUnread = async () => {
      try {
        const res = await fetch("/api/feedback/my-messages")
        const data = await res.json()
        
        if (res.ok) {
          const unreadCount = data.filter((msg: any) => !msg.userRead).length
          if (unreadCount > 0) {
            alert(`📩 你有 ${unreadCount} 条新的管理员回复，请前往“我的信箱”查看！`)
          }
        }
      } catch (err) {}
    }

    // 登录后延迟 2 秒弹窗，以免影响首屏体验
    const timer = setTimeout(checkUnread, 2000)
    return () => clearTimeout(timer)
  }, [session])

  return null
}