import { Suspense } from "react"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import VideoListWithCheckbox from "@/components/VideoListWithCheckbox"
import CountryFilter from "@/components/CountryFilter"
import CategoryFilter from "@/components/CategoryFilter"

// 🌟 1. 核心数据获取组件
async function VideoDataFetcher({ searchParamsPromise }: { searchParamsPromise: Promise<any> }) {
  const resolvedParams = await searchParamsPromise
  const sortBy = resolvedParams.sort || "latest"
  const country = resolvedParams.country || ""
  const category = resolvedParams.category || ""
  const page = parseInt(resolvedParams.page || "1")
  
  const session = await auth()
  const isAdmin = session?.user?.email === "test@test.com"
  const PAGE_SIZE = 9

  // 处理“最近观看”
  if (sortBy === "history") {
    if (!session?.user?.id) {
      return <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100"><p className="text-gray-500">请先登录查看最近观看</p><Link href="/login" className="mt-4 inline-block text-blue-600 hover:underline">去登录</Link></div>
    }

    const totalHistory = await prisma.watchHistory.count({ where: { userId: session.user.id } })
    const history = await prisma.watchHistory.findMany({
      where: { userId: session.user.id },
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
      orderBy: { watchedAt: 'desc' },
      include: { video: true }
    })

    if (history.length === 0) {
      return <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100"><p className="text-gray-500">你还没有观看过任何视频</p></div>
    }

    const historyVideos = history.map(h => h.video)
    return (
      <div>
        <VideoListWithCheckbox videos={historyVideos} isAdmin={isAdmin} currentPage={page} sortBy={sortBy} />
        <Pagination totalItems={totalHistory} currentPage={page} sortBy={sortBy} country={country} category={category} />
      </div>
    )
  }

  // 处理普通视频列表
  let orderBy: any = { createdAt: 'desc' }
  if (sortBy === "popular") orderBy = { favorites: { _count: 'desc' } }
  else if (sortBy === "duration") orderBy = { duration: 'desc' }
  else if (sortBy === "likes") orderBy = { likes: { _count: 'desc' } }
  else if (sortBy === "views") orderBy = { views: 'desc' }

  const whereCondition = { isPublished: true, ...(country ? { country } : {}), ...(category ? { category } : {}) }
  const totalVideos = await prisma.video.count({ where: whereCondition })
  const videos = await prisma.video.findMany({
    where: whereCondition,
    take: PAGE_SIZE,
    skip: (page - 1) * PAGE_SIZE,
    orderBy: orderBy
  })

  return (
    <div>
      <VideoListWithCheckbox videos={videos} isAdmin={isAdmin} currentPage={page} sortBy={sortBy} />
      <Pagination totalItems={totalVideos} currentPage={page} sortBy={sortBy} country={country} category={category} />
    </div>
  )
}

// 🌟 2. 分页组件
function Pagination({ 
  totalItems, currentPage, sortBy, country, category 
}: { 
  totalItems: number, currentPage: number, sortBy: string, country: string, category: string 
}) {
  const PAGE_SIZE = 9
  const totalPages = Math.ceil(totalItems / PAGE_SIZE)
  if (totalPages <= 1) return null

  const getPageUrl = (pageNum: number) => {
    let url = `/?sort=${sortBy}&page=${pageNum}`
    if (country) url += `&country=${country}`
    if (category) url += `&category=${category}`
    return url
  }

  return (
    <div className="flex justify-center items-center gap-4 mt-10">
      {currentPage > 1 ? (
        <Link href={getPageUrl(currentPage - 1)} className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition">上一页</Link>
      ) : (
        <button disabled className="px-4 py-2 rounded-lg border border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed">上一页</button>
      )}
      <span className="text-sm text-gray-600">第 {currentPage} 页 / 共 {totalPages} 页</span>
      {currentPage < totalPages ? (
        <Link href={getPageUrl(currentPage + 1)} className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition">下一页</Link>
      ) : (
        <button disabled className="px-4 py-2 rounded-lg border border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed">下一页</button>
      )}
    </div>
  )
}

// 🌟 3. 标签栏组件（也就是报错找不到的这个）
async function HomeTabs({ searchParamsPromise }: { searchParamsPromise: Promise<any> }) {
  const resolvedParams = await searchParamsPromise
  const sortBy = resolvedParams.sort || "latest"
  const currentCountry = resolvedParams.country || ""
  const currentCategory = resolvedParams.category || ""

  const getTabUrl = (newSort: string) => {
    let url = `/?sort=${newSort}`
    if (currentCountry) url += `&country=${currentCountry}`
    if (currentCategory) url += `&category=${currentCategory}`
    return url
  }

  return (
    <div className="flex items-center gap-2 sm:gap-3 mb-6 overflow-x-auto pb-2">
      <Link href={getTabUrl("history")} className={`px-3 sm:px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition ${sortBy === "history" ? "bg-gray-900 text-white" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-200"}`}>🕒 最近观看</Link>
      <div className="w-px h-6 bg-gray-300 mx-1"></div>
      <Link href={getTabUrl("latest")} className={`px-3 sm:px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition ${sortBy === "latest" ? "bg-gray-900 text-white" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-200"}`}>最新发布</Link>
      <Link href={getTabUrl("popular")} className={`px-3 sm:px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition ${sortBy === "popular" ? "bg-gray-900 text-white" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-200"}`}>最多人收藏</Link>
      <Link href={getTabUrl("duration")} className={`px-3 sm:px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition ${sortBy === "duration" ? "bg-gray-900 text-white" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-200"}`}>时长最长</Link>
      <Link href={getTabUrl("likes")} className={`px-3 sm:px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition ${sortBy === "likes" ? "bg-gray-900 text-white" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-200"}`}>最多人点赞</Link>
      <Link href={getTabUrl("views")} className={`px-3 sm:px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition ${sortBy === "views" ? "bg-gray-900 text-white" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-200"}`}>最多人观看</Link>
      <div className="w-px h-6 bg-gray-300 mx-1"></div>
      <CategoryFilter currentCategory={currentCategory} currentSort={sortBy} />
      <CountryFilter currentCountry={currentCountry} currentSort={sortBy} />
    </div>
  )
}

// 🌟 4. 主页面布局
export default function Home({ searchParams }: { searchParams: Promise<any> }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <main className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
        <Suspense fallback={<div className="text-center py-10">加载筛选器...</div>}>
          <HomeTabs searchParamsPromise={searchParams} />
        </Suspense>
        
        <Suspense fallback={<div className="text-center py-20 text-gray-500">正在加载视频列表...</div>}>
          <VideoDataFetcher searchParamsPromise={searchParams} />
        </Suspense>
      </main>
    </div>
  )
}