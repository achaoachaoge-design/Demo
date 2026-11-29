"use client"

import { useState, useEffect, useRef } from "react" // 🌟 引入 useRef
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function ProfilePage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()

  const [name, setName] = useState("")
  const [image, setImage] = useState("")
  const [contact, setContact] = useState("")
  const [securityQuestion, setSecurityQuestion] = useState("")
  const [securityAnswer, setSecurityAnswer] = useState("")
  
  const [oldPassword, setOldPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [showNewPassword, setShowNewPassword] = useState(false)
  
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  
  // 🌟 专门用来强制清空密保答案输入框
  const securityAnswerRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (session?.user) {
      setName(session.user.name || "")
      setImage((session.user as any).image || "")

      fetch("/api/user/me")
        .then(res => res.json())
        .then(data => {
          if (data.contact) setContact(data.contact)
          if (data.securityQuestion) setSecurityQuestion(data.securityQuestion)
          
          // 🌟 核心：数据加载完后，强制把输入框里的内容清空
          if (securityAnswerRef.current) {
            securityAnswerRef.current.value = ""
          }
        })
    }
  }, [session])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      alert("图片太大了，请选择小于 2MB 的图片")
      return
    }
    const reader = new FileReader()
    reader.onloadend = () => {
      setImage(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage("")

    try {
      const res = await fetch("/api/user/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          name, image, contact, securityAnswer, 
          oldPassword: oldPassword || undefined, 
          newPassword: newPassword || undefined 
        }),
      })

      const data = await res.json()

      if (res.ok) {
        setMessage("✅ 资料更新成功！")
        await update({ name, image })
        setOldPassword("")
        setNewPassword("")
        window.location.reload()
      } else {
        setMessage(`❌ ${data.error}`)
      }
    } catch (err) {
      setMessage("❌ 网络错误")
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading") return <div className="min-h-screen flex items-center justify-center">加载中...</div>
  if (!session) {
    router.push("/login")
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8 flex justify-center">
      <div className="w-full max-w-2xl bg-white p-8 rounded-xl shadow-lg">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">👤 个人资料修改</h1>
          <Link href="/" className="text-sm text-blue-600 hover:underline">← 返回首页</Link>
        </div>

        {message && (
          <div className={`mb-4 p-2 text-center rounded ${message.includes("成功") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6" autoComplete="off"> {/* 🌟 加上关闭自动填充 */}
          <div className="flex items-center gap-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
            <div className="relative w-20 h-20 shrink-0">
              {image ? (
                <img src={image} alt="头像" className="w-20 h-20 rounded-full object-cover border-2 border-white shadow-sm" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center text-2xl font-bold text-blue-600 border-2 border-white shadow-sm">
                  {session?.user?.name?.charAt(0).toUpperCase() || session?.user?.email?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">更换头像</label>
              <div className="flex items-center gap-3">
                <label className="cursor-pointer rounded-md bg-white border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
                  选择本地图片
                  <input type="file" accept="image/png, image/jpeg, image/jpg" onChange={handleImageUpload} className="hidden" />
                </label>
                <span className="text-xs text-gray-500">支持 JPG/PNG，小于 2MB</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">昵称</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" placeholder="例如：张三" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">联系邮箱 / 手机号</label>
              <input type="text" value={contact} onChange={(e) => setContact(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" placeholder="用于找回密码" />
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 space-y-3">
            <div>
              <span className="block text-sm font-medium text-gray-700">当前密保问题：</span>
              <span className="text-blue-600 font-bold text-base">{securityQuestion || "未设置"}</span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">设置新答案（留空则不修改）</label>
              <input 
                ref={securityAnswerRef} // 🌟 绑定 ref
                type="text" 
                name="securityAnswer" // 🌟 加上 name，方便浏览器辨识
                autoComplete="new-password" // 🌟 欺骗浏览器，不让它自动填旧答案
                value={securityAnswer} 
                onChange={(e) => setSecurityAnswer(e.target.value)} 
                className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" 
                placeholder="请输入新的密保答案" 
              />
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">修改密码（不改请留空）</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">旧密码 <span className="text-xs text-gray-400 font-normal">(验证身份)</span></label>
                <input type="password" autoComplete="new-password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" placeholder="请输入当前的旧密码" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">新密码 <span className="text-xs text-gray-400 font-normal">(至少 6 位)</span></label>
                <div className="relative">
                  <input type={showNewPassword ? "text" : "password"} autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 pr-10 focus:border-blue-500 focus:outline-none" placeholder="请输入想要设置的新密码" />
                  <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} title={showNewPassword ? "隐藏密码" : "点击查看密码"} className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600">
                    {showNewPassword ? (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    )}
                  </button>
                </div>
                <p className="mt-1 text-xs text-gray-500 flex items-center gap-1"><span>👁️</span> 点击右侧眼睛图标可查看您输入的密码</p>
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition disabled:opacity-50">
            {loading ? "保存中..." : "保存修改"}
          </button>
        </form>
      </div>
    </div>
  )
}