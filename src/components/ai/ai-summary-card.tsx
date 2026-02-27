"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Brain, Loader2 } from "lucide-react"

interface AISummaryCardProps {
  contactId: string
}

export function AISummaryCard({ contactId }: AISummaryCardProps) {
  const [loading, setLoading] = useState(false)
  const [summary, setSummary] = useState<{
    summary: string
    keyTakeaways: string[]
    suggestedActions: string[]
    sentiment: string
  } | null>(null)

  async function handleSummarize() {
    setLoading(true)
    try {
      const res = await fetch("/api/ai/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contactId }),
      })

      if (res.ok) {
        const data = await res.json()
        setSummary(data)
      }
    } catch {
      // silent fail
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-purple-600" />
          AI Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!summary ? (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground mb-3">
              Get an AI-powered summary of all interactions with this contact
            </p>
            <Button onClick={handleSummarize} disabled={loading} variant="outline">
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Brain className="mr-2 h-4 w-4" />
              )}
              Generate Summary
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-1">Summary</p>
              <p className="text-sm text-muted-foreground">{summary.summary}</p>
            </div>

            {summary.keyTakeaways?.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-1">Key Takeaways</p>
                <ul className="text-sm space-y-1">
                  {summary.keyTakeaways.map((t, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-blue-500 mt-0.5">•</span>
                      <span className="text-muted-foreground">{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {summary.suggestedActions?.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-1">Suggested Actions</p>
                <ul className="text-sm space-y-1">
                  {summary.suggestedActions.map((a, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">•</span>
                      <span className="text-muted-foreground">{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center gap-2">
              <p className="text-sm font-medium">Sentiment:</p>
              <span className={`text-sm capitalize ${
                summary.sentiment === "positive" ? "text-green-600" :
                summary.sentiment === "negative" ? "text-red-600" : "text-gray-600"
              }`}>
                {summary.sentiment}
              </span>
            </div>

            <Button onClick={handleSummarize} disabled={loading} variant="outline" size="sm">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Refresh
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
