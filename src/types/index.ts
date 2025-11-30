export interface Product {
  id: string
  model: string
  usd_price: number
  min_quantity: number
  package_unit: string
  description: string | null
  major_customer_price: number
  agent_price: number
  control_price: number
  list_price: number
  year: '2025' | '2026'
  created_at: string
  updated_at: string
}

export interface Admin {
  id: string
  username: string
  password_hash: string
  created_at: string
}

export interface PriceComparison {
  model: string
  price2025: Product | null
  price2026: Product | null
  changes: {
    major_customer_price: number
    agent_price: number
    control_price: number
    list_price: number
  }
}