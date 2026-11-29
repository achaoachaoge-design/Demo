"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [step, setStep] = useState(1) // 1: 输入账号, 2: 回答密保, 3: 设置新密码
  
  const [contact, setContact] = useState("")
  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState("")
  const [newPassword, setNewPassword] = useState("")
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // 第一步：查找账号，获取密保问题
  const handleFindAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/forgot-password/question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact }),
      })
      const data = await res.json()

      if (res.ok) {
        setQuestion(data.question)
        setStep(2)
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError("网络错误")
    } finally {
      setLoading(false)
    }
  }

  // 第二步：校验密保答案
  const handleVerifyAnswer = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    
    if (!answer.trim()) {
      setError("请输入密保答案")
      return
    }

    // 这里我们先在本地验证一下答案格式，然后进入第三步。
    // 真正的校验会放在第三步提交时，由后端统一处理。
    setStep(3)
  }

  // 第三步：设置新密码并提交
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/forgot-password/reset-by-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact, answer, newPassword }),
      })
      const data = await res.json()

      if (res.ok) {
        alert("🎉 密码重置成功！即将跳转到登录页")
        router.push("/login")
      } else {
        setError(data.error)
        // 如果答案错了，退回第二步
        if (data.error.includes("答案错误")) {
          setStep(2)
        }
      }
    } catch (err) {
      setError("网络错误")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">找回密码</h2>
          <div className="flex justify-center items-center gap-2 mt-4">
            <div className={`h-2 w-8 rounded-full ${step >= 1 ? "bg-blue-600" : "bg-gray-200"}`} />
            <div className={`h-2 w-8 rounded-full ${step >= 2 ? "bg-blue-600" : "bg-gray-200"}`} />
            <div className={`h-2 w-8 rounded-full ${step >= 3 ? "bg-blue-600" : "bg-gray-200"}`} />
          </div>
        </div>

        {error && <div className="mb-4 text-sm text-red-500 text-center bg-red-50 p-2 rounded">{error}</div>}

        {/* 🌟 步骤 1：输入账号 */}
        {step === 1 && (
          <form onSubmit={handleFindAccount} className="space-y-4">
            <p className="text-sm text-gray-600 text-center mb-4">
              请输入您注册时填写的联系邮箱或手机号
            </p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">注册邮箱 / 手机号</label>
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                placeholder="请输入注册信息"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? "查询中..." : "下一步"}
            </button>
          </form>
        )}

        {/* 🌟 步骤 2：回答密保问题 */}
        {step === 2 && (
          <form onSubmit={handleVerifyAnswer} className="space-y-4">
            <p className="text-sm text-gray-600 text-center mb-2">
              为了您的账号安全，请回答下方的问题
            </p>
            
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-4">
              <p className="text-blue-900 font-medium text-center">{question}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">您的答案</label>
              <input
                type="text"
                required
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                placeholder="请输入密保答案"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 rounded-md bg-gray-100 px-4 py-2 text-gray-700 hover:bg-gray-200 transition"
              >
                上一步
              </button>
              <button
                type="submit"
                className="flex-1 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition"
              >
                下一步
              </button>
            </div>
          </form>
        )}

        {/* 🌟 步骤 3：设置新密码 */}
        {step === 3 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <p className="text-sm text-gray-600 text-center mb-4">
              验证通过，请设置您的新密码
            </p>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">新密码</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                placeholder="至少 6 位新密码"
                minLength={6}
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex-1 rounded-md bg-gray-100 px-4 py-2 text-gray-700 hover:bg-gray-200 transition"
              >
                上一步
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-md bg-green-600 px-4 py-2 text-white hover:bg-green-700 transition disabled:opacity-50"
              >
                {loading ? "重置中..." : "确认重置"}
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 text-center text-sm">
          <Link href="/login" className="text-blue-600 hover:underline">
            ← 返回登录
          </Link>
        </div>
      </div>
    </div>
  )
}