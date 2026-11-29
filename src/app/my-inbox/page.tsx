"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import ChatBox from "@/components/ChatBox"

type Feedback = {
  id: string
  content: string
  status: string
  rating: number | null
  userRead: boolean
  sender: string
  createdAt: string
}

export default function MyInboxPage() {
  const [messages, setMessages] = useState<Feedback[]>([])
  const [loading, setLoading] = useState(true)
  const [activeChatId, setActiveChatId] = useState<string | null>(null)

  useEffect(() => {
    fetchMessages()
  }, [])

  const fetchMessages = async () => {
    try {
      const res = await fetch("/api/feedback/my-messages")
      const data = await res.json()
      if (res.ok) {
        setMessages(data)
      }
    } catch (err) {
      alert("加载失败")
    } finally {
      setLoading(false)
    }
  }

  // 点击进入对话时，标记为已读
  const openChat = async (id: string) => {
    setActiveChatId(id)
    
    const targetMsg = messages.find(msg => msg.id === id)
    if (targetMsg && !targetMsg.userRead) {
      try {
        await fetch("/api/feedback/mark-read", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        })
        
        setMessages(messages.map(msg => 
          msg.id === id ? { ...msg, userRead: true } : msg
        ))
      } catch (err) {}
    }
  }

  // 🌟 新增：删除整个对话记录
  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation() // 防止触发卡片点击
    if (!confirm("确定要彻底删除这条对话记录吗？删除后将无法找回！")) return

    try {
      const res = await fetch("/api/feedback/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })

      if (res.ok) {
        setMessages(messages.filter(msg => msg.id !== id))
      } else {
        alert("删除失败，请重试")
      }
    } catch (err) {
      alert("网络错误")
    }
  }

  // 处理打分
  const handleRate = async (e: React.MouseEvent, id: string, score: number) => {
    e.stopPropagation()
    const res = await fetch("/api/feedback/rate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, rating: score }),
    })
    
    if (res.ok) {
      setMessages(messages.map(msg => 
        msg.id === id ? { ...msg, rating: score } : msg
      ))
      alert(`感谢您的评价！您给了 ${score} 分`)
    } else {
      alert("评分失败，请重试")
    }
  }

  if (loading) return <div className="p-8 text-center">加载中...</div>

  return (
    <div className="mx-auto max-w-3xl p-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">📩 我的信箱</h1>
        <Link href="/" className="text-sm text-blue-600 hover:underline">← 返回首页</Link>
      </div>

      {messages.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
          <p className="text-gray-500">你还没有发送过任何反馈</p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              onClick={() => openChat(msg.id)}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-all"
            >
              
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                  {msg.sender === "admin" ? (
                    <span className="text-blue-600">👨‍💼 管理员最新回复</span>
                  ) : (
                    <span>你的反馈记录</span>
                  )}
                  
                  {!msg.userRead && (
                    <span className="inline-block w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">
                    {new Date(msg.createdAt).toLocaleString("zh-CN")}
                  </span>
                  {msg.status === "pending" ? (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-600 border border-yellow-200">处理中</span>
                  ) : (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-600 border border-green-200">已解决</span>
                  )}
                </div>
              </div>
              
              <p className={`text-gray-800 p-3 rounded-lg mb-4 line-clamp-2 ${msg.sender === "admin" ? "bg-blue-50" : "bg-gray-50"}`}>
                {msg.content}
              </p>

              <div className="flex items-center gap-4 border-t pt-4">
                <span className="text-sm font-medium text-blue-600 flex items-center gap-1">
                  💬 进入对话
                </span>

                {/* 🌟 新增：删除按钮 */}
                <button
                  onClick={(e) => handleDelete(e, msg.id)}
                  className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1"
                >
                  🗑️ 删除
                </button>

                {/* 如果是已解决，显示打分 */}
                {msg.status === "resolved" && (
                  <div className="ml-auto flex items-center gap-2">
                    {msg.rating ? (
                       <span className="text-sm text-green-600 font-bold">⭐ 已评 {msg.rating} 分</span>
                    ) : (
                      <div className="flex gap-1">
                        <span className="text-xs text-gray-500 mr-1">打分:</span>
                        {[1,2,3,4,5,6,7,8,9,10].map((score) => (
                          <button
                            key={score}
                            onClick={(e) => handleRate(e, msg.id, score)}
                            className="h-6 w-6 flex items-center justify-center rounded bg-gray-100 text-xs text-gray-600 hover:bg-blue-600 hover:text-white transition"
                          >
                            {score}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= 🌟 聊天弹窗 ================= */}
      {activeChatId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div 
            className="w-full max-w-xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b bg-gray-50">
              <h3 className="font-bold text-gray-800">正在与管理员对话...</h3>
              <button onClick={() => setActiveChatId(null)} className="text-gray-500 hover:text-red-500 font-bold px-2">
                ✕
              </button>
            </div>
            
            <div className="p-4 bg-white">
              <ChatBox feedbackId={activeChatId} currentRole="user" />
            </div>
          </div>
        </div>
      )}

    </div>
  )
}