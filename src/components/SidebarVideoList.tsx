"use client"

import { useState, useEffect } from "react"
import Link from "next/link"

type Video = {
  id: string
  title: string
  thumbnail: string | null
  duration: number | null
  views: number
}

export default function SidebarVideoList({ currentVideoId }: { currentVideoId: string }) {
  const [videos, setVideos] = useState<Video[]>([])
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)

  const fetchVideos = async (pageNum: number) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/videos/recommended?page=${pageNum}&excludeId=${currentVideoId}`)
      const data = await res.json()
      
      if (data && data.length > 0) {
        setVideos(prev => pageNum === 1 ? data : [...prev, ...data])
        setPage(pageNum)
      } else {
        alert("后面没有更多的推荐视频啦！")
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchVideos(1)
  }, [currentVideoId])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-2 shrink-0">
        <h2 className="text-lg font-bold">🔥 热门推荐</h2>
        <button 
          onClick={() => fetchVideos(page + 1)}
          disabled={loading}
          className="text-xs text-blue-500 hover:text-blue-400 font-medium flex items-center gap-1 transition disabled:opacity-50"
        >
          <svg className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {loading ? "换一批..." : "换一批"}
        </button>
      </div>

      {/* 🌟 核心修改：限制固定高度，超出出现内部滚动条 */}
      <div className="flex flex-col gap-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
        {videos.map((v) => (
          <Link 
            key={v.id} 
            href={`/watch/${v.id}`}
            className="group flex gap-3 items-start hover:bg-gray-800/50 p-2 rounded-lg transition shrink-0"
          >
            <div className="relative w-32 shrink-0 aspect-video rounded-md overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={v.thumbnail || ""} 
                alt={v.title} 
                className="h-full w-full object-cover group-hover:scale-105 transition" 
              />
              {v.duration && (
                <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] px-1 rounded">
                  {Math.floor(v.duration / 60)}:{String(v.duration % 60).padStart(2, '0')}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-gray-200 line-clamp-2 leading-tight group-hover:text-blue-400 transition">
                {v.title}
              </h3>
              <p className="text-xs text-gray-500 mt-1">👁️ {v.views} 次观看</p>
            </div>
          </Link>
        ))}

        {videos.length === 0 && !loading && (
          <p className="text-sm text-gray-500">暂无其他视频</p>
        )}
      </div>
    </div>
  )
}