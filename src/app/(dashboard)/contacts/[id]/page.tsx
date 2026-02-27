"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/shared/page-header"
import { LeadScoreBadge } from "@/components/contacts/lead-score-badge"
import { ActivityTimeline } from "@/components/activities/activity-timeline"
import { ActivityForm } from "@/components/activities/activity-form"
import { AISummaryCard } from "@/components/ai/ai-summary-card"
import { CONTACT_STATUS_LABELS, CONTACT_STATUS_COLORS, LEAD_SOURCE_LABELS, DEAL_STAGE_LABELS } from "@/lib/constants"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { toast } from "sonner"
import { Pencil, Trash2, Building2, Mail, Phone, Brain, Loader2 } from "lucide-react"

interface ContactDetail {
  id: string
  firstName: string
  lastName: string
  email?: string | null
  phone?: string | null
  title?: string | null
  status: string
  source: string
  leadScore?: number | null
  notes?: string | null
  company?: { id: string; name: string } | null
  owner?: { name: string }
  activities?: Array<{
    id: string
    type: string
    subject: string
    description?: string | null
    date: string
    user?: { name: string }
  }>
  deals?: Array<{
    id: string
    title: string
    value?: number | null
    stage: string
    owner?: { name: string }
  }>
}

export default function ContactDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [contact, setContact] = useState<ContactDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [activityOpen, setActivityOpen] = useState(false)
  const [scoring, setScoring] = useState(false)

  useEffect(() => {
    fetchContact()
  }, [params.id])

  async function fetchContact() {
    const res = await fetch(`/api/contacts/${params.id}`)
    if (res.ok) {
      setContact(await res.json())
    }
    setLoading(false)
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await fetch(`/api/contacts/${params.id}`, { method: "DELETE" })
      toast.success("Contact deleted")
      router.push("/contacts")
    } catch {
      toast.error("Failed to delete")
    } finally {
      setDeleting(false)
    }
  }

  async function handleScoreLead() {
    setScoring(true)
    try {
      const res = await fetch("/api/ai/lead-score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contactId: params.id }),
      })
      if (res.ok) {
        toast.success("Lead score updated")
        fetchContact()
      } else {
        toast.error("Failed to score lead")
      }
    } catch {
      toast.error("Failed to score lead")
    } finally {
      setScoring(false)
    }
  }

  if (loading) return <div className="flex justify-center py-12">Loading...</div>
  if (!contact) return <div className="flex justify-center py-12">Contact not found</div>

  return (
    <div>
      <PageHeader
        title={`${contact.firstName} ${contact.lastName}`}
        description={contact.title || undefined}
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleScoreLead} disabled={scoring}>
              {scoring ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Brain className="mr-2 h-4 w-4" />}
              Score Lead
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/contacts/${contact.id}/edit`}>
                <Pencil className="mr-2 h-4 w-4" /> Edit
              </Link>
            </Button>
            <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="flex items-center gap-1">
                  <Mail className="h-4 w-4" /> {contact.email || "-"}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Phone</p>
                <p className="flex items-center gap-1">
                  <Phone className="h-4 w-4" /> {contact.phone || "-"}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Company</p>
                <p className="flex items-center gap-1">
                  <Building2 className="h-4 w-4" />
                  {contact.company ? (
                    <Link href={`/companies/${contact.company.id}`} className="hover:underline">
                      {contact.company.name}
                    </Link>
                  ) : "-"}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Owner</p>
                <p>{contact.owner?.name || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <Badge className={CONTACT_STATUS_COLORS[contact.status]} variant="secondary">
                  {CONTACT_STATUS_LABELS[contact.status]}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Source</p>
                <p>{LEAD_SOURCE_LABELS[contact.source]}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Lead Score</p>
                <LeadScoreBadge score={contact.leadScore} />
              </div>
              {contact.notes && (
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">Notes</p>
                  <p className="whitespace-pre-wrap">{contact.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {contact.deals && contact.deals.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Deals</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {contact.deals.map((deal) => (
                    <div key={deal.id} className="flex items-center justify-between p-3 border rounded-md">
                      <div>
                        <Link href={`/deals/${deal.id}`} className="font-medium hover:underline">
                          {deal.title}
                        </Link>
                        <p className="text-sm text-muted-foreground">
                          {DEAL_STAGE_LABELS[deal.stage]}
                        </p>
                      </div>
                      {deal.value && (
                        <span className="font-medium">${deal.value.toLocaleString()}</span>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Activity Timeline</CardTitle>
              <Button size="sm" onClick={() => setActivityOpen(true)}>
                Log Activity
              </Button>
            </CardHeader>
            <CardContent>
              <ActivityTimeline activities={contact.activities || []} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <AISummaryCard contactId={contact.id} />
        </div>
      </div>

      <ActivityForm
        open={activityOpen}
        onOpenChange={setActivityOpen}
        contactId={contact.id}
        onSuccess={fetchContact}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Contact"
        description="Are you sure? All associated data will be lost."
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
