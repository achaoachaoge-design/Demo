"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function DeleteVideoButton({ videoId }: { videoId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleDelete = async () => {
    // 弹窗确认，防误触
    if (!confirm("确定要彻底删除这个视频吗？此操作不可恢复！")) return

    setLoading(true)
    try {
      const res = await fetch("/api/admin/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId }),
      })

      if (res.ok) {
        router.refresh() // 刷新页面，视频就会消失
      } else {
        const data = await res.json()
        alert(data.error || "删除失败")
      }
    } catch (err) {
      alert("网络错误")
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-sm font-medium text-red-500 hover:text-red-700 transition flex items-center gap-1 disabled:opacity-50"
      title="删除视频"
    >
      🗑️ {loading ? "删除中..." : "删除"}
    </button>
  )
}