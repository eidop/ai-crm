"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/shared/page-header"
import { ActivityTimeline } from "@/components/activities/activity-timeline"
import { ActivityForm } from "@/components/activities/activity-form"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { DEAL_STAGE_LABELS, DEAL_STAGE_COLORS } from "@/lib/constants"
import { toast } from "sonner"
import { Pencil, Trash2, Brain, Loader2, User, Building2, DollarSign, Calendar } from "lucide-react"
import { format } from "date-fns"

interface DealDetail {
  id: string
  title: string
  value?: number | null
  stage: string
  probability?: number | null
  expectedCloseDate?: string | null
  notes?: string | null
  owner?: { name: string }
  contact?: { id: string; firstName: string; lastName: string } | null
  company?: { id: string; name: string } | null
  activities?: Array<{ id: string; type: string; subject: string; description?: string | null; date: string; user?: { name: string } }>
}

interface Prediction {
  probability: number
  reasoning: string
  nextBestActions?: string[]
  riskFactors?: string[]
}

export default function DealDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [deal, setDeal] = useState<DealDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [activityOpen, setActivityOpen] = useState(false)
  const [predicting, setPredicting] = useState(false)
  const [prediction, setPrediction] = useState<Prediction | null>(null)

  useEffect(() => { fetchDeal() }, [params.id])

  async function fetchDeal() {
    const res = await fetch(`/api/deals/${params.id}`)
    if (res.ok) setDeal(await res.json())
    setLoading(false)
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await fetch(`/api/deals/${params.id}`, { method: "DELETE" })
      toast.success("Deal deleted")
      router.push("/deals")
    } catch { toast.error("Failed to delete") }
    finally { setDeleting(false) }
  }

  async function handlePredict() {
    setPredicting(true)
    try {
      const res = await fetch("/api/ai/deal-predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dealId: params.id }),
      })
      if (res.ok) {
        const data = await res.json()
        setPrediction(data)
        toast.success("Prediction generated")
        fetchDeal()
      } else toast.error("Failed to predict")
    } catch { toast.error("Failed to predict") }
    finally { setPredicting(false) }
  }

  if (loading) return <div className="flex justify-center py-12">Loading...</div>
  if (!deal) return <div className="flex justify-center py-12">Deal not found</div>

  return (
    <div>
      <PageHeader
        title={deal.title}
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePredict} disabled={predicting}>
              {predicting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Brain className="mr-2 h-4 w-4" />}
              AI Predict
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/deals/new`}><Pencil className="mr-2 h-4 w-4" /> Edit</Link>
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
            <CardHeader><CardTitle>Deal Information</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Stage</p>
                <Badge className={DEAL_STAGE_COLORS[deal.stage]} variant="secondary">{DEAL_STAGE_LABELS[deal.stage]}</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Value</p>
                <p className="flex items-center gap-1"><DollarSign className="h-4 w-4" />{deal.value ? `$${deal.value.toLocaleString()}` : "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Probability</p>
                <p>{deal.probability != null ? `${deal.probability}%` : "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Expected Close</p>
                <p className="flex items-center gap-1"><Calendar className="h-4 w-4" />{deal.expectedCloseDate ? format(new Date(deal.expectedCloseDate), "MMM d, yyyy") : "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Contact</p>
                <p className="flex items-center gap-1"><User className="h-4 w-4" />{deal.contact ? <Link href={`/contacts/${deal.contact.id}`} className="hover:underline">{deal.contact.firstName} {deal.contact.lastName}</Link> : "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Company</p>
                <p className="flex items-center gap-1"><Building2 className="h-4 w-4" />{deal.company ? <Link href={`/companies/${deal.company.id}`} className="hover:underline">{deal.company.name}</Link> : "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Owner</p>
                <p>{deal.owner?.name || "-"}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Activity Timeline</CardTitle>
              <Button size="sm" onClick={() => setActivityOpen(true)}>Log Activity</Button>
            </CardHeader>
            <CardContent>
              <ActivityTimeline activities={deal.activities || []} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {prediction && (
            <Card>
              <CardHeader><CardTitle>AI Prediction</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Win Probability</p>
                  <p className="text-2xl font-bold">{prediction.probability}%</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Reasoning</p>
                  <p className="text-sm">{prediction.reasoning}</p>
                </div>
                {(prediction.nextBestActions?.length ?? 0) > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Next Best Actions</p>
                    <ul className="text-sm space-y-1">
                      {prediction.nextBestActions!.map((a: string, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-blue-500 mt-0.5">•</span> {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {(prediction.riskFactors?.length ?? 0) > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Risk Factors</p>
                    <ul className="text-sm space-y-1">
                      {prediction.riskFactors!.map((r: string, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-red-500 mt-0.5">•</span> {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <ActivityForm open={activityOpen} onOpenChange={setActivityOpen} dealId={deal.id} onSuccess={fetchDeal} />
      <ConfirmDialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Delete Deal" description="Are you sure?" onConfirm={handleDelete} loading={deleting} />
    </div>
  )
}
