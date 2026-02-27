"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Brain, TrendingUp, AlertTriangle, Target } from "lucide-react"

interface AIInsightsCardProps {
  insights: {
    topDeals: Array<{ title: string; value: number; probability: number }>
    atRiskDeals: number
    hotLeads: number
    avgDealSize: number
  }
}

export function AIInsightsCard({ insights }: AIInsightsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-purple-600" />
          AI Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
          <TrendingUp className="h-5 w-5 text-green-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium">Top Opportunities</p>
            {insights.topDeals.length > 0 ? (
              <ul className="text-xs text-muted-foreground mt-1 space-y-1">
                {insights.topDeals.map((deal, i) => (
                  <li key={i}>
                    {deal.title} - ${deal.value.toLocaleString()} ({deal.probability}% likely)
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground mt-1">No high-probability deals yet</p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg">
          <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium">At Risk</p>
            <p className="text-xs text-muted-foreground mt-1">
              {insights.atRiskDeals} deals may need attention (low probability in late stages)
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
          <Target className="h-5 w-5 text-blue-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium">Hot Leads</p>
            <p className="text-xs text-muted-foreground mt-1">
              {insights.hotLeads} contacts with lead score above 80
            </p>
          </div>
        </div>

        <div className="text-center p-2 bg-gray-50 rounded-lg">
          <p className="text-xs text-muted-foreground">Average Deal Size</p>
          <p className="text-lg font-bold">${insights.avgDealSize.toLocaleString()}</p>
        </div>
      </CardContent>
    </Card>
  )
}
