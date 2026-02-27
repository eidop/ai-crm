import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { companySchema } from "@/lib/validators"

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const company = await prisma.company.findUnique({
      where: { id: params.id },
      include: {
        owner: true,
        contacts: { include: { owner: true } },
        deals: { include: { owner: true } },
      },
    })

    if (!company) return NextResponse.json({ error: "Not found" }, { status: 404 })
    return NextResponse.json(company)
  } catch (error) {
    console.error("GET /api/companies/[id] error:", error)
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
    const validated = companySchema.parse(body)

    const company = await prisma.company.update({
      where: { id: params.id },
      data: {
        ...validated,
        industry: validated.industry || null,
        website: validated.website || null,
        size: validated.size || null,
        address: validated.address || null,
        notes: validated.notes || null,
      },
      include: { owner: true },
    })

    return NextResponse.json(company)
  } catch (error) {
    console.error("PUT /api/companies/[id] error:", error)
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

    await prisma.company.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/companies/[id] error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
