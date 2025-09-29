import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { Property } from '../../components/PropertyCard'

export type PropertiesApiResponse = unknown

export interface PropertiesState {
  raw: PropertiesApiResponse | null
  list: Property[]
  isLoading: boolean
  error: string | null
  lastFilters?: Record<string, unknown>
  currentPage: number
  pageSize: number
  totalPages: number
  totalItems: number
}

const initialState: PropertiesState = {
  raw: null,
  list: [],
  isLoading: false,
  error: null,
  currentPage: 1,
  pageSize: 6,
  totalPages: 0,
  totalItems: 0,
}

const propertiesSlice = createSlice({
  name: 'properties',
  initialState,
  reducers: {
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload
      if (action.payload) state.error = null
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload
      state.isLoading = false
    },
    setFilters(state, action: PayloadAction<Record<string, unknown> | undefined>) {
      state.lastFilters = action.payload
      state.currentPage = 1
    },
    setPage(state, action: PayloadAction<number>) {
      const p = action.payload
      state.currentPage = p < 1 ? 1 : p
    },
    setData(
      state,
      action: PayloadAction<{ raw: PropertiesApiResponse; filters?: Record<string, unknown> }>
    ) {
      state.raw = action.payload.raw
      const raw = action.payload.raw as { data?: { properties?: unknown; currentPage?: number; pageSize?: number; totalPages?: number; totalItems?: number } } | null
      const data = raw?.data ?? {}
      const propsMaybe = (data as any).properties
      state.list = Array.isArray(propsMaybe) ? (propsMaybe as Property[]) : []
      state.currentPage = typeof (data as any).currentPage === 'number' ? (data as any).currentPage : state.currentPage
      state.pageSize = typeof (data as any).pageSize === 'number' ? (data as any).pageSize : state.pageSize
      state.totalPages = typeof (data as any).totalPages === 'number' ? (data as any).totalPages : state.totalPages
      state.totalItems = typeof (data as any).totalItems === 'number' ? (data as any).totalItems : state.totalItems
      state.isLoading = false
      if (action.payload.filters) state.lastFilters = action.payload.filters
    },
  },
})

export const { setLoading, setError, setData, setFilters, setPage } = propertiesSlice.actions
export default propertiesSlice.reducer
