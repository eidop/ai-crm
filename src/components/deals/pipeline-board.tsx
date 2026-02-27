"use client"

import { useState, useEffect } from "react"
import { DragDropContext, DropResult } from "@hello-pangea/dnd"
import { DealColumn } from "./deal-column"
import { DEAL_STAGE_ORDER } from "@/lib/constants"
import { toast } from "sonner"

interface Deal {
  id: string
  title: string
  value?: number | null
  stage: string
  probability?: number | null
  contact?: { firstName: string; lastName: string } | null
  company?: { name: string } | null
  owner?: { name: string }
}

export function PipelineBoard() {
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDeals()
  }, [])

  async function fetchDeals() {
    const res = await fetch("/api/deals")
    const data = await res.json()
    setDeals(data)
    setLoading(false)
  }

  async function handleDragEnd(result: DropResult) {
    if (!result.destination) return

    const { draggableId, destination } = result
    const newStage = destination.droppableId

    setDeals((prev) =>
      prev.map((d) => (d.id === draggableId ? { ...d, stage: newStage } : d))
    )

    try {
      const res = await fetch(`/api/deals/${draggableId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: newStage, title: deals.find(d => d.id === draggableId)?.title || "" }),
      })
      if (!res.ok) throw new Error()
      toast.success("Deal stage updated")
    } catch {
      toast.error("Failed to update deal stage")
      fetchDeals()
    }
  }

  if (loading) return <div className="flex justify-center py-12">Loading pipeline...</div>

  const dealsByStage = DEAL_STAGE_ORDER.reduce((acc, stage) => {
    acc[stage] = deals.filter((d) => d.stage === stage)
    return acc
  }, {} as Record<string, Deal[]>)

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {DEAL_STAGE_ORDER.map((stage) => (
          <DealColumn key={stage} stage={stage} deals={dealsByStage[stage] || []} />
        ))}
      </div>
    </DragDropContext>
  )
}
