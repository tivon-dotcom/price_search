import * as XLSX from 'xlsx'
import { Product } from '@/types'

export interface ExcelRow {
  model: string
  usd_price: number
  min_quantity: number
  package_unit: string
  description?: string
  major_customer_price: number
  agent_price: number
  control_price: number
  list_price: number
}

export function parseExcelFile(file: File): Promise<ExcelRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result
        const workbook = XLSX.read(data, { type: 'binary' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet)
        
        const toNumber = (val: any, integer: boolean = false): number => {
          if (val === null || val === undefined) return 0
          if (typeof val === 'number') return integer ? Math.trunc(val) : val
          const s = String(val).trim()
          if (!s) return 0
          const cleaned = s.replace(/[,\s]/g, '').replace(/^[^0-9\-\.]+/, '')
          const num = Number(cleaned)
          if (Number.isNaN(num)) return 0
          return integer ? Math.trunc(num) : num
        }

        const rows: ExcelRow[] = jsonData.map((row: any) => ({
          model: String(row['型号'] ?? row['model'] ?? ''),
          // 支持多种列名：美元单价/美元价格/usd_price/USD Price
          usd_price: toNumber(row['美元单价'] ?? row['美元价格'] ?? row['USD Price'] ?? row['usd_price'] ?? 0),
          // 支持多种列名：起订量/最小订货量/MOQ/min_quantity
          min_quantity: toNumber(row['起订量'] ?? row['最小订货量'] ?? row['MOQ'] ?? row['min_quantity'] ?? 0, true),
          package_unit: String(row['包装单位'] ?? row['包装'] ?? row['package_unit'] ?? ''),
          description: String(row['描述'] ?? row['description'] ?? ''),
          major_customer_price: toNumber(row['大客户价'] ?? row['major_customer_price'] ?? 0),
          agent_price: toNumber(row['代理商价'] ?? row['agent_price'] ?? 0),
          control_price: toNumber(row['控制价'] ?? row['control_price'] ?? 0),
          list_price: toNumber(row['面价'] ?? row['list_price'] ?? 0)
        }))
        
        resolve(rows)
      } catch (error) {
        reject(error)
      }
    }
    
    reader.onerror = () => reject(new Error('文件读取失败'))
    reader.readAsBinaryString(file)
  })
}

export function convertToProducts(rows: ExcelRow[], year: '2025' | '2026'): Omit<Product, 'id' | 'created_at' | 'updated_at'>[] {
  return rows.map(row => ({
    model: row.model,
    usd_price: row.usd_price,
    min_quantity: row.min_quantity,
    package_unit: row.package_unit,
    description: row.description || null,
    major_customer_price: row.major_customer_price,
    agent_price: row.agent_price,
    control_price: row.control_price,
    list_price: row.list_price,
    year
  }))
}

export function validateExcelData(rows: ExcelRow[]): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  
  rows.forEach((row, index) => {
    if (!row.model) {
      errors.push(`第${index + 1}行: 型号不能为空`)
    }
    if (row.usd_price < 0) {
      errors.push(`第${index + 1}行: 美元单价不能为负数`)
    }
    if (row.min_quantity < 0) {
      errors.push(`第${index + 1}行: 起订量不能为负数`)
    }
    if (row.major_customer_price < 0) {
      errors.push(`第${index + 1}行: 大客户价不能为负数`)
    }
    if (row.agent_price < 0) {
      errors.push(`第${index + 1}行: 代理商价不能为负数`)
    }
    if (row.control_price < 0) {
      errors.push(`第${index + 1}行: 控制价不能为负数`)
    }
    if (row.list_price < 0) {
      errors.push(`第${index + 1}行: 面价不能为负数`)
    }
  })
  
  return {
    valid: errors.length === 0,
    errors
  }
}
