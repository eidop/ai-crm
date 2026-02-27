"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageHeader } from "@/components/shared/page-header"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { COMPANY_SIZE_LABELS, CONTACT_STATUS_LABELS, CONTACT_STATUS_COLORS, DEAL_STAGE_LABELS, DEAL_STAGE_COLORS } from "@/lib/constants"
import { toast } from "sonner"
import { Pencil, Trash2, Globe, MapPin } from "lucide-react"

interface CompanyContact {
  id: string
  firstName: string
  lastName: string
  email?: string | null
  title?: string | null
  status: string
}

interface CompanyDeal {
  id: string
  title: string
  stage: string
  value?: number | null
  owner?: { name: string }
}

interface CompanyDetail {
  id: string
  name: string
  industry?: string | null
  website?: string | null
  size?: string | null
  address?: string | null
  owner?: { name: string }
  contacts?: CompanyContact[]
  deals?: CompanyDeal[]
}

export default function CompanyDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [company, setCompany] = useState<CompanyDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    fetch(`/api/companies/${params.id}`)
      .then((r) => r.json())
      .then((d) => { setCompany(d); setLoading(false) })
  }, [params.id])

  async function handleDelete() {
    setDeleting(true)
    try {
      await fetch(`/api/companies/${params.id}`, { method: "DELETE" })
      toast.success("Company deleted")
      router.push("/companies")
    } catch {
      toast.error("Failed to delete")
    } finally { setDeleting(false) }
  }

  if (loading) return <div className="flex justify-center py-12">Loading...</div>
  if (!company) return <div className="flex justify-center py-12">Company not found</div>

  return (
    <div>
      <PageHeader
        title={company.name}
        description={company.industry || undefined}
        action={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href={`/companies/${company.id}/edit`}><Pencil className="mr-2 h-4 w-4" /> Edit</Link>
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
            <CardHeader><CardTitle>Company Information</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Industry</p>
                <p>{company.industry || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Size</p>
                <p>{company.size ? COMPANY_SIZE_LABELS[company.size] : "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Website</p>
                {company.website ? (
                  <p className="flex items-center gap-1"><Globe className="h-4 w-4" />{company.website}</p>
                ) : <p>-</p>}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Address</p>
                {company.address ? (
                  <p className="flex items-center gap-1"><MapPin className="h-4 w-4" />{company.address}</p>
                ) : <p>-</p>}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Owner</p>
                <p>{company.owner?.name || "-"}</p>
              </div>
            </CardContent>
          </Card>

          {company.contacts && company.contacts.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Contacts ({company.contacts.length})</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {company.contacts.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell><Link href={`/contacts/${c.id}`} className="font-medium hover:underline">{c.firstName} {c.lastName}</Link></TableCell>
                        <TableCell>{c.email || "-"}</TableCell>
                        <TableCell>{c.title || "-"}</TableCell>
                        <TableCell><Badge className={CONTACT_STATUS_COLORS[c.status]} variant="secondary">{CONTACT_STATUS_LABELS[c.status]}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {company.deals && company.deals.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Deals ({company.deals.length})</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Stage</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>Owner</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {company.deals.map((d) => (
                      <TableRow key={d.id}>
                        <TableCell><Link href={`/deals/${d.id}`} className="font-medium hover:underline">{d.title}</Link></TableCell>
                        <TableCell><Badge className={DEAL_STAGE_COLORS[d.stage]} variant="secondary">{DEAL_STAGE_LABELS[d.stage]}</Badge></TableCell>
                        <TableCell>{d.value ? `$${d.value.toLocaleString()}` : "-"}</TableCell>
                        <TableCell>{d.owner?.name || "-"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
        <div>
          <Card>
            <CardHeader><CardTitle>Quick Stats</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-2xl font-bold">{company.contacts?.length || 0}</p>
                <p className="text-sm text-muted-foreground">Contacts</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{company.deals?.length || 0}</p>
                <p className="text-sm text-muted-foreground">Deals</p>
              </div>
              <div>
                <p className="text-2xl font-bold">
                  ${(company.deals?.reduce((sum, d) => sum + (d.value || 0), 0) || 0).toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">Total Deal Value</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <ConfirmDialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Delete Company" description="Are you sure? This action cannot be undone." onConfirm={handleDelete} loading={deleting} />
    </div>
  )
}
