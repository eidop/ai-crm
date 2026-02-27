"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { COMPANY_SIZE_LABELS } from "@/lib/constants"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { toast } from "sonner"
import { Pencil, Trash2, Search, Eye } from "lucide-react"
import { useDebounce } from "@/hooks/use-debounce"

interface Company {
  id: string
  name: string
  industry?: string | null
  website?: string | null
  size?: string | null
  owner?: { name: string }
  _count?: { contacts: number; deals: number }
}

export function CompaniesTable() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [loading, setLoading] = useState(true)
  const debouncedSearch = useDebounce(search, 300)

  useEffect(() => { fetchCompanies() }, [page, debouncedSearch])

  async function fetchCompanies() {
    setLoading(true)
    const params = new URLSearchParams({
      page: page.toString(),
      pageSize: "10",
      ...(debouncedSearch && { search: debouncedSearch }),
    })
    const res = await fetch(`/api/companies?${params}`)
    const data = await res.json()
    setCompanies(data.data || [])
    setTotal(data.total || 0)
    setLoading(false)
  }

  async function handleDelete() {
    if (!deleteId) return
    setDeleting(true)
    try {
      await fetch(`/api/companies/${deleteId}`, { method: "DELETE" })
      toast.success("Company deleted")
      fetchCompanies()
    } catch {
      toast.error("Failed to delete company")
    } finally {
      setDeleting(false)
      setDeleteId(null)
    }
  }

  const totalPages = Math.ceil(total / 10)

  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search companies..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} className="pl-9" />
      </div>
      <div className="border rounded-lg bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Industry</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Contacts</TableHead>
              <TableHead>Deals</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
            ) : companies.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No companies found</TableCell></TableRow>
            ) : companies.map((company) => (
              <TableRow key={company.id}>
                <TableCell className="font-medium">
                  <Link href={`/companies/${company.id}`} className="hover:underline">{company.name}</Link>
                </TableCell>
                <TableCell>{company.industry || "-"}</TableCell>
                <TableCell>{company.size ? <Badge variant="secondary">{COMPANY_SIZE_LABELS[company.size]}</Badge> : "-"}</TableCell>
                <TableCell>{company._count?.contacts || 0}</TableCell>
                <TableCell>{company._count?.deals || 0}</TableCell>
                <TableCell>{company.owner?.name || "-"}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" asChild><Link href={`/companies/${company.id}`}><Eye className="h-4 w-4" /></Link></Button>
                    <Button size="icon" variant="ghost" asChild><Link href={`/companies/${company.id}/edit`}><Pencil className="h-4 w-4" /></Link></Button>
                    <Button size="icon" variant="ghost" onClick={() => setDeleteId(company.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Showing {(page - 1) * 10 + 1}-{Math.min(page * 10, total)} of {total}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      )}
      <ConfirmDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)} title="Delete Company" description="Are you sure? This will not delete associated contacts or deals." onConfirm={handleDelete} loading={deleting} />
    </div>
  )
}
