"use client"

import { PageHeader } from "@/components/shared/page-header"
import { CompaniesTable } from "@/components/companies/companies-table"

export default function CompaniesPage() {
  return (
    <div>
      <PageHeader title="Companies" description="Manage your companies" createHref="/companies/new" createLabel="Add Company" />
      <CompaniesTable />
    </div>
  )
}
