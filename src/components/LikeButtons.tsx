"use client"

import { useState } from "react"

export default function LikeButtons({ videoId, initialLikes, initialDislikes }: { videoId: string, initialLikes: number, initialDislikes: number }) {
  const [likes, setLikes] = useState(initialLikes)
  const [dislikes, setDislikes] = useState(initialDislikes)
  const [userAction, setUserAction] = useState<"like" | "dislike" | null>(null)

  const handleVote = async (type: "like" | "dislike") => {
    try {
      const res = await fetch("/api/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId, type }),
      })

      if (res.ok) {
        const data = await res.json()
        // 根据后端返回的最新数据更新前端
        setLikes(data.likes)
        setDislikes(data.dislikes)
        setUserAction(data.status === "removed" ? null : type)
      } else {
        alert("请先登录后再操作")
      }
    } catch (err) {
      alert("网络错误")
    }
  }

  return (
      <div className="flex items-center gap-1">
      <button 
        onClick={() => handleVote("like")}
        className={`flex items-center gap-2 px-4 py-1.5 rounded-full hover:bg-gray-700 transition ${userAction === "like" ? "text-blue-500" : "text-gray-300"}`}
      >
        👍 {likes}
      </button>
      <div className="w-px h-4 bg-gray-600"></div>
      <button 
        onClick={() => handleVote("dislike")}
        className={`flex items-center gap-2 px-4 py-1.5 rounded-full hover:bg-gray-700 transition ${userAction === "dislike" ? "text-red-500" : "text-gray-300"}`}
      >
        👎 {dislikes}
      </button>
    </div>
  )
}