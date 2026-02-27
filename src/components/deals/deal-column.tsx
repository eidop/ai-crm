"use client"

import { Droppable } from "@hello-pangea/dnd"
import { DealCard } from "./deal-card"
import { DEAL_STAGE_LABELS } from "@/lib/constants"
import { cn } from "@/lib/utils"

interface Deal {
  id: string
  title: string
  value?: number | null
  probability?: number | null
  contact?: { firstName: string; lastName: string } | null
  company?: { name: string } | null
  owner?: { name: string }
}

interface DealColumnProps {
  stage: string
  deals: Deal[]
}

export function DealColumn({ stage, deals }: DealColumnProps) {
  const totalValue = deals.reduce((sum, d) => sum + (d.value || 0), 0)

  return (
    <div className="flex-1 min-w-[280px]">
      <div className="mb-3 px-2">
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-sm">{DEAL_STAGE_LABELS[stage]}</h3>
          <span className="text-xs bg-gray-200 rounded-full px-2 py-0.5">{deals.length}</span>
        </div>
        <p className="text-xs text-muted-foreground">${totalValue.toLocaleString()}</p>
      </div>
      <Droppable droppableId={stage}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={cn(
              "min-h-[200px] p-2 rounded-lg transition-colors",
              snapshot.isDraggingOver ? "bg-blue-50" : "bg-gray-100"
            )}
          >
            {deals.map((deal, index) => (
              <DealCard key={deal.id} deal={deal} index={index} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  )
}
