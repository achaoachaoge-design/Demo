"use client"

import { useState, useRef, useEffect } from "react"
import { signOut } from "next-auth/react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import FeedbackModal from "./FeedbackModal"

export default function UserDropdown({ email, name, image, isAdmin }: { email: string, name?: string | null, image?: string | null, isAdmin: boolean }) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)
  
  const [hasUnread, setHasUnread] = useState(false)
  const [adminUnreadCount, setAdminUnreadCount] = useState(0)
  const [isBlinking, setIsBlinking] = useState(false)
  
  const [hasClickedInbox, setHasClickedInbox] = useState(false)

  const prevUnreadRef = useRef(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    if (!email) return
    
    const checkUnread = async () => {
      try {
        let currentUnread = false

        if (isAdmin) {
          const res = await fetch("/api/admin/unread-count")
          const data = await res.json()
          if (res.ok) {
            if (data.count > 0) {
              setHasClickedInbox(false)
              setAdminUnreadCount(data.count)
              currentUnread = true
            } else {
              setAdminUnreadCount(0)
              currentUnread = false
            }
          }
        } else {
          const res = await fetch("/api/feedback/my-messages")
          const data = await res.json()
          if (res.ok) {
            currentUnread = data.some((msg: any) => !msg.userRead)
            setHasUnread(currentUnread)
          }
        }

        if (currentUnread && !prevUnreadRef.current) {
          setIsBlinking(true)
          setTimeout(() => setIsBlinking(false), 5000)
        }
        prevUnreadRef.current = currentUnread

      } catch (err) {}
    }
    
    checkUnread()
    const timer = setInterval(checkUnread, 10000)
    return () => clearInterval(timer)
  }, [email, isAdmin])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleRenew = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/checkout", { method: "POST" })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        alert(data.error || "请先登录")
        router.push("/login")
      }
    } catch (err) {
      alert("网络错误，请稍后再试")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <button 
          onClick={handleRenew}
          disabled={loading}
          className="flex items-center gap-1 rounded-full bg-gradient-to-r from-orange-400 to-red-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:from-orange-500 hover:to-red-600 transition disabled:opacity-50"
        >
          <span>👑</span> {loading ? "跳转中..." : "续费"}
        </button>

        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className={`flex items-center gap-2 rounded-full border bg-white px-3 py-1.5 shadow-sm transition ${
              isBlinking 
                ? "animate-pulse border-red-500 ring-2 ring-red-200"
                : "border-gray-200 hover:bg-gray-50"
            }`}
          >
            {image ? (
              <img src={image} alt="avatar" className="h-6 w-6 rounded-full object-cover" />
            ) : (
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-600">
                {(name || email).charAt(0).toUpperCase()}
              </div>
            )}
            {/* 🌟 优先显示昵称，没有昵称才显示邮箱 */}
            <span className="text-sm font-medium text-gray-700">{name || email}</span>
            <svg className={`h-4 w-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {isOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-md border border-gray-200 bg-white py-1 shadow-lg z-50">
              {/* 🌟 新增：个人资料入口 */}
              <Link
                href="/profile"
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                onClick={() => setIsOpen(false)}
              >
                👤 个人资料
              </Link>

              <Link 
                href="/favorites" 
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                onClick={() => setIsOpen(false)}
              >
                ❤️ 我的收藏
              </Link>

              {/* 🌟 新增：观看历史入口 */}
              <Link 
                href="/history" 
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                onClick={() => setIsOpen(false)}
              >
                🕒 观看历史
              </Link>

              {isAdmin ? (
                <Link 
                  href="/admin/inbox" 
                  className="flex items-center justify-between px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  onClick={() => {
                    setIsOpen(false)
                    setHasClickedInbox(true) 
                    setAdminUnreadCount(0)   
                  }}
                >
                  <span className="flex items-center gap-2">📬 收件箱</span>
                  {!hasClickedInbox && adminUnreadCount > 0 && (
                    <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                      {adminUnreadCount}
                    </span>
                  )}
                </Link>
              ) : (
                <>
                  <Link 
                    href="/my-inbox" 
                    className="flex items-center justify-between px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => {
                      setIsOpen(false)
                      setHasUnread(false)
                    }}
                  >
                    <span className="flex items-center gap-2">📩 我的信箱</span>
                    {hasUnread && <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></span>}
                  </Link>
                  
                  <button
                    onClick={() => {
                      setIsOpen(false)
                      setShowFeedback(true)
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                  >
                    💬 联系管理员
                  </button>
                </>
              )}
              
              {/* 管理员专属：会员管理 + 上传视频 */}
              {isAdmin && (
                <>
                  <Link 
                    href="/admin/members" 
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsOpen(false)}
                  >
                    👥 会员管理
                  </Link>
                  <Link 
                    href="/admin/upload" 
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsOpen(false)}
                  >
                    📤 上传视频
                  </Link>
                </>
              )}
              
              <div className="my-1 border-t border-gray-100"></div>
              
              <button
                onClick={async () => {
                  await signOut({ callbackUrl: '/' })
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
              >
                🚪 退出登录
              </button>
            </div>
          )}
        </div>
      </div>

      {showFeedback && <FeedbackModal onClose={() => setShowFeedback(false)} />}
    </>
  )
}