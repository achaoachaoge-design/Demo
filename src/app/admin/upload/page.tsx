"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function AdminUploadPage() {
  const router = useRouter()

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [thumbnail, setThumbnail] = useState("")
  const [country, setCountry] = useState("")
  const [category, setCategory] = useState("")
  const [duration, setDuration] = useState("") // 批量上传时，这个时长仅作为参考，实际后端会重新获取

  // 🌟 批量文件状态
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [message, setMessage] = useState("")

  // 🌟 选择多个文件时触发（抓取第一个文件的时长和封面作为预览）
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || [])
    if (selectedFiles.length === 0) return

    setFiles(selectedFiles)

    // 自动抓取标题：如果只选了一个文件，用它的文件名；如果选了多个，留空让用户自己看
    if (selectedFiles.length === 1 && !title) {
      setTitle(selectedFiles[0].name.replace(/\.[^/.]+$/, ""))
    }

    // 用第一个文件来生成封面和读取时长
    const firstFile = selectedFiles[0]
    const video = document.createElement("video")
    video.preload = "metadata"
    video.src = URL.createObjectURL(firstFile)

    video.onloadedmetadata = () => {
      const videoDuration = Math.round(video.duration)
      setDuration(videoDuration.toString())
      video.currentTime = 0.1
    }

    video.onseeked = () => {
      const canvas = document.createElement("canvas")
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext("2d")

      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
        const dataUrl = canvas.toDataURL("image/jpeg", 0.8)
        setThumbnail(dataUrl)
      }
      URL.revokeObjectURL(video.src)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (files.length === 0) {
      setMessage("请至少选择一个视频文件")
      return
    }

    setLoading(true)
    setMessage("")
    setUploadProgress(0)

    let successCount = 0
    let failCount = 0

    // 🌟 循环处理每一个文件
    for (let i = 0; i < files.length; i++) {
      const file = files[i]

      // 如果是批量上传，标题自动使用各自的文件名（因为用户只填了一个统一的标题框）
      const autoTitle = files.length > 1
        ? file.name.replace(/\.[^/.]+$/, "")
        : (title || file.name.replace(/\.[^/.]+$/, ""))

      const formData = new FormData()
      formData.append("video", file)
      formData.append("title", autoTitle)
      formData.append("description", description)
      formData.append("thumbnail", thumbnail) // 如果是多选，统一使用第一个文件的封面，或者你可以留空让它用默认图
      formData.append("country", country)
      formData.append("category", category)

      // 批量上传时，自动重新读取每个文件的真实时长（因为用户填的那个时长只适用于第一个）
      const currentDuration = await getVideoDuration(file)
      formData.append("duration", currentDuration.toString())

      try {
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        })

        if (res.ok) {
          successCount++
        } else {
          failCount++
        }
      } catch (err) {
        failCount++
      }

      setUploadProgress(Math.round(((i + 1) / files.length) * 100))
    }

    setLoading(false)

    if (failCount === 0) {
      setMessage(`✅ 成功批量上传 ${successCount} 个视频！`)
      setFiles([])
      setThumbnail("")
      setDescription("")
      setCountry("")
      setCategory("")
      setTitle("")
      setDuration("")
      router.refresh()
    } else {
      setMessage(`⚠️ 上传完成：成功 ${successCount} 个，失败 ${failCount} 个。`)
    }
  }

  // 🌟 工具函数：读取视频时长
  const getVideoDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
      const video = document.createElement("video")
      video.preload = "metadata"
      video.src = URL.createObjectURL(file)
      video.onloadedmetadata = () => {
        const duration = Math.round(video.duration)
        URL.revokeObjectURL(video.src)
        resolve(duration)
      }
      video.onerror = () => resolve(0)
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8 flex justify-center items-center">
      <div className="w-full max-w-2xl bg-white p-8 rounded-xl shadow-lg">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">📤 管理员：上传新视频</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">视频标题</label>
            {/* 🌟 核心：删掉 required，标题为空时由提交逻辑自动用文件名兜底 */}
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              placeholder="单传时自动填入，批量上传时自动使用各文件名"
            />
            {files.length > 1 && <p className="text-xs text-blue-500 mt-1">当前选择了 {files.length} 个文件，将自动以文件名作为各自的标题。</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">视频简介</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" placeholder="视频的简单描述..." rows={2} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">视频分类</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none">
                <option value="">请选择分类</option>
                <option value="科技">科技</option>
                <option value="娱乐">娱乐</option>
                <option value="体育">体育</option>
                <option value="音乐">音乐</option>
                <option value="纪录片">纪录片</option>
                <option value="生活">生活</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">国籍标签</label>
              <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" placeholder="例如：中国" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">视频时长 (秒)</label>
            <input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" placeholder="选择第一个文件后自动获取" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">封面图片 (自动生成，可手动修改链接)</label>
            <input type="text" value={thumbnail} onChange={(e) => setThumbnail(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none" placeholder="自动生成或粘贴图片链接" />
            {thumbnail && (
              <div className="mt-2">
                <p className="text-xs text-gray-500 mb-1">封面预览：</p>
                <img src={thumbnail} alt="封面预览" className="w-32 aspect-video object-cover rounded-md border shadow-sm" />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">选择视频文件（可多选）</label>
            <input
              type="file"
              accept="video/mp4,video/webm"
              required
              multiple // 🌟 开启批量上传
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {files.length > 0 && (
              <p className="mt-2 text-sm text-blue-600 font-medium">已选择 {files.length} 个视频文件</p>
            )}
          </div>

          {loading && (
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
            </div>
          )}

          {message && (
            <div className={`text-sm text-center p-2 rounded ${message.includes("成功") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
              {message}
            </div>
          )}

          <div className="flex gap-4 pt-2">
            <button type="submit" disabled={loading} className="flex-1 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition disabled:opacity-50">
              {loading ? `上传中 (${uploadProgress}%)...` : "批量发布视频"}
            </button>
            <button type="button" onClick={() => router.push("/")} className="flex-1 rounded-md bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300 transition">
              取消发布
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}