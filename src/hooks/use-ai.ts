"use client"

import { useState, useCallback } from "react"

interface UseAIOptions {
  onSuccess?: (data: unknown) => void
  onError?: (error: string) => void
}

export function useAI(options?: UseAIOptions) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<unknown>(null)

  const execute = useCallback(
    async (url: string, body: Record<string, unknown>) => {
      setLoading(true)
      setError(null)
      setData(null)

      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })

        if (!response.ok) {
          const err = await response.json()
          throw new Error(err.error || "AI request failed")
        }

        const result = await response.json()
        setData(result)
        options?.onSuccess?.(result)
        return result
      } catch (err) {
        const message = err instanceof Error ? err.message : "AI request failed"
        setError(message)
        options?.onError?.(message)
        return null
      } finally {
        setLoading(false)
      }
    },
    [options]
  )

  return { execute, loading, error, data, setData }
}
