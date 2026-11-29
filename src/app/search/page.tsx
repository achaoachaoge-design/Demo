import { Suspense } from "react"
import Link from "next/link"
import { prisma } from "@/lib/prisma"
import FavoriteButton from "@/components/FavoriteButton"
import CountryFilter from "@/components/CountryFilter"

// 1. 搜索结果组件
async function SearchResults({ query, sortBy, country }: { query: string, sortBy: string, country: string }) {
  let orderBy: any = { createdAt: 'desc' } 
  if (sortBy === "popular") orderBy = { favorites: { _count: 'desc' } }
  else if (sortBy === "duration") orderBy = { duration: 'desc' }
  else if (sortBy === "likes") orderBy = { likes: { _count: 'desc' } }
  else if (sortBy === "views") orderBy = { views: 'desc' }

  const videos = await prisma.video.findMany({
    where: {
      isPublished: true,
      OR: [
        { title: { contains: query } },
        { description: { contains: query } }
      ],
      ...(country ? { country } : {})
    },
    orderBy: orderBy
  })

  if (videos.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="text-4xl mb-4">🔍</div>
        <h2 className="text-xl font-bold text-gray-700 mb-2">目前没有该作者的视频</h2>
        <p className="text-gray-500">换个关键词，或者点击上方标签看看全站推荐吧。</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {videos.map((video) => (
        <div key={video.id} className="group overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-lg">
          <Link href={`/watch/${video.id}`} className="block relative aspect-video overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={video.thumbnail || ""} alt={video.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
            
            {video.country && (
              <span className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded shadow">
                {video.country}
              </span>
            )}

            {video.duration && (
              <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded">
                {Math.floor(video.duration / 60)}:{String(video.duration % 60).padStart(2, '0')}
              </span>
            )}
          </Link>

          <div className="p-4">
            <Link href={`/watch/${video.id}`}>
              <h3 className="mb-1 text-lg font-semibold text-gray-900 line-clamp-2 hover:text-blue-600 transition">
                {video.title}
              </h3>
            </Link>
            <p className="text-sm text-gray-600 line-clamp-2 mb-3">{video.description}</p>
            <div className="flex items-center justify-between">
              <Link href={`/watch/${video.id}`} className="text-sm font-medium text-blue-600 hover:text-blue-500">
                立即观看 →
              </Link>
              <FavoriteButton videoId={video.id} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// 2. 页面主框架
export default function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string, sort?: string, country?: string }> }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Suspense fallback={<div className="text-center py-20 text-gray-500">正在加载搜索结果...</div>}>
          <SearchContent searchParamsPromise={searchParams} />
        </Suspense>
      </main>
    </div>
  )
}

// 3. 处理参数的内部组件
async function SearchContent({ searchParamsPromise }: { searchParamsPromise: Promise<{ q?: string, sort?: string, country?: string }> }) {
  const resolvedParams = await searchParamsPromise
  const query = resolvedParams.q || ""
  const sortBy = resolvedParams.sort || "latest"
  const currentCountry = resolvedParams.country || ""

  const hasResults = await prisma.video.count({
    where: {
      isPublished: true,
      OR: [
        { title: { contains: query } },
        { description: { contains: query } }
      ],
      ...(currentCountry ? { country: currentCountry } : {})
    }
  }) > 0

  const getTabUrl = (newSort: string) => {
    if (!hasResults) {
      return `/?sort=${newSort}`
    }
    
    let url = `/search?q=${encodeURIComponent(query)}&sort=${newSort}`
    if (currentCountry) url += `&country=${encodeURIComponent(currentCountry)}`
    return url
  }

  return (
    <>
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
        <h1 className="text-2xl font-bold text-gray-900">
          搜索结果：<span className="text-blue-600">"{query}"</span>
        </h1>
        
        {/* 改进后的返回按钮 */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 rounded-lg bg-gray-100 px-5 py-2.5 text-sm font-bold text-gray-700 hover:bg-gray-200 hover:text-blue-600 transition-colors shadow-sm w-fit"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          返回首页
        </Link>
      </header>
      
      <div className="flex items-center gap-3 mb-6 overflow-x-auto pb-2">
        <Link href={getTabUrl("latest")} className={`px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition ${sortBy === "latest" ? "bg-gray-900 text-white" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-200"}`}>最新发布</Link>
        <Link href={getTabUrl("popular")} className={`px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition ${sortBy === "popular" ? "bg-gray-900 text-white" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-200"}`}>最多人收藏</Link>
        <Link href={getTabUrl("duration")} className={`px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition ${sortBy === "duration" ? "bg-gray-900 text-white" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-200"}`}>时长最长</Link>
        <Link href={getTabUrl("likes")} className={`px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition ${sortBy === "likes" ? "bg-gray-900 text-white" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-200"}`}>最多人点赞</Link>
        <Link href={getTabUrl("views")} className={`px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition ${sortBy === "views" ? "bg-gray-900 text-white" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-200"}`}>最多人观看</Link>

        <div className="w-px h-6 bg-gray-300 mx-1"></div>
        <CountryFilter currentCountry={currentCountry} currentSort={sortBy} />
      </div>

      <SearchResults query={query} sortBy={sortBy} country={currentCountry} />
    </>
  )
}