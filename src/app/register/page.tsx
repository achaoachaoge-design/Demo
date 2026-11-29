"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

// 🌟 预设的密保问题列表
const SECURITY_QUESTIONS = [
  "请选择密保问题",
  "您母亲的姓名是什么？",
  "您父亲的名字是什么？",
  "您第一只宠物的名字是什么？",
  "您最喜欢的一本书是什么？",
  "您的出生地是哪里？"
]

export default function RegisterPage() {
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [contact, setContact] = useState("")
  const [securityQuestion, setSecurityQuestion] = useState("") // 🌟 密保问题状态
  const [securityAnswer, setSecurityAnswer] = useState("")     // 🌟 密保答案状态
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!contact.trim()) {
      setError("请填写邮箱或手机号，以确保账号能找回")
      return
    }

    // 🌟 前端强制校验密保
    if (!securityQuestion || securityQuestion === "请选择密保问题") {
      setError("请选择您的密保问题")
      return
    }
    if (!securityAnswer.trim()) {
      setError("请填写密保答案")
      return
    }

    if (password !== confirmPassword) {
      setError("两次输入的密码不一致，请重新输入")
      return
    }

    setLoading(true)

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: username, 
          password, 
          contact,
          securityQuestion, // 🌟 传给后端
          securityAnswer    // 🌟 传给后端
        }),
      })

      if (res.ok) {
        router.push("/login")
      } else {
        const data = await res.json()
        setError(data.message || "注册失败，请重试")
      }
    } catch (err) {
      setError("网络错误，请稍后再试")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 py-10 px-4">
      <div className="flex w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl flex-col lg:flex-row">
        
        {/* ================= 左侧：真实的注册表单 ================= */}
        <div className="w-full p-8 lg:w-3/5 lg:p-10">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold text-gray-900">创建新账号</h2>
            <p className="mt-2 text-sm text-gray-600">注册即享 24 小时全站免费观看体验</p>
          </div>
          
          <form className="space-y-4" onSubmit={handleSubmit}>
            {error && <div className="text-sm text-red-500 text-center bg-red-50 p-2 rounded">{error}</div>}
            
            <div className="space-y-4">
              {/* 1. 用户名 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">用户名</label>
                <input
                  type="text"
                  required
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入字母与数字组合"
                />
                <div className="mt-2 text-xs font-medium text-red-500 bg-red-50 p-2 rounded-md border border-red-100">
                  ⚠️ 请务必牢记您的用户名！它是您唯一的登录凭证。
                </div>
              </div>

              {/* 2. 联系邮箱或手机号 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">联系邮箱 或 手机号</label>
                <input
                  type="text"
                  required
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="输入一个常用的邮箱或手机号"
                />
                <p className="mt-1 text-xs text-gray-500">用于核实身份和日后找回密码，绝不会公开。</p>
              </div>

              {/* 🌟 3. 密保问题与答案（新增） */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">密保问题 (必选)</label>
                  <select
                    required
                    value={securityQuestion}
                    onChange={(e) => setSecurityQuestion(e.target.value)}
                    className="block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none"
                  >
                    {SECURITY_QUESTIONS.map((q, index) => (
                      <option key={index} value={index === 0 ? "" : q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">密保答案 (必填)</label>
                  <input
                    type="text"
                    required
                    className="block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none"
                    value={securityAnswer}
                    onChange={(e) => setSecurityAnswer(e.target.value)}
                    placeholder="填写您的答案"
                  />
                </div>
              </div>

              {/* 4. 密码 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    className="block w-full rounded-md border border-gray-300 px-3 py-2 pr-10 text-gray-900 focus:border-blue-500 focus:outline-none"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="至少 6 位密码"
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* 5. 确认密码 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">确认密码</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    className={`block w-full rounded-md border px-3 py-2 pr-10 text-gray-900 focus:outline-none ${
                      confirmPassword && password !== confirmPassword 
                        ? "border-red-500 focus:border-red-500" 
                        : "border-gray-300 focus:border-blue-500"
                    }`}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="请再次输入密码"
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    )}
                  </button>
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <p className="mt-1 text-xs text-red-500">两次输入的密码不一致</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus:outline-none disabled:opacity-50 mt-4"
            >
              {loading ? "注册中..." : "立即注册"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            已经有账号了？{" "}
            <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500">
              去登录
            </Link>
          </p>
        </div>

        {/* ================= 右侧：系统示范案例（一比一还原） ================= */}
        <div className="w-full bg-blue-50 p-8 lg:w-2/5 lg:p-10 flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-blue-100">
          
          <div className="flex items-center gap-2 mb-6">
            <span className="text-2xl">📝</span>
            <h3 className="text-xl font-bold text-blue-900">系统示范案例</h3>
          </div>

          <div className="rounded-xl border border-blue-200 bg-white p-5 shadow-sm relative overflow-hidden">
            
            <div className="absolute top-2 right-[-35px] rotate-45 bg-red-500 text-white text-[10px] font-bold py-1 px-10 shadow-sm z-10">
              仅供演示 请勿模仿
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">用户名 (示例)</label>
                <div className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600">
                  zhangsan_2024
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">联系邮箱/手机号 (示例)</label>
                <div className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600">
                  13800138000
                </div>
              </div>

              {/* 🌟 新增密保示例 */}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">密保问题 (示例)</label>
                <div className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600">
                  您母亲的姓名是什么？
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">密保答案 (示例)</label>
                <div className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600">
                  李华
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">密码 (示例)</label>
                <div className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600 flex justify-between items-center">
                  <span>••••••••</span>
                  <span className="text-gray-400">👁️</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">确认密码 (示例)</label>
                <div className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600 flex justify-between items-center">
                  <span>••••••••</span>
                  <span className="text-gray-400">👁️</span>
                </div>
              </div>
            </div>
            
            <div className="mt-4 rounded-md bg-blue-50 p-3 text-xs text-blue-800 leading-relaxed">
              💡 <strong>对照提示：</strong>
              <ul className="list-disc pl-4 mt-1 space-y-1">
                <li>用户名建议用：<strong>字母+数字</strong>组合。</li>
                <li>联系方式必填，用于日后找回密码。</li>
                <li>密保答案建议填写容易记住的词语。</li>
                <li>密码至少 6 位，两次输入必须一致。</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 rounded-lg bg-blue-100 p-4 border border-blue-200">
            <p className="text-xs text-blue-800 leading-relaxed">
              <strong>隐私承诺：</strong>您填写的联系方式仅用于账号安全验证，我们绝不会将您的信息泄露给任何第三方。
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}