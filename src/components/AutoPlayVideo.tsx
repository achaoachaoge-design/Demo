"use client"

import { useEffect, useRef } from "react"

export default function AutoPlayVideo({ 
  src, 
  poster, 
  videoKey 
}: { 
  src: string, 
  poster?: string, 
  videoKey: string 
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const storageKey = `video-progress-${videoKey}` // 用视频的唯一ID作为存储键名

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    // 1. 尝试恢复播放进度（在视频元数据加载后执行）
    const handleLoadedMetadata = () => {
      const savedTime = localStorage.getItem(storageKey)
      if (savedTime) {
        const time = parseFloat(savedTime)
        // 如果保存的时间大于 0 且小于视频总时长，就跳过去
        if (time > 0 && time < video.duration) {
          video.currentTime = time
        }
      }
    }

    // 2. 自动播放尝试（带声音，如果被拦截自动转静音）
    const playPromise = video.play()
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        if (videoRef.current) {
          videoRef.current.muted = true
          videoRef.current.play().catch(() => {})
        }
      })
    }

    // 3. 核心：监听播放进度，实时保存
    let lastSavedTime = 0
    const handleTimeUpdate = () => {
      const current = video.currentTime
      // 降低写入频率，每 3 秒才存一次，避免频繁写 localStorage 导致卡顿
      if (Math.abs(current - lastSavedTime) >= 3) {
        localStorage.setItem(storageKey, current.toString())
        lastSavedTime = current
      }
    }

    // 4. 看完了就清除记忆，下次从头开始
    const handleEnded = () => {
      localStorage.removeItem(storageKey)
    }

    // 5. 用户直接关掉页面时，立刻保存最后一次进度
    const handleBeforeUnload = () => {
      localStorage.setItem(storageKey, video.currentTime.toString())
    }

    // 绑定事件
    video.addEventListener("loadedmetadata", handleLoadedMetadata)
    video.addEventListener("timeupdate", handleTimeUpdate)
    video.addEventListener("ended", handleEnded)
    window.addEventListener("beforeunload", handleBeforeUnload)

    // 清理事件
    return () => {
      video.removeEventListener("loadedmetadata", handleLoadedMetadata)
      video.removeEventListener("timeupdate", handleTimeUpdate)
      video.removeEventListener("ended", handleEnded)
      window.removeEventListener("beforeunload", handleBeforeUnload)
    }
  }, [src, storageKey])

  return (
    <video 
      ref={videoRef}
      key={videoKey}
      src={src} 
      controls 
      className="h-full w-full object-cover"
      poster={poster || undefined}
    />
  )
}