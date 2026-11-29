import { connection } from 'next/server'
import VideoPlayer from './VideoPlayer'

export default async function VideoPlayerWrapper({ paramsPromise }: { paramsPromise: Promise<{ id: string }> }) {
  // 🌟 关键：告诉 Next.js 这是请求时数据，不要预渲染
  await connection() 
  
  const resolvedParams = await paramsPromise
  return <VideoPlayer id={resolvedParams.id} />
}