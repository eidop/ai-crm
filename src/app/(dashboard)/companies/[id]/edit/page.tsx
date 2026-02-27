"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { PageHeader } from "@/components/shared/page-header"
import { CompanyForm } from "@/components/companies/company-form"

export default function EditCompanyPage() {
  const params = useParams()
  const [company, setCompany] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/companies/${params.id}`)
      .then((r) => r.json())
      .then((d) => { setCompany(d); setLoading(false) })
  }, [params.id])

  if (loading) return <div className="flex justify-center py-12">Loading...</div>
  if (!company) return <div className="flex justify-center py-12">Company not found</div>

  return (
    <div>
      <PageHeader title="Edit Company" />
      <CompanyForm initialData={company} />
    </div>
  )
}
