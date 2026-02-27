import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { generateAIResponse } from "@/lib/ai"
import { LEAD_SCORE_SYSTEM } from "@/lib/prompts"

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { contactId } = await req.json()
    if (!contactId) return NextResponse.json({ error: "contactId required" }, { status: 400 })

    const contact = await prisma.contact.findUnique({
      where: { id: contactId },
      include: {
        company: true,
        activities: { orderBy: { date: "desc" }, take: 20 },
        deals: true,
      },
    })

    if (!contact) return NextResponse.json({ error: "Contact not found" }, { status: 404 })

    const contactData = JSON.stringify({
      name: `${contact.firstName} ${contact.lastName}`,
      email: contact.email,
      phone: contact.phone,
      title: contact.title,
      source: contact.source,
      status: contact.status,
      company: contact.company ? { name: contact.company.name, size: contact.company.size, industry: contact.company.industry } : null,
      activitiesCount: contact.activities.length,
      recentActivities: contact.activities.slice(0, 5).map(a => ({ type: a.type, subject: a.subject, date: a.date })),
      dealsCount: contact.deals.length,
      deals: contact.deals.map(d => ({ stage: d.stage, value: d.value })),
    })

    const response = await generateAIResponse(LEAD_SCORE_SYSTEM, contactData)
    const result = JSON.parse(response)

    await prisma.contact.update({
      where: { id: contactId },
      data: { leadScore: result.score },
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error("Lead score error:", error)
    return NextResponse.json({ error: "Failed to score lead" }, { status: 500 })
  }
}
