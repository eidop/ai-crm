import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { generateAIResponse } from "@/lib/ai"
import { DEAL_PREDICT_SYSTEM } from "@/lib/prompts"

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { dealId } = await req.json()
    if (!dealId) return NextResponse.json({ error: "dealId required" }, { status: 400 })

    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      include: {
        contact: true,
        company: true,
        activities: { orderBy: { date: "desc" }, include: { user: true } },
        owner: true,
      },
    })

    if (!deal) return NextResponse.json({ error: "Deal not found" }, { status: 404 })

    const context = JSON.stringify({
      deal: {
        title: deal.title,
        value: deal.value,
        stage: deal.stage,
        currentProbability: deal.probability,
        expectedCloseDate: deal.expectedCloseDate,
        createdAt: deal.createdAt,
        owner: deal.owner?.name,
      },
      contact: deal.contact ? {
        name: `${deal.contact.firstName} ${deal.contact.lastName}`,
        title: deal.contact.title,
        status: deal.contact.status,
      } : null,
      company: deal.company ? {
        name: deal.company.name,
        size: deal.company.size,
        industry: deal.company.industry,
      } : null,
      activities: deal.activities.map(a => ({
        type: a.type,
        subject: a.subject,
        date: a.date,
      })),
      activityCount: deal.activities.length,
    })

    const response = await generateAIResponse(DEAL_PREDICT_SYSTEM, context)
    const result = JSON.parse(response)

    if (result.probability !== undefined) {
      await prisma.deal.update({
        where: { id: dealId },
        data: { probability: result.probability },
      })
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("Deal predict error:", error)
    return NextResponse.json({ error: "Failed to predict" }, { status: 500 })
  }
}
