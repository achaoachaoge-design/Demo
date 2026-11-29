import { Suspense } from "react"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import FavoriteButton from "@/components/FavoriteButton"

// 1. 动态获取用户收藏的视频列表
async function FavoriteList() {
  const session = await auth()
  
  if (!session || !session.user) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 mb-4">请先登录才能查看收藏哦</p>
        <Link href="/login" className="text-blue-600 hover:underline">去登录</Link>
      </div>
    )
  }

  const favorites = await prisma.favorite.findMany({
    where: { userId: session.user.id },
    include: { video: true },
    orderBy: { createdAt: 'desc' }
  })

  if (favorites.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 text-lg mb-4">你还没有收藏任何视频</p>
        <Link href="/" className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition">
          去首页逛逛
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {favorites.map((fav) => (
        <div key={fav.id} className="group overflow-hidden rounded-xl bg-white shadow-md transition hover:shadow-xl">
          <div className="relative aspect-video overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={fav.video.thumbnail || ""}
              alt={fav.video.title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition group-hover:opacity-100">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                <span className="text-2xl text-white">▶</span>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            <h2 className="mb-2 text-xl font-semibold text-gray-900">{fav.video.title}</h2>
            <p className="text-sm text-gray-600 line-clamp-2">{fav.video.description}</p>
            <div className="mt-4 flex items-center justify-between">
              <Link
                href={`/watch/${fav.video.id}`}
                className="text-sm font-medium text-blue-600 hover:text-blue-500"
              >
                立即观看 →
              </Link>
              <FavoriteButton videoId={fav.video.id} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// 2. 页面主框架
export default function FavoritesPage() {
  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-12 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">❤️ 我的收藏</h1>
          <Link href="/" className="text-sm text-gray-600 hover:text-blue-600">
            ← 返回首页
          </Link>
        </header>

        <Suspense fallback={<div className="text-center py-10 text-gray-500">正在加载收藏列表...</div>}>
          <FavoriteList />
        </Suspense>
      </div>
    </main>
  )
}