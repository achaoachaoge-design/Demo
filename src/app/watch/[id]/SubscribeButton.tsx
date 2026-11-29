"use client"

import { useState } from "react"

export default function SubscribeButton() {
  const [loading, setLoading] = useState(false)

  const handleSubscribe = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/checkout", { method: "POST" })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url // 跳转到 Stripe 支付页
      } else {
        alert(data.error || "出了点问题")
      }
    } catch (err) {
      alert("网络错误")
    } finally {
      setLoading(false)
    }
  }

  return (
    <button 
      onClick={handleSubscribe}
      disabled={loading}
      className="rounded-lg bg-blue-600 px-8 py-3 font-semibold text-white hover:bg-blue-700 transition disabled:opacity-50"
    >
      {loading ? "正在跳转..." : "立即订阅 (解锁视频)"}
    </button>
  )
}