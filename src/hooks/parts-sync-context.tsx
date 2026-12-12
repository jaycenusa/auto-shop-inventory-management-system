import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ReactNode,
} from 'react'
import type { Part } from '../types/part'

type PartsSyncValue = {
  applyParts: (parts: Part[]) => void
  register: (fn: (parts: Part[]) => void) => () => void
}

const PartsSyncCtx = createContext<PartsSyncValue | null>(null)

export function PartsSyncProvider({ children }: { children: ReactNode }) {
  const applier = useRef<(parts: Part[]) => void>(() => {})

  const applyParts = useCallback((parts: Part[]) => {
    applier.current(parts)
  }, [])

  const register = useCallback((fn: (parts: Part[]) => void) => {
    applier.current = fn
    return () => {
      applier.current = () => {}
    }
  }, [])

  const value = useMemo<PartsSyncValue>(
    () => ({ applyParts, register }),
    [applyParts, register],
  )

  return <PartsSyncCtx.Provider value={value}>{children}</PartsSyncCtx.Provider>
}

export function usePartsSync(): PartsSyncValue {
  const ctx = useContext(PartsSyncCtx)
  if (!ctx) {
    throw new Error('usePartsSync must be used inside PartsSyncProvider')
  }
  return ctx
}

export function useOptionalPartsSync(): PartsSyncValue | null {
  return useContext(PartsSyncCtx)
}
