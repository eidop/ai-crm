import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { dealSchema } from "@/lib/validators"

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const deal = await prisma.deal.findUnique({
      where: { id: params.id },
      include: {
        owner: true,
        contact: true,
        company: true,
        activities: { include: { user: true }, orderBy: { date: "desc" } },
      },
    })

    if (!deal) return NextResponse.json({ error: "Not found" }, { status: 404 })
    return NextResponse.json(deal)
  } catch (error) {
    console.error("GET /api/deals/[id] error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json()
    const validated = dealSchema.parse(body)

    const deal = await prisma.deal.update({
      where: { id: params.id },
      data: {
        title: validated.title,
        value: validated.value || null,
        stage: validated.stage,
        probability: validated.probability || null,
        expectedCloseDate: validated.expectedCloseDate ? new Date(validated.expectedCloseDate) : null,
        contactId: validated.contactId || null,
        companyId: validated.companyId || null,
        notes: validated.notes || null,
      },
      include: { owner: true, contact: true, company: true },
    })

    return NextResponse.json(deal)
  } catch (error) {
    console.error("PUT /api/deals/[id] error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    await prisma.deal.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/deals/[id] error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
