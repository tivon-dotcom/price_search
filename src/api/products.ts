import { supabase } from '@/lib/supabase'
import { Product, PriceComparison } from '@/types'
import { processPriceComparison } from '@/utils/calculations'

export async function searchProducts(model: string, limit: number = 20): Promise<PriceComparison[]> {
  try {
    const trimmed = model.trim()
    const hasWildcard = /[%_]/.test(trimmed)
    const pattern = hasWildcard ? trimmed : `%${trimmed}%`

    // 搜索2025年数据
    const { data: data2025, error: error2025 } = await supabase
      .from('products')
      .select('*')
      .ilike('model', pattern)
      .eq('year', '2025')
      .limit(limit)

    if (error2025) throw error2025

    // 搜索2026年数据
    const { data: data2026, error: error2026 } = await supabase
      .from('products')
      .select('*')
      .ilike('model', pattern)
      .eq('year', '2026')
      .limit(limit)

    if (error2026) throw error2026

    const combined = processPriceComparison(data2025 || [], data2026 || [])
    return combined.slice(0, limit)
  } catch (error) {
    console.error('搜索产品失败:', error)
    throw error
  }
}

export async function getProducts(limit: number = 100): Promise<Product[]> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('获取产品列表失败:', error)
    throw error
  }
}

export async function updateProduct(id: string, product: Partial<Product>): Promise<void> {
  try {
    const { error } = await supabase
      .from('products')
      .update({
        ...product,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)

    if (error) throw error
  } catch (error) {
    console.error('更新产品失败:', error)
    throw error
  }
}

export async function deleteProduct(id: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)

    if (error) throw error
  } catch (error) {
    console.error('删除产品失败:', error)
    throw error
  }
}

export async function deleteProducts(ids: string[]): Promise<void> {
  if (!ids || ids.length === 0) return
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .in('id', ids)

    if (error) throw error
  } catch (error) {
    console.error('批量删除产品失败:', error)
    throw error
  }
}

export async function uploadProducts(products: Omit<Product, 'id' | 'created_at' | 'updated_at'>[]): Promise<void> {
  try {
    const { error } = await supabase
      .from('products')
      .insert(products)

    if (error) throw error
  } catch (error) {
    console.error('批量上传产品失败:', error)
    throw error
  }
}
