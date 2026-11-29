"use client"

import { useEffect, useRef, Suspense } from "react"
import { usePathname } from "next/navigation"

function PathWatcher() {
  const pathname = usePathname()
  const prevPathname = useRef(pathname)

  useEffect(() => {
    // 获取上一个路径
    const prevPath = prevPathname.current

    // 🌟 只要发生了以下两种情况，强制刷新整个网页：
    // 1. 上一个页面是播放页（/watch/），现在离开了播放页
    // 2. 上一个页面是播放页，现在进入了另一个播放页
    const wasWatching = prevPath.startsWith("/watch/")
    const isWatching = pathname.startsWith("/watch/")

    if (wasWatching && prevPath !== pathname) {
      // 强制原生刷新，彻底杀掉后台挂着的音频
      window.location.reload()
    }

    prevPathname.current = pathname
  }, [pathname])

  return null
}

export default function VideoPathWatcher() {
  return (
    <Suspense fallback={null}>
      <PathWatcher />
    </Suspense>
  )
}