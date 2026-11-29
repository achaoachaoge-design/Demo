import VideoPlayerWrapper from "./VideoPlayerWrapper"
import { Suspense } from "react"

export default function WatchPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="min-h-screen bg-black text-white p-4 lg:p-8">
      <Suspense fallback={<div className="text-center py-20 text-gray-400">正在加载视频信息...</div>}>
        <VideoPlayerWrapper paramsPromise={params} />
      </Suspense>
    </main>
  )
}