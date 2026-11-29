"use client"

import Link from "next/link"

export default function BackHomeButtonTop() {
  return (
    <Link
      href="/"
      className="flex items-center gap-1 text-sm text-gray-300 hover:text-white transition bg-gray-800/80 hover:bg-gray-700 px-3 py-1.5 rounded-full backdrop-blur-sm"
    >
      🏠 返回主页
    </Link>
  )
}