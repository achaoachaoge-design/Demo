"use client"

import { useState, useEffect } from "react"
import Link from "next/link"

type User = {
  id: string
  email: string
  contact: string | null
  isBlocked: boolean
  isAdmin: boolean
  lastLoginAt: string | null
  createdAt: string
  subscription: {
    status: string
    currentPeriodEnd: string | null
  } | null
}

type SortConfig = {
  key: string
  direction: "asc" | "desc"
} | null

export default function AdminMembersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  
  const [sortConfig, setSortConfig] = useState<SortConfig>(null)

  const [giftUserId, setGiftUserId] = useState<string | null>(null)
  const [giftDays, setGiftDays] = useState("30") 

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/members")
      const data = await res.json()
      if (res.ok) setUsers(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleSort = (key: string) => {
    let direction: "asc" | "desc" = "asc"
    if (sortConfig && sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc"
    }
    setSortConfig({ key, direction })
  }

  const sortedUsers = [...users].sort((a, b) => {
    if (!sortConfig) return 0
    let aValue: any = ""
    let bValue: any = ""
    switch (sortConfig.key) {
      case "email":
        aValue = a.email.toLowerCase()
        bValue = b.email.toLowerCase()
        break
      case "createdAt":
        aValue = new Date(a.createdAt).getTime()
        bValue = new Date(b.createdAt).getTime()
        break
      case "status":
        aValue = a.subscription?.status === "active" ? 1 : 0
        bValue = b.subscription?.status === "active" ? 1 : 0
        break
      case "expire":
        aValue = a.subscription?.currentPeriodEnd ? new Date(a.subscription.currentPeriodEnd).getTime() : 0
        bValue = b.subscription?.currentPeriodEnd ? new Date(b.subscription.currentPeriodEnd).getTime() : 0
        break
      case "lastLogin":
        aValue = a.lastLoginAt ? new Date(a.lastLoginAt).getTime() : 0
        bValue = b.lastLoginAt ? new Date(b.lastLoginAt).getTime() : 0
        break
      // 🌟 新增：管理身份的排序逻辑（按权重排：超管 > 副管 > 普通用户）
      case "role":
        const getRoleWeight = (user: User) => {
          if (user.email === "test@test.com") return 3 // 超级管理员
          if (user.isAdmin) return 2 // 副管理员
          return 1 // 普通用户
        }
        aValue = getRoleWeight(a)
        bValue = getRoleWeight(b)
        break
      default:
        return 0
    }
    if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1
    if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1
    return 0
  })

  const handleBlockToggle = async (id: string, currentStatus: boolean) => {
    const actionText = currentStatus ? "解除封锁" : "封锁"
    if (!confirm(`确定要${actionText}该用户吗？`)) return
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: currentStatus ? "unblock" : "block" }),
      })
      if (res.ok) {
        setUsers(users.map(u => u.id === id ? { ...u, isBlocked: !currentStatus } : u))
      }
    } catch (err) {
      alert("操作失败")
    }
  }

  const handleSetAdmin = async (id: string, currentStatus: boolean) => {
    const actionText = currentStatus ? "撤销副管理员权限" : "提升为副管理员"
    if (!confirm(`确定要${actionText}吗？`)) return

    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          id, 
          action: currentStatus ? "remove-admin" : "set-admin" 
        }),
      })

      if (res.ok) {
        setUsers(users.map(u => 
          u.id === id ? { ...u, isAdmin: !currentStatus } : u
        ))
      } else {
        alert("操作失败")
      }
    } catch (err) {
      alert("网络错误")
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("⚠️ 警告：确定要彻底删除该用户吗？此操作不可恢复！")) return
    try {
      const res = await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" })
      if (res.ok) {
        setUsers(users.filter(u => u.id !== id))
      } else {
        alert("删除失败")
      }
    } catch (err) {
      alert("网络错误")
    }
  }

  const handleGift = async () => {
    if (!giftUserId || !giftDays || isNaN(Number(giftDays))) {
      alert("请输入有效的天数")
      return
    }
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: giftUserId, action: "gift", days: Number(giftDays) }),
      })
      if (res.ok) {
        alert(`🎉 成功赠送 ${giftDays} 天 VIP！`)
        setGiftUserId(null)
        fetchUsers()
      } else {
        alert("赠送失败")
      }
    } catch (err) {
      alert("网络错误")
    }
  }

  const filteredUsers = sortedUsers.filter((user) => {
    const searchLower = searchTerm.toLowerCase()
    return (
      user.email.toLowerCase().includes(searchLower) ||
      (user.contact && user.contact.toLowerCase().includes(searchLower))
    )
  })

  if (loading) return <div className="p-8 text-center">加载中...</div>

  const totalUsers = users.length
  const activeMembers = users.filter(u => u.subscription?.status === "active")
  const adminTeam = users.filter(u => u.isAdmin || u.email === "test@test.com")

  const renderSortIcon = (key: string) => {
    if (sortConfig?.key !== key) return <span className="text-gray-300 ml-1">↕</span>
    return sortConfig.direction === "asc" 
      ? <span className="text-blue-600 ml-1">↑</span> 
      : <span className="text-blue-600 ml-1">↓</span>
  }

  return (
    <div className="mx-auto max-w-7xl p-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">👥 会员管理中心</h1>
        <Link href="/" className="text-sm text-blue-600 hover:underline">← 返回首页</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">总注册用户</p>
          <p className="text-3xl font-bold text-gray-900">{totalUsers} 人</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">有效 VIP 会员</p>
          <p className="text-3xl font-bold text-green-600">{activeMembers.length} 人</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">管理团队 (含超管)</p>
          <p className="text-3xl font-bold text-blue-600">{adminTeam.length} 人</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">预计月收入 (按 $9.99 算)</p>
          <p className="text-3xl font-bold text-orange-600">${(activeMembers.length * 9.99).toFixed(2)}</p>
        </div>
      </div>

      <div className="mb-4 relative max-w-md">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="搜索用户名或邮箱/手机号..."
          className="block w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-10 text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1300px]">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-sm text-gray-600">
              <th className="p-4 font-medium cursor-pointer hover:text-blue-600 select-none" onClick={() => handleSort("email")}>
                用户名 {renderSortIcon("email")}
              </th>
              <th className="p-4 font-medium">联系方式</th>
              <th className="p-4 font-medium cursor-pointer hover:text-blue-600 select-none" onClick={() => handleSort("createdAt")}>
                注册时间 {renderSortIcon("createdAt")}
              </th>
              <th className="p-4 font-medium cursor-pointer hover:text-blue-600 select-none" onClick={() => handleSort("status")}>
                会员状态 {renderSortIcon("status")}
              </th>
              <th className="p-4 font-medium cursor-pointer hover:text-blue-600 select-none" onClick={() => handleSort("expire")}>
                到期时间 {renderSortIcon("expire")}
              </th>
              <th className="p-4 font-medium cursor-pointer hover:text-blue-600 select-none" onClick={() => handleSort("lastLogin")}>
                最后上线 {renderSortIcon("lastLogin")}
              </th>
              {/* 🌟 新增：管理身份表头，支持排序 */}
              <th className="p-4 font-medium cursor-pointer hover:text-blue-600 select-none text-center" onClick={() => handleSort("role")}>
                管理身份 {renderSortIcon("role")}
              </th>
              <th className="p-4 font-medium text-center">操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-10 text-center text-gray-500">
                  没有找到匹配的用户
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id} className={`border-b border-gray-50 hover:bg-gray-50/50 transition ${user.isBlocked ? "bg-red-50/30" : ""}`}>
                  <td className="p-4 font-semibold text-gray-800 flex items-center gap-2">
                    {user.email}
                    {user.isBlocked && (
                      <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded border border-red-200">已封锁</span>
                    )}
                  </td>
                  <td className="p-4 text-sm text-gray-600">{user.contact || "未填写"}</td>
                  <td className="p-4 text-sm text-gray-500">
                    {new Date(user.createdAt).toLocaleDateString("zh-CN")}
                  </td>
                  <td className="p-4">
                    {user.subscription?.status === "active" ? (
                      <span className="text-xs px-2 py-1 rounded-full bg-green-50 text-green-600 border border-green-200">VIP 会员</span>
                    ) : (
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-500 border border-gray-200">普通用户</span>
                    )}
                  </td>
                  <td className="p-4 text-sm text-gray-500">
                    {user.subscription?.currentPeriodEnd 
                      ? new Date(user.subscription.currentPeriodEnd).toLocaleDateString("zh-CN")
                      : "-"}
                  </td>
                  <td className="p-4 text-sm text-gray-500">
                    {user.lastLoginAt 
                      ? new Date(user.lastLoginAt).toLocaleString("zh-CN", {
                          year: 'numeric', month: '2-digit', day: '2-digit',
                          hour: '2-digit', minute: '2-digit'
                        })
                      : "从未登录"}
                  </td>

                  {/* 🌟 新增：管理身份展示 */}
                  <td className="p-4 text-center">
                    {user.email === "test@test.com" ? (
                      <span className="text-xs px-2 py-1 rounded-full bg-purple-50 text-purple-600 border border-purple-200">超级管理员</span>
                    ) : user.isAdmin ? (
                      <span className="text-xs px-2 py-1 rounded-full bg-blue-50 text-blue-600 border border-blue-200">副管理员</span>
                    ) : (
                      <span className="text-xs text-gray-400">普通用户</span>
                    )}
                  </td>

                  <td className="p-4">
                    <div className="flex items-center justify-center gap-2">
                      {user.subscription?.status !== "active" ? (
                        <button
                          onClick={() => setGiftUserId(user.id)}
                          className="w-[76px] flex items-center justify-center gap-1 text-xs font-medium text-purple-600 py-1.5 rounded border border-purple-200 hover:bg-purple-50 transition"
                        >
                          🎁 赠送
                        </button>
                      ) : (
                        <div className="w-[76px]"></div>
                      )}

                      {user.email !== "test@test.com" ? (
                        <>
                          <button
                            onClick={() => handleSetAdmin(user.id, user.isAdmin)}
                            className={`w-[76px] flex items-center justify-center gap-1 text-xs font-medium py-1.5 rounded border transition ${
                              user.isAdmin 
                                ? "text-red-600 border-red-200 hover:bg-red-50"
                                : "text-blue-600 border-blue-200 hover:bg-blue-50"
                            }`}
                          >
                            {user.isAdmin ? "👑 撤销" : "⭐ 升管"}
                          </button>

                          <button
                            onClick={() => handleBlockToggle(user.id, user.isBlocked)}
                            className={`w-[76px] flex items-center justify-center gap-1 text-xs font-medium py-1.5 rounded border transition ${
                              user.isBlocked 
                                ? "text-green-600 border-green-200 hover:bg-green-50" 
                                : "text-orange-500 border-orange-200 hover:bg-orange-50"
                            }`}
                          >
                            {user.isBlocked ? "🔓 解除" : "🔒 封锁"}
                          </button>
                          
                          <button
                            onClick={() => handleDelete(user.id)}
                            className="w-[76px] flex items-center justify-center gap-1 text-xs font-medium text-red-500 py-1.5 rounded border border-red-200 hover:bg-red-50 transition"
                          >
                            🗑️ 删除
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="w-[76px]"></div>
                          <div className="w-[76px]"></div>
                          <div className="w-[76px]"></div>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {giftUserId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-white rounded-xl shadow-2xl p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">🎁 赠送 VIP 会员</h3>
            <p className="text-sm text-gray-500 mb-4">请为该用户设置赠送的天数。</p>
            
            <label className="block text-sm font-medium text-gray-700 mb-1">赠送天数</label>
            <input
              type="number"
              value={giftDays}
              onChange={(e) => setGiftDays(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none mb-6"
              min="1"
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setGiftUserId(null)}
                className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 transition"
              >
                取消
              </button>
              <button
                onClick={handleGift}
                className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 transition"
              >
                确认赠送
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}