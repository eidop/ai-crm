import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { generateAIResponse } from "@/lib/ai"
import { SUMMARIZE_SYSTEM } from "@/lib/prompts"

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
        activities: {
          orderBy: { date: "desc" },
          include: { user: true },
        },
        deals: true,
      },
    })

    if (!contact) return NextResponse.json({ error: "Contact not found" }, { status: 404 })

    const context = JSON.stringify({
      contact: {
        name: `${contact.firstName} ${contact.lastName}`,
        title: contact.title,
        company: contact.company?.name,
        status: contact.status,
        source: contact.source,
      },
      activities: contact.activities.map(a => ({
        type: a.type,
        subject: a.subject,
        description: a.description,
        date: a.date,
        by: a.user?.name,
      })),
      deals: contact.deals.map(d => ({
        title: d.title,
        stage: d.stage,
        value: d.value,
      })),
    })

    const response = await generateAIResponse(SUMMARIZE_SYSTEM, context)
    const result = JSON.parse(response)

    return NextResponse.json(result)
  } catch (error) {
    console.error("Summarize error:", error)
    return NextResponse.json({ error: "Failed to summarize" }, { status: 500 })
  }
}
