"use client"

import { useState, useRef, useEffect } from "react"

const CATEGORIES = ["科技", "娱乐", "体育", "音乐", "纪录片", "生活"]

export default function CategoryFilter({ currentCategory, currentSort }: { currentCategory: string, currentSort: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // 点击外部关闭下拉框
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSelect = (category: string) => {
    let url = `/?sort=${currentSort}`
    if (category !== "全部分类") {
      url += `&category=${category}`
    }
    // 注意这里需要保留原来的 country 参数（如果有的话）
    // 但为了简单，这里先只处理分类。如果需要同时支持，可以再改。
    window.location.href = url 
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1 px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition cursor-pointer ${
          currentCategory ? "bg-blue-600 text-white" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-200"
        }`}
      >
        📂 {currentCategory || "分类筛选"}
        <svg className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-2 w-40 rounded-md border border-gray-200 bg-white py-1 shadow-xl z-[999]">
          <button
            onClick={() => handleSelect("全部分类")}
            className={`flex w-full items-center px-4 py-2 text-sm text-left hover:bg-gray-100 ${!currentCategory ? 'text-blue-600 font-bold' : 'text-gray-700'}`}
          >
            全部分类
          </button>
          <div className="my-1 border-t border-gray-100"></div>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => handleSelect(cat)}
              className={`flex w-full items-center px-4 py-2 text-sm text-left hover:bg-gray-100 ${currentCategory === cat ? 'text-blue-600 font-bold bg-blue-50' : 'text-gray-700'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}