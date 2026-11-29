"use client"

export default function BlockedBackButton() {
  return (
    <button 
      onClick={() => window.location.href = "/"} 
      className="rounded-lg bg-gray-700 px-8 py-3 font-semibold text-white hover:bg-gray-600 transition"
    >
      返回主页
    </button>
  )
}