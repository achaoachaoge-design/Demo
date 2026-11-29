"use client"

export default function CloseButton() {
  const handleClose = () => {
    // 暴力解法：直接替换当前地址，强制浏览器重新加载整个页面
    // 这样无论视频有没有在后台跑，都会被彻底销毁
    window.location.replace("/")
  }

  return (
    <button
      onClick={handleClose}
      className="flex items-center gap-1 text-sm text-gray-400 hover:text-white transition bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-full"
    >
      ✕ 关闭
    </button>
  )
}