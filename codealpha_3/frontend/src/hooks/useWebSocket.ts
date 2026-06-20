import { useRef, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from '@/store'

type MessageHandler = (data: unknown) => void

interface UseWebSocketOptions {
  onMessage?: MessageHandler
  onOpen?: () => void
  onClose?: () => void
  enabled?: boolean
}

export function useWebSocket(url: string, options: UseWebSocketOptions = {}) {
  const wsRef = useRef<WebSocket | null>(null)
  const { accessToken } = useSelector((state: RootState) => state.auth)
  const [isConnected, setIsConnected] = useState(false)
  const { onMessage, onOpen, onClose, enabled = true } = options

  useEffect(() => {
    if (!enabled || !accessToken) return

    const wsUrl = `${url}?token=${accessToken}`
    const ws = new WebSocket(wsUrl)
    wsRef.current = ws

    ws.onopen = () => {
      setIsConnected(true)
      onOpen?.()
    }

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        onMessage?.(data)
      } catch (err) {
        console.error('WebSocket message parse error:', err)
      }
    }

    ws.onclose = () => {
      setIsConnected(false)
      onClose?.()
    }

    ws.onerror = (err) => {
      console.error('WebSocket error:', err)
    }

    return () => {
      ws.close()
    }
  }, [url, accessToken, enabled])

  const send = (data: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data))
    }
  }

  return { isConnected, send }
}
