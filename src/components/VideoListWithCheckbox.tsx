"use client"

import { useState } from "react"
import Link from "next/link"
import FavoriteButton from "./FavoriteButton"
import DeleteVideoButton from "./DeleteVideoButton"

type Video = {
  id: string
  title: string
  description: string | null
  thumbnail: string | null
  country: string | null
  duration: number | null
}

export default function VideoListWithCheckbox({ 
  videos, isAdmin, currentPage, sortBy 
}: { 
  videos: Video[], 
  isAdmin: boolean, 
  currentPage: number, 
  sortBy: string 
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [isDeleting, setIsDeleting] = useState(false)

  // 全选
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(videos.map(v => v.id))
    } else {
      setSelectedIds([])
    }
  }

  // 单选
  const handleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(item => item !== id))
    } else {
      setSelectedIds([...selectedIds, id])
    }
  }

  // 批量删除
  const handleBulkDelete = async () => {
    if (!confirm(`确定要彻底删除选中的 ${selectedIds.length} 个视频吗？`)) return
    setIsDeleting(true)
    try {
      const res = await fetch("/api/admin/bulk-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds }),
      })
      if (res.ok) {
        alert("批量删除成功！")
        window.location.reload()
      } else {
        alert("删除失败")
      }
    } catch (err) {
      alert("网络错误")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div>
      {isAdmin && (
        <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border mb-4">
          <label className="flex items-center gap-2 cursor-pointer text-sm font-medium">
            <input 
              type="checkbox" 
              onChange={handleSelectAll} 
              checked={selectedIds.length === videos.length && videos.length > 0}
              className="w-4 h-4 rounded"
            />
            全选当前页
          </label>
          {selectedIds.length > 0 && (
            <button
              onClick={handleBulkDelete}
              disabled={isDeleting}
              className="bg-red-500 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-red-600 disabled:opacity-50"
            >
              {isDeleting ? "删除中..." : `🗑️ 删除选中 (${selectedIds.length})`}
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        {videos.map((video) => (
          <div key={video.id} className="relative group overflow-hidden rounded-xl bg-white shadow-sm border">
            {isAdmin && (
              <div className="absolute top-3 left-3 z-20">
                <input 
                  type="checkbox" 
                  checked={selectedIds.includes(video.id)}
                  onChange={() => handleSelectOne(video.id)}
                  className="w-5 h-5 rounded cursor-pointer"
                />
              </div>
            )}
            <Link href={`/watch/${video.id}`} className="block relative aspect-video overflow-hidden">
              <img src={video.thumbnail || ""} alt={video.title} className="h-full w-full object-cover" />
            </Link>
            <div className="p-4">
              <h3 className="mb-1 text-lg font-semibold line-clamp-2">{video.title}</h3>
              <p className="text-sm text-gray-600 line-clamp-2 mb-3">{video.description}</p>
              <div className="flex items-center justify-between">
                <Link href={`/watch/${video.id}`} className="text-sm text-blue-600">立即观看 →</Link>
                <div className="flex items-center gap-3">
                  <FavoriteButton videoId={video.id} />
                  {isAdmin && <DeleteVideoButton videoId={video.id} />}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}