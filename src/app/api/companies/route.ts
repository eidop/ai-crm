import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { companySchema } from "@/lib/validators"

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "10")
    const search = searchParams.get("search") || ""

    const where: Record<string, unknown> = {}
    if (search) {
      where.OR = [
        { name: { contains: search} },
        { industry: { contains: search} },
      ]
    }

    const [data, total] = await Promise.all([
      prisma.company.findMany({
        where,
        include: { owner: true, _count: { select: { contacts: true, deals: true } } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.company.count({ where }),
    ])

    return NextResponse.json({
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    })
  } catch (error) {
    console.error("GET /api/companies error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json()
    const validated = companySchema.parse(body)

    const company = await prisma.company.create({
      data: {
        ...validated,
        industry: validated.industry || null,
        website: validated.website || null,
        size: validated.size || null,
        address: validated.address || null,
        notes: validated.notes || null,
        ownerId: session.user.id,
      },
      include: { owner: true },
    })

    return NextResponse.json(company, { status: 201 })
  } catch (error) {
    console.error("POST /api/companies error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
