import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, Search, Edit, Trash2, LogOut, Download, Plus, CheckSquare } from 'lucide-react'
import { getProducts, updateProduct, deleteProduct, deleteProducts, uploadProducts } from '@/api/products'
import { adminLogout } from '@/api/auth'
import { useStore } from '@/store'
import { Product } from '@/types'
import { parseExcelFile, convertToProducts, validateExcelData } from '@/utils/excel'

export default function AdminDashboard() {
  const [products, setProducts] = useState<Product[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedYear, setSelectedYear] = useState<'2025' | '2026'>('2025')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [selectAll, setSelectAll] = useState(false)
  const navigate = useNavigate()
  const { isAuthenticated } = useStore()

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/admin/login')
      return
    }
    loadProducts()
  }, [isAuthenticated])

  const loadProducts = async () => {
    try {
      setLoading(true)
      const data = await getProducts()
      setProducts(data)
    } catch (err) {
      setError('加载产品数据失败')
      console.error('加载产品数据失败:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setSuccess('')
      setError('')
    }
  }

  const handleFileUpload = async () => {
    if (!selectedFile) return

    try {
      setLoading(true)
      setError('')
      setSuccess('')

      // 解析Excel文件
      const rows = await parseExcelFile(selectedFile)
      
      // 验证数据
      const validation = validateExcelData(rows)
      if (!validation.valid) {
        setError(`数据验证失败: ${validation.errors.join(', ')}`)
        return
      }

      // 转换为产品数据
      const productsData = convertToProducts(rows, selectedYear)
      
      // 上传到数据库
      await uploadProducts(productsData)
      
      setSuccess(`成功上传 ${productsData.length} 条产品数据`)
      setSelectedFile(null)
      loadProducts()
    } catch (err) {
      setError('文件上传失败')
      console.error('文件上传失败:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个产品吗？')) return

    try {
      await deleteProduct(id)
      setSuccess('产品删除成功')
      loadProducts()
    } catch (err) {
      setError('删除产品失败')
      console.error('删除产品失败:', err)
    }
  }

  const handleEdit = (product: Product) => {
    setEditingProduct({ ...product })
  }

  const handleSaveEdit = async () => {
    if (!editingProduct) return

    try {
      await updateProduct(editingProduct.id, editingProduct)
      setSuccess('产品更新成功')
      setEditingProduct(null)
      loadProducts()
    } catch (err) {
      setError('更新产品失败')
      console.error('更新产品失败:', err)
    }
  }

  const handleLogout = async () => {
    try {
      await adminLogout()
      navigate('/admin/login')
    } catch (err) {
      console.error('登出失败:', err)
    }
  }

  const filteredProducts = products.filter(product => 
    product.model.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // selection helpers
  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedIds([])
      setSelectAll(false)
    } else {
      const allIds = filteredProducts.map(p => p.id)
      setSelectedIds(allIds)
      setSelectAll(true)
    }
  }

  const toggleRow = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  useEffect(() => {
    const allSelected = filteredProducts.length > 0 && filteredProducts.every(p => selectedIds.includes(p.id))
    setSelectAll(allSelected)
  }, [filteredProducts, selectedIds])

  const handleBatchDelete = async () => {
    if (selectedIds.length === 0) return
    if (!confirm(`确定要删除选中的 ${selectedIds.length} 条产品吗？`)) return
    try {
      setLoading(true)
      await deleteProducts(selectedIds)
      setSuccess(`已删除 ${selectedIds.length} 条产品`)
      setSelectedIds([])
      await loadProducts()
    } catch (err) {
      setError('批量删除失败')
      console.error('批量删除失败:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-900">管理后台</h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">管理员</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <LogOut className="w-4 h-4" />
                登出
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}
        
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <p className="text-green-800">{success}</p>
          </div>
        )}

        {/* Upload Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">数据上传</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                选择年份
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value as '2025' | '2026')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="2025">2025年</option>
                <option value="2026">2026年</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                选择Excel文件
              </label>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileSelect}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={handleFileUpload}
                disabled={!selectedFile || loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Upload className="w-4 h-4" />
                上传
              </button>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            支持 .xlsx 和 .xls 格式的Excel文件，请确保文件包含正确的列格式
          </p>
        </div>

        {/* Search Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">产品管理</h2>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="搜索产品型号..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                onClick={handleBatchDelete}
                disabled={selectedIds.length === 0 || loading}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                批量删除({selectedIds.length})
              </button>
            </div>
          </div>

          {/* Products Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input type="checkbox" checked={selectAll} onChange={toggleSelectAll} />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    型号
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    年份
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    美元单价
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    起订量
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    包装单位
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    描述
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
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(product.id)}
                        onChange={() => toggleRow(product.id)}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {editingProduct?.id === product.id ? (
                        <input
                          type="text"
                          value={editingProduct.model}
                          onChange={(e) => setEditingProduct({...editingProduct, model: e.target.value})}
                          className="w-full px-2 py-1 border border-gray-300 rounded"
                        />
                      ) : (
                        product.model
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.year}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {editingProduct?.id === product.id ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editingProduct.usd_price}
                          onChange={(e) => setEditingProduct({...editingProduct, usd_price: Number(e.target.value)})}
                          className="w-full px-2 py-1 border border-gray-300 rounded"
                        />
                      ) : (
                        `$${product.usd_price}`
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {editingProduct?.id === product.id ? (
                        <input
                          type="number"
                          value={editingProduct.min_quantity}
                          onChange={(e) => setEditingProduct({...editingProduct, min_quantity: Number(e.target.value)})}
                          className="w-full px-2 py-1 border border-gray-300 rounded"
                        />
                      ) : (
                        product.min_quantity
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {editingProduct?.id === product.id ? (
                        <input
                          type="text"
                          value={editingProduct.package_unit}
                          onChange={(e) => setEditingProduct({...editingProduct, package_unit: e.target.value})}
                          className="w-full px-2 py-1 border border-gray-300 rounded"
                        />
                      ) : (
                        product.package_unit
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 max-w-xs truncate" title={product.description ?? ''}>
                      {editingProduct?.id === product.id ? (
                        <input
                          type="text"
                          value={editingProduct.description ?? ''}
                          onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})}
                          className="w-full px-2 py-1 border border-gray-300 rounded"
                        />
                      ) : (
                        product.description ?? '-'
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {editingProduct?.id === product.id ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editingProduct.major_customer_price}
                          onChange={(e) => setEditingProduct({...editingProduct, major_customer_price: Number(e.target.value)})}
                          className="w-full px-2 py-1 border border-gray-300 rounded"
                        />
                      ) : (
                        `¥${product.major_customer_price}`
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {editingProduct?.id === product.id ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editingProduct.agent_price}
                          onChange={(e) => setEditingProduct({...editingProduct, agent_price: Number(e.target.value)})}
                          className="w-full px-2 py-1 border border-gray-300 rounded"
                        />
                      ) : (
                        `¥${product.agent_price}`
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {editingProduct?.id === product.id ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editingProduct.control_price}
                          onChange={(e) => setEditingProduct({...editingProduct, control_price: Number(e.target.value)})}
                          className="w-full px-2 py-1 border border-gray-300 rounded"
                        />
                      ) : (
                        `¥${product.control_price}`
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {editingProduct?.id === product.id ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editingProduct.list_price}
                          onChange={(e) => setEditingProduct({...editingProduct, list_price: Number(e.target.value)})}
                          className="w-full px-2 py-1 border border-gray-300 rounded"
                        />
                      ) : (
                        `¥${product.list_price}`
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        {editingProduct?.id === product.id ? (
                          <>
                            <button
                              onClick={handleSaveEdit}
                              className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
                            >
                              保存
                            </button>
                            <button
                              onClick={() => setEditingProduct(null)}
                              className="px-3 py-1 text-xs bg-gray-600 text-white rounded hover:bg-gray-700"
                            >
                              取消
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleEdit(product)}
                              className="flex items-center gap-1 px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                            >
                              <Edit className="w-3 h-3" />
                              编辑
                            </button>
                            <button
                              onClick={() => handleDelete(product.id)}
                              className="flex items-center gap-1 px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700"
                            >
                              <Trash2 className="w-3 h-3" />
                              删除
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredProducts.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">没有找到匹配的产品</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
