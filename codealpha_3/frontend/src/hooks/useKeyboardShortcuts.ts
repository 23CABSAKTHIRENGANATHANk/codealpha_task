import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { openCommandPalette } from '@/store/uiSlice'

/**
 * Registers global keyboard shortcuts:
 * - Ctrl+K / Cmd+K: Open command palette
 */
export function useKeyboardShortcuts() {
  const dispatch = useDispatch()

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Ctrl/Cmd + K -> Command Palette
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        dispatch(openCommandPalette())
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [dispatch])
}
