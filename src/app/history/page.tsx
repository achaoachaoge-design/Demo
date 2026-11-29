"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"

type HistoryItem = {
  id: string
  watchedAt: string
  video: {
    id: string
    title: string
    thumbnail: string | null
    duration: number | null
    views: number
  }
}

export default function HistoryPage() {
  const { data: session, status } = useSession()
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [clearing, setClearing] = useState(false)

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/history")
      const data = await res.json()
      if (res.ok) setHistory(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (status === "authenticated") {
      fetchHistory()
    } else if (status === "unauthenticated") {
      setLoading(false)
    }
  }, [status])

  const handleClear = async () => {
    if (!confirm("确定要清空所有观看记录吗？此操作不可恢复。")) return
    
    setClearing(true)
    try {
      const res = await fetch("/api/history", { method: "DELETE" })
      if (res.ok) {
        setHistory([])
      } else {
        alert("清空失败")
      }
    } catch (err) {
      alert("网络错误")
    } finally {
      setClearing(false)
    }
  }

  if (status === "unauthenticated") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">请先登录</h1>
        <Link href="/login" className="text-blue-600 hover:underline">去登录</Link>
      </div>
    )
  }

  if (loading) return <div className="p-8 text-center">加载中...</div>

  return (
    <div className="mx-auto max-w-5xl p-6 sm:p-8">
      <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">🕒 观看历史</h1>
          <p className="text-sm text-gray-500 mt-1">共 {history.length} 个视频</p>
        </div>
        <div className="flex items-center gap-3">
          {history.length > 0 && (
            <button
              onClick={handleClear}
              disabled={clearing}
              className="text-sm font-medium text-red-500 hover:text-red-700 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-50 transition disabled:opacity-50"
            >
              {clearing ? "清空中..." : "🗑️ 清空历史"}
            </button>
          )}
          <Link href="/" className="text-sm text-blue-600 hover:underline">← 返回首页</Link>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="text-4xl mb-4">📭</div>
          <p className="text-gray-500">你还没有观看过任何视频</p>
          <Link href="/" className="mt-4 inline-block text-blue-600 hover:underline">去首页逛逛</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item) => (
            <Link 
              key={item.id}
              href={`/watch/${item.video.id}`}
              className="flex gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition cursor-pointer"
            >
              {/* 封面 */}
              <div className="relative w-32 sm:w-48 shrink-0 aspect-video rounded-lg overflow-hidden bg-gray-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={item.video.thumbnail || ""} 
                  alt={item.video.title}
                  className="h-full w-full object-cover"
                />
                {item.video.duration && (
                  <span className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded">
                    {Math.floor(item.video.duration / 60)}:{String(item.video.duration % 60).padStart(2, '0')}
                  </span>
                )}
              </div>

              {/* 信息 */}
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900 line-clamp-2 hover:text-blue-600 transition text-base sm:text-lg">
                    {item.video.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">👁️ {item.video.views} 次观看</p>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  观看于 {new Date(item.watchedAt).toLocaleString("zh-CN", {
                    year: 'numeric', month: '2-digit', day: '2-digit',
                    hour: '2-digit', minute: '2-digit'
                  })}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}