"use client"

import { Draggable } from "@hello-pangea/dnd"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { User, Building2 } from "lucide-react"

interface DealCardProps {
  deal: {
    id: string
    title: string
    value?: number | null
    probability?: number | null
    contact?: { firstName: string; lastName: string } | null
    company?: { name: string } | null
    owner?: { name: string }
  }
  index: number
}

export function DealCard({ deal, index }: DealCardProps) {
  return (
    <Draggable draggableId={deal.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
        >
          <Card className={`mb-2 cursor-grab active:cursor-grabbing ${snapshot.isDragging ? "shadow-lg ring-2 ring-blue-400" : ""}`}>
            <CardContent className="p-3">
              <Link href={`/deals/${deal.id}`} className="font-medium text-sm hover:underline block mb-1">
                {deal.title}
              </Link>
              {deal.value != null && (
                <p className="text-lg font-bold text-green-600 mb-1">
                  ${deal.value.toLocaleString()}
                </p>
              )}
              {deal.probability != null && (
                <div className="flex items-center gap-1 mb-2">
                  <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${deal.probability}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">{deal.probability}%</span>
                </div>
              )}
              <div className="space-y-1">
                {deal.contact && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <User className="h-3 w-3" />
                    {deal.contact.firstName} {deal.contact.lastName}
                  </p>
                )}
                {deal.company && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Building2 className="h-3 w-3" />
                    {deal.company.name}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </Draggable>
  )
}
