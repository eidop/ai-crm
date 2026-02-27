import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { activitySchema } from "@/lib/validators"

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const contactId = searchParams.get("contactId") || ""
    const dealId = searchParams.get("dealId") || ""
    const limit = parseInt(searchParams.get("limit") || "50")

    const where: Record<string, unknown> = {}
    if (contactId) where.contactId = contactId
    if (dealId) where.dealId = dealId

    const activities = await prisma.activity.findMany({
      where,
      include: { user: true, contact: true, deal: true },
      orderBy: { date: "desc" },
      take: limit,
    })

    return NextResponse.json(activities)
  } catch (error) {
    console.error("GET /api/activities error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json()
    const validated = activitySchema.parse(body)

    const activity = await prisma.activity.create({
      data: {
        type: validated.type,
        subject: validated.subject,
        description: validated.description || null,
        date: validated.date ? new Date(validated.date) : new Date(),
        contactId: validated.contactId || null,
        dealId: validated.dealId || null,
        userId: session.user.id,
      },
      include: { user: true, contact: true, deal: true },
    })

    return NextResponse.json(activity, { status: 201 })
  } catch (error) {
    console.error("POST /api/activities error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
