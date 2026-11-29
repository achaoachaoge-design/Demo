"use client"

import { useState, useEffect, useRef } from "react"

type Message = {
  id: string
  sender: string
  senderName: string | null
  content: string
  createdAt: string
}

const EMOJIS = ["😀", "😁", "😂", "🤣", "😊", "😍", "🤩", "😘", "😎", "🤔", "😅", "😭", "😡", "👍", "👎", "🙏", "👏", "❤️", "💔", "🔥", "🎉", "💯", "⭐", "🌟", "💰", "👑", "🚀", "🎁"]

export default function ChatBox({ feedbackId, currentRole }: { feedbackId: string, currentRole: "user" | "admin" }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(true)
  const [showEmoji, setShowEmoji] = useState(false)
  
  const bottomRef = useRef<HTMLDivElement>(null)
  const emojiRef = useRef<HTMLDivElement>(null)

  const fetchMessages = async () => {
    try {
      const res = await fetch(`/api/chat?feedbackId=${feedbackId}`)
      const data = await res.json()
      if (res.ok) setMessages(data)
    } catch (err) {} finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMessages()
    const timer = setInterval(fetchMessages, 5000)
    return () => clearInterval(timer)
  }, [feedbackId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (emojiRef.current && !emojiRef.current.contains(event.target as Node)) {
        setShowEmoji(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const tempInput = input
    setInput("")
    setShowEmoji(false)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feedbackId, content: tempInput }),
      })

      if (res.ok) {
        fetchMessages()
      } else {
        alert("发送失败")
        setInput(tempInput)
      }
    } catch (err) {
      setInput(tempInput)
    }
  }

  const addEmoji = (emoji: string) => {
    setInput(prev => prev + emoji)
  }

  if (loading) return <div className="p-4 text-center text-sm text-gray-500">正在加载聊天记录...</div>

  return (
    <div className="flex flex-col h-[400px] bg-gray-50 rounded-lg overflow-hidden border">
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isMe = msg.sender === currentRole
          return (
            <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              <div className="max-w-[75%]">
                <div className={`text-xs text-gray-500 mb-1 ${isMe ? "text-right" : "text-left"}`}>
                  {/* 🌟 动态显示发送者名字 */}
                  {msg.sender === "admin" 
                    ? `👨‍💼 ${msg.senderName || "管理员"}` 
                    : `👤 ${msg.senderName || "用户"}`
                  } · {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </div>
                <div className={`px-4 py-2 rounded-2xl text-sm break-words ${isMe ? "bg-blue-600 text-white rounded-tr-sm" : "bg-white border text-gray-800 rounded-tl-sm"}`}>
                  {msg.content}
                </div>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="p-3 bg-white border-t flex gap-2 shrink-0 relative">
        <div className="relative" ref={emojiRef}>
          <button
            type="button"
            onClick={() => setShowEmoji(!showEmoji)}
            className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition"
            title="插入表情"
          >
            😊
          </button>

          {showEmoji && (
            <div className="absolute bottom-12 left-0 w-64 bg-white border border-gray-200 rounded-lg shadow-xl p-2 z-50">
              <div className="grid grid-cols-7 gap-1">
                {EMOJIS.map((emoji, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => addEmoji(emoji)}
                    className="text-xl hover:bg-gray-100 rounded p-1 transition"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="输入消息..."
          className="flex-1 rounded-full border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          className="rounded-full bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
        >
          发送
        </button>
      </form>
    </div>
  )
}