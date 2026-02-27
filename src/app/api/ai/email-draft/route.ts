import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { generateAIResponse } from "@/lib/ai"
import { EMAIL_DRAFT_SYSTEM } from "@/lib/prompts"

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { contactId, purpose, tone } = await req.json()
    if (!contactId || !purpose) {
      return NextResponse.json({ error: "contactId and purpose required" }, { status: 400 })
    }

    const contact = await prisma.contact.findUnique({
      where: { id: contactId },
      include: {
        company: true,
        activities: { orderBy: { date: "desc" }, take: 5 },
      },
    })

    if (!contact) return NextResponse.json({ error: "Contact not found" }, { status: 404 })

    const context = JSON.stringify({
      contactName: `${contact.firstName} ${contact.lastName}`,
      contactTitle: contact.title,
      contactEmail: contact.email,
      company: contact.company?.name,
      recentInteractions: contact.activities.map(a => ({
        type: a.type,
        subject: a.subject,
        date: a.date,
      })),
      purpose,
      tone: tone || "professional",
      senderName: session.user.name,
    })

    const response = await generateAIResponse(EMAIL_DRAFT_SYSTEM, context)
    const result = JSON.parse(response)

    return NextResponse.json(result)
  } catch (error) {
    console.error("Email draft error:", error)
    return NextResponse.json({ error: "Failed to draft email" }, { status: 500 })
  }
}
