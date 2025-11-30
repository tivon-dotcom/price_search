import React, { useState, useEffect } from 'react'
import { Search, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { searchProducts } from '@/api/products'
import { useStore } from '@/store'
import { formatPrice, formatPercentage, formatUSD } from '@/utils/calculations'
import { PriceComparison } from '@/types'

export default function QueryPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const { searchResults, loading, error } = useStore()
  const { setSearchResults, setLoading, setError } = useStore()

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchTerm.trim()) return

    setLoading(true)
    setError(null)

    try {
      const results = await searchProducts(searchTerm)
      setSearchResults(results)
    } catch (err) {
      setError('搜索失败，请重试')
      console.error('搜索错误:', err)
    } finally {
      setLoading(false)
    }
  }

  // 实时模糊查询（300ms防抖）
  useEffect(() => {
    const term = searchTerm.trim()
    if (!term) {
      setSearchResults([])
      setError(null)
      return
    }
    setLoading(true)
    const timer = setTimeout(async () => {
      try {
        const results = await searchProducts(term)
        setSearchResults(results)
      } catch (err) {
        setError('搜索失败，请重试')
        console.error('搜索错误:', err)
      } finally {
        setLoading(false)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [searchTerm])

  const getChangeIcon = (percentage: number) => {
    if (percentage > 0) return <TrendingUp className="w-4 h-4 text-red-500" />
    if (percentage < 0) return <TrendingDown className="w-4 h-4 text-green-500" />
    return <Minus className="w-4 h-4 text-gray-500" />
  }

  const getChangeColor = (percentage: number) => {
    if (percentage > 0) return 'text-red-500'
    if (percentage < 0) return 'text-green-500'
    return 'text-gray-500'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-900">价格查询系统</h1>
            <nav className="flex space-x-4">
              <a href="/" className="text-blue-600 hover:text-blue-800 font-medium">
                产品查询
              </a>
              <a href="/admin/login" className="text-gray-600 hover:text-gray-800">
                管理员登录
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Search Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">产品搜索</h2>
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="输入产品型号，支持%通配符"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              {loading ? '搜索中...' : '搜索'}
            </button>
          </form>
          <p className="text-sm text-gray-500 mt-2">
            提示：使用 % 作为通配符，例如：ABC% 将匹配所有以ABC开头的型号
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Results */}
        {searchResults.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                搜索结果 ({searchResults.length} 条)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      型号
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      年份
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      大客户价
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      代理商价
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      控制价
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      面价
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      涨跌幅
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {searchResults.map((result, index) => (
                    <React.Fragment key={index}>
                      {/* 2026年在上，字体加粗 */}
                      <tr className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900" rowSpan={3}>
                          {result.model}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">2026</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                          {result.price2026 ? formatPrice(result.price2026.major_customer_price) : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                          {result.price2026 ? formatPrice(result.price2026.agent_price) : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                          {result.price2026 ? formatPrice(result.price2026.control_price) : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                          {result.price2026 ? formatPrice(result.price2026.list_price) : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex items-center gap-1">
                            {getChangeIcon(result.changes.major_customer_price)}
                            <span className={getChangeColor(result.changes.major_customer_price)}>
                              {formatPercentage(result.changes.major_customer_price)}
                            </span>
                          </div>
                        </td>
                      </tr>
                      {/* 2025年在下，字体减淡 */}
                      <tr className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">2025</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {result.price2025 ? formatPrice(result.price2025.major_customer_price) : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {result.price2025 ? formatPrice(result.price2025.agent_price) : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {result.price2025 ? formatPrice(result.price2025.control_price) : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {result.price2025 ? formatPrice(result.price2025.list_price) : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">-</td>
                      </tr>
                      {/* 详情行：美元单价 / 起订量 / 包装单位 / 描述（优先显示2026，无则2025） */}
                      <tr className="bg-gray-50">
                        <td className="px-6 py-3 whitespace-nowrap text-xs text-gray-600">详细</td>
                        <td className="px-6 py-3 whitespace-nowrap text-xs text-gray-700">
                          美元单价：{result.price2026?.usd_price != null ? formatUSD(result.price2026.usd_price) : (result.price2025?.usd_price != null ? formatUSD(result.price2025.usd_price) : '-')}
                        </td>
                        <td className={`px-6 py-3 whitespace-nowrap text-xs ${((result.price2026?.min_quantity ?? result.price2025?.min_quantity ?? 0) > 1) ? 'text-red-600 font-semibold' : 'text-gray-700'}`}>
                          起订量：{result.price2026?.min_quantity ?? result.price2025?.min_quantity ?? '-'}
                        </td>
                        <td className="px-6 py-3 whitespace-nowrap text-xs text-gray-700">
                          包装单位：{result.price2026?.package_unit ?? result.price2025?.package_unit ?? '-'}
                        </td>
                        <td className="px-6 py-3 text-xs text-gray-700" colSpan={2}>
                          描述：{result.price2026?.description ?? result.price2025?.description ?? '-'}
                        </td>
                      </tr>
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* No Results */}
        {searchResults.length === 0 && !loading && searchTerm && (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <p className="text-gray-500">未找到相关产品，请尝试其他搜索条件</p>
          </div>
        )}
      </div>
    </div>
  )
}
