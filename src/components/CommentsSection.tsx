"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"

type Comment = {
  id: string
  content: string
  createdAt: string
  user: { email: string }
}

export default function CommentsSection({ videoId }: { videoId: string }) {
  const { data: session } = useSession()
  const [comments, setComments] = useState<Comment[]>([])
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  // 拉取评论
  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/comments?videoId=${videoId}`)
      const data = await res.json()
      if (res.ok) setComments(data)
    } catch (err) {} finally {
      setFetching(false)
    }
  }

  useEffect(() => {
    fetchComments()
  }, [videoId])

  // 提交评论
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    if (!session?.user) {
      alert("请先登录后再发表评论")
      return
    }

    setLoading(true)
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, videoId }),
      })

      if (res.ok) {
        setContent("") // 清空输入框
        fetchComments() // 重新拉取最新评论
      } else {
        alert("发送失败")
      }
    } catch (err) {
      alert("网络错误")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-8 border-t border-gray-800 pt-6">
      <h3 className="text-lg font-bold text-gray-200 mb-4">💬 评论 ({comments.length})</h3>

      {/* 发表评论区 */}
      {session?.user ? (
        <form onSubmit={handleSubmit} className="flex gap-3 mb-6">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
            {session.user.email?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-white focus:border-blue-500 focus:outline-none"
              rows={2}
              placeholder="发一条友善的评论..."
            />
            <div className="flex justify-end mt-2">
              <button
                type="submit"
                disabled={loading || !content.trim()}
                className="rounded-full bg-blue-600 px-5 py-1.5 text-sm font-medium text-white hover:bg-blue-700 transition disabled:opacity-50"
              >
                {loading ? "发送中..." : "发送"}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="bg-gray-900 border border-gray-800 p-4 rounded-lg text-center text-sm text-gray-400 mb-6">
          请先 <a href="/login" className="text-blue-500 hover:underline">登录</a> 后发表评论
        </div>
      )}

      {/* 评论列表 */}
      {fetching ? (
        <div className="text-center text-sm text-gray-500 py-4">正在加载评论...</div>
      ) : comments.length === 0 ? (
        <div className="text-center text-sm text-gray-500 py-8">还没有评论，快来抢沙发吧！</div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-700 text-xs font-bold text-white">
                {comment.user.email.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-gray-300">{comment.user.email}</span>
                  <span className="text-xs text-gray-500">
                    {new Date(comment.createdAt).toLocaleString("zh-CN")}
                  </span>
                </div>
                <p className="text-sm text-gray-200 whitespace-pre-wrap">{comment.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}