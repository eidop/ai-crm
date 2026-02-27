"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command"
import { Users, Building2, HandshakeIcon, Activity, CheckSquare, Loader2, Search } from "lucide-react"
import { useDebounce } from "@/hooks/use-debounce"

interface SearchResult {
  id: string
  type: string
  title: string
  subtitle?: string
}

interface SmartSearchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const ENTITY_ICONS: Record<string, React.ElementType> = {
  contacts: Users,
  companies: Building2,
  deals: HandshakeIcon,
  activities: Activity,
  tasks: CheckSquare,
}

export function SmartSearchDialog({ open, onOpenChange }: SmartSearchDialogProps) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const debouncedQuery = useDebounce(query, 400)

  // Cmd+K handler
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        onOpenChange(!open)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [open, onOpenChange])

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setResults([])
      return
    }
    handleSearch(debouncedQuery)
  }, [debouncedQuery])

  async function handleSearch(q: string) {
    setLoading(true)
    try {
      const res = await fetch("/api/ai/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      })
      if (res.ok) {
        const data = await res.json()
        setResults(data.results || [])
      }
    } catch {
      // fallback: do basic search
      try {
        const [contacts, companies, deals] = await Promise.all([
          fetch(`/api/contacts?search=${q}&pageSize=5`).then(r => r.json()),
          fetch(`/api/companies?search=${q}&pageSize=5`).then(r => r.json()),
          fetch(`/api/deals`).then(r => r.json()),
        ])

        const results: SearchResult[] = [
          ...(contacts.data || []).map((c: { id: string; firstName: string; lastName: string; email: string }) => ({
            id: c.id, type: "contacts", title: `${c.firstName} ${c.lastName}`, subtitle: c.email,
          })),
          ...(companies.data || []).map((c: { id: string; name: string; industry: string }) => ({
            id: c.id, type: "companies", title: c.name, subtitle: c.industry,
          })),
          ...((deals || []) as Array<{ id: string; title: string; stage: string }>)
            .filter((d: { title: string }) => d.title.toLowerCase().includes(q.toLowerCase()))
            .slice(0, 5)
            .map((d: { id: string; title: string; stage: string }) => ({
              id: d.id, type: "deals", title: d.title, subtitle: d.stage,
            })),
        ]
        setResults(results)
      } catch {
        setResults([])
      }
    } finally {
      setLoading(false)
    }
  }

  function handleSelect(result: SearchResult) {
    onOpenChange(false)
    setQuery("")
    router.push(`/${result.type}/${result.id}`)
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder="Search anything... (try natural language)"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        {loading && (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            <span className="text-sm text-muted-foreground">Searching...</span>
          </div>
        )}
        {!loading && query.length >= 2 && results.length === 0 && (
          <CommandEmpty>No results found.</CommandEmpty>
        )}
        {!loading && results.length > 0 && (
          <>
            {Object.entries(
              results.reduce((acc, r) => {
                if (!acc[r.type]) acc[r.type] = []
                acc[r.type].push(r)
                return acc
              }, {} as Record<string, SearchResult[]>)
            ).map(([type, items]) => {
              const Icon = ENTITY_ICONS[type] || Search
              return (
                <CommandGroup key={type} heading={type.charAt(0).toUpperCase() + type.slice(1)}>
                  {items.map((item) => (
                    <CommandItem key={item.id} onSelect={() => handleSelect(item)}>
                      <Icon className="mr-2 h-4 w-4" />
                      <div>
                        <p>{item.title}</p>
                        {item.subtitle && (
                          <p className="text-xs text-muted-foreground">{item.subtitle}</p>
                        )}
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )
            })}
          </>
        )}
      </CommandList>
    </CommandDialog>
  )
}
