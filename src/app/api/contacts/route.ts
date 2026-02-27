import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { contactSchema } from "@/lib/validators"

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "10")
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status") || ""
    const source = searchParams.get("source") || ""

    const where: Record<string, unknown> = {}
    if (search) {
      where.OR = [
        { firstName: { contains: search} },
        { lastName: { contains: search} },
        { email: { contains: search} },
      ]
    }
    if (status) where.status = status
    if (source) where.source = source

    const [data, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        include: { company: true, owner: true },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.contact.count({ where }),
    ])

    return NextResponse.json({
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    })
  } catch (error) {
    console.error("GET /api/contacts error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json()
    const validated = contactSchema.parse(body)

    const contact = await prisma.contact.create({
      data: {
        ...validated,
        email: validated.email || null,
        phone: validated.phone || null,
        title: validated.title || null,
        companyId: validated.companyId || null,
        notes: validated.notes || null,
        ownerId: session.user.id,
      },
      include: { company: true, owner: true },
    })

    return NextResponse.json(contact, { status: 201 })
  } catch (error) {
    console.error("POST /api/contacts error:", error)
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json({ error: "Validation failed", details: error }, { status: 400 })
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
