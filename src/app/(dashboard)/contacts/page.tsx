"use client"

import { PageHeader } from "@/components/shared/page-header"
import { ContactsTable } from "@/components/contacts/contacts-table"

export default function ContactsPage() {
  return (
    <div>
      <PageHeader
        title="Contacts"
        description="Manage your contacts and leads"
        createHref="/contacts/new"
        createLabel="Add Contact"
      />
      <ContactsTable />
    </div>
  )
}
