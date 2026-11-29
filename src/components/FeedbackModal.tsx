"use client"

import { useState } from "react"

export default function FeedbackModal({ onClose }: { onClose: () => void }) {
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch("/api/feedback/append", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      })

      if (res.ok) {
        setSuccess(true)
        setTimeout(() => {
          onClose()
          // 🌟 核心修改：发送成功后，直接刷新一次页面，让全局状态（红点、信箱列表）立刻更新
          window.location.reload() 
        }, 2000)
      } else {
        alert("提交失败，请重试")
      }
    } catch (err) {
      alert("网络错误")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        {success ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-4">🎉</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">消息已发送！</h3>
            <p className="text-gray-600">我们已经收到您的留言，会尽快处理。</p>
          </div>
        ) : (
          <>
            <h3 className="text-xl font-bold text-gray-900 mb-4">💬 联系网站管理员</h3>
            <p className="text-sm text-gray-500 mb-4">有任何问题、建议或者举报，都可以在这里告诉我们。</p>
            
            <form onSubmit={handleSubmit}>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-500 focus:outline-none"
                rows={4}
                placeholder="请输入你的留言..."
                required
              />
              <div className="mt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 transition"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {loading ? "发送中..." : "提交反馈"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}