"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"

// 1. 把原来的内容提取成一个内部组件
function SuccessContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")
  const [status, setStatus] = useState("正在验证支付状态...")

  useEffect(() => {
    if (!sessionId) return

    const verifyPayment = async () => {
      try {
        const res = await fetch("/api/verify-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        })

        if (res.ok) {
          setStatus("支付验证成功！")
        } else {
          setStatus("支付验证失败，请联系客服。")
        }
      } catch (error) {
        setStatus("网络错误。")
      }
    }

    verifyPayment()
  }, [sessionId])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-8">
      <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-lg">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <span className="text-3xl">🎉</span>
        </div>
        <h1 className="mb-2 text-2xl font-bold text-gray-900">支付成功！</h1>
        <p className="mb-4 text-sm text-green-600 font-medium">{status}</p>
        <p className="mb-8 text-gray-600">
          感谢你的订阅，你现在已经是我们的 VIP 会员了。所有专属视频已为你解锁！
        </p>
        <Link
          href="/"
          className="inline-block w-full rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition"
        >
          返回首页观看视频
        </Link>
      </div>
    </div>
  )
}

// 2. 导出时用 Suspense 包住它
export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-gray-500">正在加载支付结果...</div>}>
      <SuccessContent />
    </Suspense>
  )
}