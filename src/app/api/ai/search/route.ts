import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { generateAIResponse } from "@/lib/ai"
import { SMART_SEARCH_SYSTEM } from "@/lib/prompts"

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { query } = await req.json()
    if (!query) return NextResponse.json({ error: "query required" }, { status: 400 })

    // Try AI-powered search first
    let aiParsed: { entityType: string; filters: Record<string, string> } | null = null
    try {
      const response = await generateAIResponse(SMART_SEARCH_SYSTEM, query)
      aiParsed = JSON.parse(response)
    } catch {
      // Fallback to basic search
    }

    const results: Array<{ id: string; type: string; title: string; subtitle?: string }> = []

    if (!aiParsed || aiParsed.entityType === "contacts" || !aiParsed) {
      const contacts = await prisma.contact.findMany({
        where: {
          OR: [
            { firstName: { contains: query} },
            { lastName: { contains: query} },
            { email: { contains: query} },
          ],
        },
        include: { company: true },
        take: 5,
      })
      results.push(
        ...contacts.map((c) => ({
          id: c.id,
          type: "contacts",
          title: `${c.firstName} ${c.lastName}`,
          subtitle: c.company?.name || c.email || undefined,
        }))
      )
    }

    if (!aiParsed || aiParsed.entityType === "companies" || !aiParsed) {
      const companies = await prisma.company.findMany({
        where: {
          OR: [
            { name: { contains: query} },
            { industry: { contains: query} },
          ],
        },
        take: 5,
      })
      results.push(
        ...companies.map((c) => ({
          id: c.id,
          type: "companies",
          title: c.name,
          subtitle: c.industry || undefined,
        }))
      )
    }

    if (!aiParsed || aiParsed.entityType === "deals" || !aiParsed) {
      const deals = await prisma.deal.findMany({
        where: {
          title: { contains: query},
        },
        include: { company: true },
        take: 5,
      })
      results.push(
        ...deals.map((d) => ({
          id: d.id,
          type: "deals",
          title: d.title,
          subtitle: d.company?.name || `$${d.value?.toLocaleString() || "0"}`,
        }))
      )
    }

    return NextResponse.json({ results })
  } catch (error) {
    console.error("Search error:", error)
    return NextResponse.json({ error: "Search failed" }, { status: 500 })
  }
}
