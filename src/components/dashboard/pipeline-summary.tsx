"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DEAL_STAGE_LABELS } from "@/lib/constants"

interface PipelineSummaryProps {
  stages: Record<string, { count: number; value: number }>
}

const STAGE_COLORS = [
  "bg-gray-400",
  "bg-blue-400",
  "bg-yellow-400",
  "bg-purple-400",
  "bg-green-400",
  "bg-red-400",
]

export function PipelineSummary({ stages }: PipelineSummaryProps) {
  const stageOrder = ["LEAD", "QUALIFIED", "PROPOSAL", "NEGOTIATION", "CLOSED_WON", "CLOSED_LOST"]
  const totalDeals = stageOrder.reduce((sum, s) => sum + (stages[s]?.count || 0), 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pipeline Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex h-4 rounded-full overflow-hidden mb-4">
          {stageOrder.map((stage, i) => {
            const count = stages[stage]?.count || 0
            if (count === 0) return null
            const width = (count / totalDeals) * 100
            return (
              <div
                key={stage}
                className={`${STAGE_COLORS[i]} transition-all`}
                style={{ width: `${width}%` }}
              />
            )
          })}
        </div>
        <div className="grid grid-cols-3 gap-3">
          {stageOrder.map((stage, i) => (
            <div key={stage} className="flex items-center gap-2">
              <div className={`h-3 w-3 rounded-full ${STAGE_COLORS[i]}`} />
              <div>
                <p className="text-xs font-medium">{DEAL_STAGE_LABELS[stage]}</p>
                <p className="text-xs text-muted-foreground">
                  {stages[stage]?.count || 0} deals · ${(stages[stage]?.value || 0).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
