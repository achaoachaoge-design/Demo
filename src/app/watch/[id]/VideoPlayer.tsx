import FavoriteButton from "@/components/FavoriteButton"
import LikeButtons from "@/components/LikeButtons"
import SubscribeButton from "./SubscribeButton"
import CloseButton from "@/components/CloseButton"
import BackHomeButton from "@/components/BackHomeButton"
import BackHomeButtonTop from "@/components/BackHomeButtonTop"
import SidebarTabs from "@/components/SidebarTabs"
import AutoPlayVideo from "@/components/AutoPlayVideo"
import CommentsSection from "@/components/CommentsSection"
import BlockedBackButton from "@/components/BlockedBackButton"
import { auth } from "@/lib/auth" 
import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"

// 强制 Next.js 每次渲染这个页面
export const dynamic = 'force-dynamic'

export default async function VideoPlayer({ id }: { id: string }) {
  const videoKey = `video-${id}`

  const video = await prisma.video.update({
    where: { id },
    data: { views: { increment: 1 } },
    include: {
      likes: true,
      _count: { select: { favorites: true } }
    }
  })

  if (!video) notFound()

  const likesCount = video.likes.filter(l => l.type === "like").length
  const dislikesCount = video.likes.filter(l => l.type === "dislike").length
  const favoritesCount = video._count.favorites

  const session = await auth()
  let isSubscribed = false
  let isInTrial = false
  let isBlocked = false

  if (session && session.user && session.user.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    })

    if (user?.isBlocked) {
      isBlocked = true
    }

    if (!isBlocked) {
      // 🌟 核心修复：超级管理员和副管理员永久解锁
      if (session.user.email === "test@test.com" || user?.isAdmin) {
        isSubscribed = true
      } else {
        const subscription = await prisma.subscription.findUnique({
          where: { userId: session.user.id }
        })
        
        if (subscription?.status === "active") {
          isSubscribed = true
        } else {
          if (!user?.trialStartedAt) {
            await prisma.user.update({
              where: { id: session.user.id },
              data: { trialStartedAt: new Date() }
            })
            isInTrial = true 
          } else {
            const trialStart = new Date(user.trialStartedAt).getTime()
            const now = new Date().getTime()
            if ((now - trialStart) / (1000 * 60 * 60) < 24) isInTrial = true
          }
        }
      }
    }
  }

  const canWatch = !isBlocked && (isSubscribed || isInTrial)

  // 记录观看历史
  if (session && session.user && session.user.id && !isBlocked) {
    await prisma.watchHistory.upsert({
      where: {
        userId_videoId: { userId: session.user.id, videoId: video.id }
      },
      update: { watchedAt: new Date() },
      create: { userId: session.user.id, videoId: video.id }
    })
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* ================= 左侧：主播放区域 ================= */}
        <div className="flex-1 lg:w-3/4">
          <div className="mb-4">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">{video.title}</h1>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span>👁️ {video.views} 次观看</span>
              <span>❤️ {favoritesCount} 收藏</span>
            </div>
          </div>

          <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-gray-900 border border-gray-800 mb-6">
            
            <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
              <BackHomeButtonTop />
              <CloseButton />
            </div>

            <AutoPlayVideo 
              src={video.videoUrl}
              poster={video.thumbnail || undefined}
              videoKey={videoKey}
            />

            {!canWatch && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center z-40">
                <div className="text-center p-8">
                  {isBlocked ? (
                    <>
                      <h2 className="text-2xl font-bold mb-2 text-red-500">🚫 账号已被封锁</h2>
                      <p className="text-gray-400 mb-6">您的账号因违规操作已被管理员封锁，暂时无法观看任何视频。</p>
                      <BlockedBackButton />
                    </>
                  ) : (
                    <>
                      <h2 className="text-2xl font-bold mb-2">🔒 免费体验已结束</h2>
                      <p className="text-gray-400 mb-6">新用户 24 小时免费体验已到期，订阅成为会员（仅需 $9.99/月），即可无限次观看所有专属视频。</p>
                      <div className="flex items-center justify-center gap-4">
                        <SubscribeButton />
                        <BackHomeButton />
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 互动按钮区 */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-4 bg-gray-900 border border-gray-800 rounded-full px-2 py-1 shadow-sm">
              <LikeButtons videoId={video.id} initialLikes={likesCount} initialDislikes={dislikesCount} />
              <div className="w-px h-5 bg-gray-700"></div>
              <div className="pr-2">
                <FavoriteButton videoId={video.id} />
              </div>
            </div>
          </div>

          {/* 简介区 */}
          <div className="text-gray-400 bg-gray-900 p-4 rounded-xl mb-6">
            <p>{video.description || "暂无视频简介"}</p>
          </div>

          {/* 评论区 */}
          <div className="text-white mt-8 pt-6">
            <CommentsSection videoId={video.id} />
          </div>
        </div>

        {/* ================= 右侧：带 Tab 切换的推荐区域 ================= */}
        <div className="lg:w-1/4">
          <SidebarTabs currentVideoId={video.id} />
        </div>

      </div>
    </div>
  )
}