"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Users, HandshakeIcon, DollarSign, CheckSquare } from "lucide-react"

interface StatsCardsProps {
  stats: {
    totalContacts: number
    activeDeals: number
    pipelineValue: number
    wonRevenue: number
    tasksDueToday: number
  }
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Total Contacts",
      value: stats.totalContacts.toLocaleString(),
      icon: Users,
      color: "text-blue-600 bg-blue-100",
    },
    {
      title: "Active Deals",
      value: stats.activeDeals.toString(),
      subtitle: `$${stats.pipelineValue.toLocaleString()} pipeline`,
      icon: HandshakeIcon,
      color: "text-green-600 bg-green-100",
    },
    {
      title: "Won Revenue (Month)",
      value: `$${stats.wonRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: "text-purple-600 bg-purple-100",
    },
    {
      title: "Tasks Due Today",
      value: stats.tasksDueToday.toString(),
      icon: CheckSquare,
      color: "text-orange-600 bg-orange-100",
    },
  ]

  return (
    <div className="grid grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{card.title}</p>
                <p className="text-2xl font-bold mt-1">{card.value}</p>
                {card.subtitle && (
                  <p className="text-xs text-muted-foreground mt-1">{card.subtitle}</p>
                )}
              </div>
              <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${card.color}`}>
                <card.icon className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
