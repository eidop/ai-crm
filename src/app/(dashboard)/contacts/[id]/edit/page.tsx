"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { PageHeader } from "@/components/shared/page-header"
import { ContactForm } from "@/components/contacts/contact-form"

export default function EditContactPage() {
  const params = useParams()
  const [contact, setContact] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/contacts/${params.id}`)
      .then((r) => r.json())
      .then((d) => { setContact(d); setLoading(false) })
  }, [params.id])

  if (loading) return <div className="flex justify-center py-12">Loading...</div>
  if (!contact) return <div className="flex justify-center py-12">Contact not found</div>

  return (
    <div>
      <PageHeader title="Edit Contact" />
      <ContactForm initialData={contact} />
    </div>
  )
}
