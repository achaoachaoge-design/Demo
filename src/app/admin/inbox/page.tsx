"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import ChatBox from "@/components/ChatBox"

type Feedback = {
  id: string
  content: string
  userEmail: string
  userName: string
  status: string
  sender: string
  senderName: string | null // 🌟 新增：最新消息的发送者名字（管理员时才有值）
  adminRead: boolean
  createdAt: string
}

export default function AdminInboxPage() {
  const [messages, setMessages] = useState<Feedback[]>([])
  const [loading, setLoading] = useState(true)
  const [activeChatId, setActiveChatId] = useState<string | null>(null)

  const [isNewExpanded, setIsNewExpanded] = useState(true)
  const [isProcessingExpanded, setIsProcessingExpanded] = useState(true)
  const [isResolvedExpanded, setIsResolvedExpanded] = useState(false)
  const [collapsedCards, setCollapsedCards] = useState<Set<string>>(new Set())

  const toggleCard = (id: string) => {
    const newSet = new Set(collapsedCards)
    if (newSet.has(id)) {
      newSet.delete(id)
    } else {
      newSet.add(id)
    }
    setCollapsedCards(newSet)
  }

  useEffect(() => {
    fetchMessages()
    const timer = setInterval(fetchMessages, 5000)
    return () => clearInterval(timer)
  }, [])

  const fetchMessages = async () => {
    try {
      const res = await fetch("/api/admin/messages")
      const data = await res.json()
      if (res.ok) setMessages(data)
    } catch (err) {
      console.error(err)
    } finally {
      if (loading) setLoading(false)
    }
  }

  const openChat = async (msg: Feedback) => {
    setActiveChatId(msg.id)
    
    if (!msg.adminRead) {
      try {
        await fetch("/api/admin/mark-read", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: msg.id }),
        })
        
        setMessages(messages.map(m => 
          m.id === msg.id ? { ...m, adminRead: true } : m
        ))
      } catch (err) {}
    }
  }

  // 🌟 标记为已解决（同时把本地状态设为已读）
  const handleResolve = async (e: React.MouseEvent, id: string) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!confirm("确定要标记这条消息为已解决吗？")) return
    
    const res = await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "resolve" }),
    })
    
    if (res.ok) {
      setMessages(messages.map(msg => 
        msg.id === id ? { ...msg, status: "resolved", adminRead: true } : msg
      ))
    }
  }

  // 🌟 改回待解决（同时把本地状态设为已读）
  const handleUnresolve = async (e: React.MouseEvent, id: string) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!confirm("确定要把它改回待解决吗？")) return
    
    const res = await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "unresolve" }),
    })
    
    if (res.ok) {
      setMessages(messages.map(msg => 
        msg.id === id ? { ...msg, status: "pending", adminRead: true } : msg
      ))
    }
  }

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (!confirm("确定要彻底删除这条消息吗？")) return
    
    try {
      const res = await fetch(`/api/admin/messages?id=${id}`, { method: "DELETE" })
      if (res.ok) {
        setMessages(messages.filter(msg => msg.id !== id))
      }
    } catch (err) {}
  }

  // 🌟 分组逻辑：已读的才去对应的分组，未读的统统算新消息
  const newMessages = messages.filter(msg => !msg.adminRead)
  const processingMessages = messages.filter(msg => msg.adminRead && msg.status === "pending")
  const resolvedMessages = messages.filter(msg => msg.adminRead && msg.status === "resolved")

  // 🌟 弹窗标题取昵称 userName
  const activeChatUser = messages.find(m => m.id === activeChatId)?.userName || "用户"
  const activeChatStatus = messages.find(m => m.id === activeChatId)?.status || "pending"

  if (loading) return <div className="p-8 text-center">加载中...</div>

  const MessageCard = ({ msg }: { msg: Feedback }) => {
    const isCollapsed = collapsedCards.has(msg.id)

    return (
      <div 
        onClick={() => openChat(msg)}
        className={`bg-white p-6 rounded-xl shadow-sm border transition-all cursor-pointer hover:shadow-md mb-4 ${
          msg.status === "resolved" 
            ? "border-green-200 opacity-80" 
            : !msg.adminRead 
              ? "border-red-400 ring-2 ring-red-100" 
              : "border-gray-100"
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-lg font-semibold text-blue-600 flex items-center gap-2">
            👤 {msg.userName}
            {!msg.adminRead && (
              <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></span>
            )}
          </span>
          
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400">
              {new Date(msg.createdAt).toLocaleString("zh-CN")}
            </span>
            
            <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-200">
              <button
                onClick={(e) => {
                  if (msg.status !== "resolved") handleResolve(e, msg.id)
                }}
                className={`px-3 py-1 text-xs font-medium rounded-md transition ${
                  msg.status === "resolved" 
                    ? "bg-green-500 text-white shadow-sm" 
                    : "text-gray-500 hover:text-green-600"
                }`}
              >
                ✅ 已解决
              </button>
              <button
                onClick={(e) => {
                  if (msg.status !== "pending") handleUnresolve(e, msg.id)
                }}
                className={`px-3 py-1 text-xs font-medium rounded-md transition ${
                  msg.status === "pending" 
                    ? "bg-yellow-500 text-white shadow-sm" 
                    : "text-gray-500 hover:text-yellow-600"
                }`}
              >
                ⏳ 待解决
              </button>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleCard(msg.id)
              }}
              className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-500 transition font-bold"
            >
              {isCollapsed ? "➕" : "➖"}
            </button>
          </div>
        </div>
        
        {!isCollapsed && (
          <>
            {/* 🌟 核心：在内容上面加一行小字，标注这句话是谁说的 */}
            <div className="mb-1 text-xs text-gray-500">
              最新消息来自：
              {msg.sender === "admin" ? (
                <span className="text-blue-600 font-medium">👨‍💼 管理员 {msg.senderName || ""}</span>
              ) : (
                <span className="text-orange-500 font-medium">👤 用户 {msg.userName}</span>
              )}
            </div>

            <p className="text-gray-700 whitespace-pre-wrap mb-4 line-clamp-2">{msg.content}</p>

            <div className="flex items-center gap-4 border-t border-gray-100 pt-4 mt-2">
              <span className="text-sm font-medium text-blue-600 flex items-center gap-1">
                💬 进入对话
              </span>
              
              {msg.status === "resolved" && (
                <button
                  onClick={(e) => handleDelete(e, msg.id)}
                  className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1 ml-auto"
                >
                  🗑️ 删除记录
                </button>
              )}
            </div>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl p-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">📬 管理员收件箱</h1>
        <Link href="/" className="text-sm text-blue-600 hover:underline">← 返回首页</Link>
      </div>

      {newMessages.length > 0 && !isNewExpanded && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl shadow-sm flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2 font-bold">
            <span>🔔</span>
            <span>你有 {newMessages.length} 条未读新消息！</span>
          </div>
          <button 
            onClick={() => setIsNewExpanded(true)} 
            className="text-sm bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 transition"
          >
            立即展开
          </button>
        </div>
      )}

      {newMessages.length > 0 && (
        <div className="mb-8">
          <button 
            onClick={() => setIsNewExpanded(!isNewExpanded)}
            className="w-full flex items-center justify-between text-left mb-4 group"
          >
            <h2 className="text-lg font-bold text-red-500 flex items-center gap-2">
              🔔 新消息 ({newMessages.length})
              {!isNewExpanded && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">有更新</span>}
            </h2>
            <span className="text-gray-400 group-hover:text-gray-600 transition">
              {isNewExpanded ? "▲ 收起" : "▼ 展开"}
            </span>
          </button>
          {isNewExpanded && (
            <div>{newMessages.map(msg => <MessageCard key={msg.id} msg={msg} />)}</div>
          )}
        </div>
      )}

      {processingMessages.length > 0 && (
        <div className="mb-8">
          <button 
            onClick={() => setIsProcessingExpanded(!isProcessingExpanded)}
            className="w-full flex items-center justify-between text-left mb-4 group"
          >
            <h2 className="text-lg font-bold text-gray-700 flex items-center gap-2">
              ⏳ 正在解决 ({processingMessages.length})
            </h2>
            <span className="text-gray-400 group-hover:text-gray-600 transition">
              {isProcessingExpanded ? "▲ 收起" : "▼ 展开"}
            </span>
          </button>
          {isProcessingExpanded && (
            <div>{processingMessages.map(msg => <MessageCard key={msg.id} msg={msg} />)}</div>
          )}
        </div>
      )}

      {resolvedMessages.length > 0 && (
        <div className="mb-8">
          <button 
            onClick={() => setIsResolvedExpanded(!isResolvedExpanded)}
            className="w-full flex items-center justify-between text-left mb-4 group"
          >
            <h2 className="text-lg font-bold text-green-600 flex items-center gap-2">
              ✅ 已解决 ({resolvedMessages.length})
            </h2>
            <span className="text-gray-400 group-hover:text-gray-600 transition">
              {isResolvedExpanded ? "▲ 收起" : "▼ 展开"}
            </span>
          </button>
          {isResolvedExpanded && (
            <div>{resolvedMessages.map(msg => <MessageCard key={msg.id} msg={msg} />)}</div>
          )}
        </div>
      )}

      {messages.length === 0 && (
        <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
          <p className="text-gray-500">目前还没有收到任何留言</p>
        </div>
      )}

      {activeChatId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div 
            className="w-full max-w-xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b bg-gray-50">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                正在与 <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">{activeChatUser}</span> 对话...
              </h3>
              
              <div className="flex items-center gap-3">
                <div className="flex bg-gray-200 p-0.5 rounded-lg border border-gray-300">
                  <button
                    onClick={(e) => {
                      if (activeChatStatus !== "resolved") handleResolve(e, activeChatId)
                    }}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition ${
                      activeChatStatus === "resolved" 
                        ? "bg-green-500 text-white shadow-sm" 
                        : "text-gray-600 hover:text-green-600"
                    }`}
                  >
                    ✅ 已解决
                  </button>
                  <button
                    onClick={(e) => {
                      if (activeChatStatus !== "pending") handleUnresolve(e, activeChatId)
                    }}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition ${
                      activeChatStatus === "pending" 
                        ? "bg-yellow-500 text-white shadow-sm" 
                        : "text-gray-600 hover:text-yellow-600"
                    }`}
                  >
                    ⏳ 待解决
                  </button>
                </div>

                <button onClick={() => setActiveChatId(null)} className="text-gray-500 hover:text-red-500 font-bold px-2 text-lg">
                  ✕
                </button>
              </div>
            </div>
            
            <div className="p-4 bg-white">
              <ChatBox feedbackId={activeChatId} currentRole="admin" />
            </div>
          </div>
        </div>
      )}

    </div>
  )
}