import React, { createContext, useContext, useMemo, useState } from 'react'

export type PropertiesState = {
  favorites: Record<string, boolean>
  toggleFavorite: (id: string) => void
}

const PropertiesContext = createContext<PropertiesState | undefined>(undefined)

export function PropertiesProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<Record<string, boolean>>({})

  const value = useMemo<PropertiesState>(() => ({
    favorites,
    toggleFavorite: (id: string) =>
      setFavorites((prev) => ({ ...prev, [id]: !prev[id] })),
  }), [favorites])

  return <PropertiesContext.Provider value={value}>{children}</PropertiesContext.Provider>
}

export function useProperties() {
  const ctx = useContext(PropertiesContext)
  if (!ctx) throw new Error('useProperties debe usarse dentro de PropertiesProvider')
  return ctx
}
