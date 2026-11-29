"use client"

import { useState, useEffect } from "react"

export default function FavoriteButton({ videoId }: { videoId: string }) {
  const [isFavorited, setIsFavorited] = useState(false)
  const [loading, setLoading] = useState(false)

  // 页面加载时，问一下后端这个视频我收藏了没（这里简化处理，先默认没收藏，点击后生效）
  // 为了代码简单，我们这里就不写 GET 查询了，直接点按切换

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault() // 防止点击按钮时触发跳转
    e.stopPropagation()

    setLoading(true)
    try {
      const res = await fetch("/api/favorite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId }),
      })

      if (res.ok) {
        const data = await res.json()
        if (data.status === "added") {
          setIsFavorited(true)
        } else if (data.status === "removed") {
          setIsFavorited(false)
        }
      } else {
        alert("请先登录后再收藏")
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={toggleFavorite}
      disabled={loading}
      className={`flex items-center gap-1 text-sm font-medium transition ${
        isFavorited ? "text-red-500" : "text-gray-500 hover:text-gray-700"
      }`}
      title={isFavorited ? "取消收藏" : "收藏"}
    >
      <span className="text-xl">{isFavorited ? "❤️" : "🤍"}</span>
      {isFavorited ? "已收藏" : "收藏"}
    </button>
  )
}