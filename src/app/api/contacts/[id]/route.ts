import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { contactSchema } from "@/lib/validators"

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const contact = await prisma.contact.findUnique({
      where: { id: params.id },
      include: {
        company: true,
        owner: true,
        activities: { include: { user: true }, orderBy: { date: "desc" } },
        deals: { include: { owner: true } },
      },
    })

    if (!contact) return NextResponse.json({ error: "Not found" }, { status: 404 })
    return NextResponse.json(contact)
  } catch (error) {
    console.error("GET /api/contacts/[id] error:", error)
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
    const validated = contactSchema.parse(body)

    const contact = await prisma.contact.update({
      where: { id: params.id },
      data: {
        ...validated,
        email: validated.email || null,
        phone: validated.phone || null,
        title: validated.title || null,
        companyId: validated.companyId || null,
        notes: validated.notes || null,
      },
      include: { company: true, owner: true },
    })

    return NextResponse.json(contact)
  } catch (error) {
    console.error("PUT /api/contacts/[id] error:", error)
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

    await prisma.contact.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("DELETE /api/contacts/[id] error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
