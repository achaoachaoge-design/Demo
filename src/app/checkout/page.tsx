"use client"
import { useEffect } from "react"

export default function CheckoutPage() {
  useEffect(() => {
    const goToStripe = async () => {
      try {
        const res = await fetch("/api/checkout", { method: "POST" })
        const data = await res.json()
        if (data.url) {
          window.location.href = data.url
        } else {
          alert(data.error || "请先登录")
          window.location.href = "/login"
        }
      } catch (err) {
        alert("网络错误")
      }
    }
    goToStripe()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="text-xl font-bold text-gray-700 mb-2">正在跳转到支付页面...</div>
        <div className="text-sm text-gray-500">请稍候，不要关闭页面</div>
      </div>
    </div>
  )
}