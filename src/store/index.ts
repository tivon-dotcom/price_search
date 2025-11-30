import { create } from 'zustand'
import { Product, PriceComparison } from '@/types'

interface AppState {
  isAuthenticated: boolean
  products: Product[]
  searchResults: PriceComparison[]
  loading: boolean
  error: string | null
  
  setAuth: (auth: boolean) => void
  setProducts: (products: Product[]) => void
  setSearchResults: (results: PriceComparison[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useStore = create<AppState>((set) => ({
  isAuthenticated: false,
  products: [],
  searchResults: [],
  loading: false,
  error: null,
  
  setAuth: (auth) => set({ isAuthenticated: auth }),
  setProducts: (products) => set({ products }),
  setSearchResults: (results) => set({ searchResults: results }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error })
}))