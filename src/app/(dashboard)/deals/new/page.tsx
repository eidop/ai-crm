"use client"

import { PageHeader } from "@/components/shared/page-header"
import { DealForm } from "@/components/deals/deal-form"

export default function NewDealPage() {
  return (
    <div>
      <PageHeader title="New Deal" description="Create a new deal in the pipeline" />
      <DealForm />
    </div>
  )
}
