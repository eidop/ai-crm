import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { dealSchema } from "@/lib/validators"

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const stage = searchParams.get("stage") || ""

    const where: Record<string, unknown> = {}
    if (stage) where.stage = stage

    const deals = await prisma.deal.findMany({
      where,
      include: { owner: true, contact: true, company: true },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(deals)
  } catch (error) {
    console.error("GET /api/deals error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json()
    const validated = dealSchema.parse(body)

    const deal = await prisma.deal.create({
      data: {
        title: validated.title,
        value: validated.value || null,
        stage: validated.stage,
        probability: validated.probability || null,
        expectedCloseDate: validated.expectedCloseDate ? new Date(validated.expectedCloseDate) : null,
        contactId: validated.contactId || null,
        companyId: validated.companyId || null,
        notes: validated.notes || null,
        ownerId: session.user.id,
      },
      include: { owner: true, contact: true, company: true },
    })

    return NextResponse.json(deal, { status: 201 })
  } catch (error) {
    console.error("POST /api/deals error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
