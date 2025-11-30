import { Product, PriceComparison } from '@/types'

export function calculatePercentageChange(oldValue: number, newValue: number): number {
  if (oldValue === 0) return 0
  return ((newValue - oldValue) / oldValue) * 100
}

export function processPriceComparison(products2025: Product[], products2026: Product[]): PriceComparison[] {
  const allModels = new Set([
    ...products2025.map(p => p.model),
    ...products2026.map(p => p.model)
  ])

  return Array.from(allModels).map(model => {
    const price2025 = products2025.find(p => p.model === model) || null
    const price2026 = products2026.find(p => p.model === model) || null

    const changes = {
      major_customer_price: 0,
      agent_price: 0,
      control_price: 0,
      list_price: 0
    }

    if (price2025 && price2026) {
      changes.major_customer_price = calculatePercentageChange(
        price2025.major_customer_price,
        price2026.major_customer_price
      )
      changes.agent_price = calculatePercentageChange(
        price2025.agent_price,
        price2026.agent_price
      )
      changes.control_price = calculatePercentageChange(
        price2025.control_price,
        price2026.control_price
      )
      changes.list_price = calculatePercentageChange(
        price2025.list_price,
        price2026.list_price
      )
    }

    return {
      model,
      price2025,
      price2026,
      changes
    }
  })
}

export function formatPrice(price: number): string {
  return `¥${price.toFixed(2)}`
}

export function formatPercentage(percentage: number): string {
  const sign = percentage >= 0 ? '+' : ''
  return `${sign}${percentage.toFixed(1)}%`
}

export function formatUSD(price: number): string {
  return `$${price.toFixed(2)}`
}
