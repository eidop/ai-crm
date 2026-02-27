"use client"

import { PageHeader } from "@/components/shared/page-header"
import { EmailComposer } from "@/components/email/email-composer"

export default function EmailPage() {
  return (
    <div>
      <PageHeader
        title="Email Drafter"
        description="Draft emails with AI assistance"
      />
      <EmailComposer />
    </div>
  )
}
