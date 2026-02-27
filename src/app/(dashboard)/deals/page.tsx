"use client"

import { PageHeader } from "@/components/shared/page-header"
import { PipelineBoard } from "@/components/deals/pipeline-board"

export default function DealsPage() {
  return (
    <div>
      <PageHeader title="Deal Pipeline" description="Drag deals between stages to update" createHref="/deals/new" createLabel="Add Deal" />
      <PipelineBoard />
    </div>
  )
}
