"use client"

import { useState, useRef, useEffect } from "react"

const COUNTRIES = ["中国", "日本", "韩国", "泰国", "菲律宾", "印尼", "越南", "美国"]

export default function CountryFilter({ currentCountry, currentSort }: { currentCountry: string, currentSort: string }) {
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

  // 🌟 核心修改：跳转时同时保留分类和国籍
  const handleSelect = (country: string) => {
    let url = `/?sort=${currentSort}`
    
    // 从当前 URL 读取现有的分类参数
    const params = new URLSearchParams(window.location.search)
    const currentCategory = params.get("category") || ""
    
    if (currentCategory) url += `&category=${currentCategory}`
    if (country !== "全部") url += `&country=${country}`
    
    window.location.href = url // 强制跳转刷新
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1 px-4 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition cursor-pointer ${
          currentCountry ? "bg-blue-600 text-white" : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-200"
        }`}
      >
        🌍 {currentCountry || "国籍筛选"}
        <svg className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-2 w-40 rounded-md border border-gray-200 bg-white py-1 shadow-xl z-[999]">
          <button
            onClick={() => handleSelect("全部")}
            className={`flex w-full items-center px-4 py-2 text-sm text-left hover:bg-gray-100 ${!currentCountry ? 'text-blue-600 font-bold' : 'text-gray-700'}`}
          >
            全部国籍
          </button>
          <div className="my-1 border-t border-gray-100"></div>
          {COUNTRIES.map((country) => (
            <button
              key={country}
              onClick={() => handleSelect(country)}
              className={`flex w-full items-center px-4 py-2 text-sm text-left hover:bg-gray-100 ${currentCountry === country ? 'text-blue-600 font-bold bg-blue-50' : 'text-gray-700'}`}
            >
              {country}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}