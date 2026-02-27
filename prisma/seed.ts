import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  // Clean existing data
  await prisma.activity.deleteMany()
  await prisma.task.deleteMany()
  await prisma.deal.deleteMany()
  await prisma.contact.deleteMany()
  await prisma.company.deleteMany()
  await prisma.user.deleteMany()

  const hashedPassword = await bcrypt.hash("password123", 10)

  // Create users
  const admin = await prisma.user.create({
    data: {
      email: "admin@crm.com",
      name: "Admin User",
      password: hashedPassword,
      role: "ADMIN",
    },
  })

  const sarah = await prisma.user.create({
    data: {
      email: "sarah@crm.com",
      name: "Sarah Johnson",
      password: hashedPassword,
      role: "MEMBER",
    },
  })

  const mike = await prisma.user.create({
    data: {
      email: "mike@crm.com",
      name: "Mike Chen",
      password: hashedPassword,
      role: "MEMBER",
    },
  })

  const users = [admin, sarah, mike]

  // Create companies
  const companies = await Promise.all([
    prisma.company.create({ data: { name: "Acme Corp", industry: "Technology", website: "https://acme.com", size: "LARGE", address: "123 Tech Blvd, San Francisco, CA", ownerId: admin.id } }),
    prisma.company.create({ data: { name: "Globex Inc", industry: "Manufacturing", website: "https://globex.com", size: "ENTERPRISE", address: "456 Industrial Ave, Detroit, MI", ownerId: sarah.id } }),
    prisma.company.create({ data: { name: "Initech", industry: "Software", website: "https://initech.com", size: "MEDIUM", address: "789 Office Park, Austin, TX", ownerId: mike.id } }),
    prisma.company.create({ data: { name: "Umbrella Corp", industry: "Healthcare", website: "https://umbrella.com", size: "ENTERPRISE", address: "321 Bio Lane, Boston, MA", ownerId: admin.id } }),
    prisma.company.create({ data: { name: "Stark Industries", industry: "Engineering", website: "https://stark.com", size: "LARGE", address: "555 Innovation Dr, New York, NY", ownerId: sarah.id } }),
    prisma.company.create({ data: { name: "Wayne Enterprises", industry: "Finance", website: "https://wayne.com", size: "ENTERPRISE", address: "1 Gotham Plaza, Gotham City", ownerId: mike.id } }),
    prisma.company.create({ data: { name: "Pied Piper", industry: "Technology", website: "https://piedpiper.com", size: "STARTUP", address: "5230 Newell Road, Palo Alto, CA", ownerId: admin.id } }),
    prisma.company.create({ data: { name: "Hooli", industry: "Technology", website: "https://hooli.com", size: "ENTERPRISE", address: "1 Hooli Way, Mountain View, CA", ownerId: sarah.id } }),
    prisma.company.create({ data: { name: "Dunder Mifflin", industry: "Paper & Supplies", website: "https://dundermifflin.com", size: "SMALL", address: "1725 Slough Ave, Scranton, PA", ownerId: mike.id } }),
    prisma.company.create({ data: { name: "Sterling Cooper", industry: "Advertising", website: "https://sterlingcooper.com", size: "MEDIUM", address: "405 Madison Ave, New York, NY", ownerId: admin.id } }),
  ])

  // Create contacts
  const contactsData = [
    { firstName: "John", lastName: "Smith", email: "john.smith@acme.com", phone: "+1-555-0101", title: "CTO", source: "REFERRAL", status: "CUSTOMER", leadScore: 85, companyId: companies[0].id, ownerId: admin.id },
    { firstName: "Emily", lastName: "Davis", email: "emily.davis@globex.com", phone: "+1-555-0102", title: "VP of Sales", source: "LINKEDIN", status: "ACTIVE", leadScore: 72, companyId: companies[1].id, ownerId: sarah.id },
    { firstName: "Michael", lastName: "Brown", email: "m.brown@initech.com", phone: "+1-555-0103", title: "CEO", source: "CONFERENCE", status: "LEAD", leadScore: 45, companyId: companies[2].id, ownerId: mike.id },
    { firstName: "Jessica", lastName: "Wilson", email: "j.wilson@umbrella.com", phone: "+1-555-0104", title: "Head of Procurement", source: "WEBSITE", status: "CUSTOMER", leadScore: 90, companyId: companies[3].id, ownerId: admin.id },
    { firstName: "David", lastName: "Taylor", email: "d.taylor@stark.com", phone: "+1-555-0105", title: "Engineering Manager", source: "REFERRAL", status: "ACTIVE", leadScore: 68, companyId: companies[4].id, ownerId: sarah.id },
    { firstName: "Sarah", lastName: "Martinez", email: "s.martinez@wayne.com", phone: "+1-555-0106", title: "CFO", source: "LINKEDIN", status: "LEAD", leadScore: 55, companyId: companies[5].id, ownerId: mike.id },
    { firstName: "James", lastName: "Anderson", email: "j.anderson@piedpiper.com", phone: "+1-555-0107", title: "Founder", source: "CONFERENCE", status: "ACTIVE", leadScore: 78, companyId: companies[6].id, ownerId: admin.id },
    { firstName: "Lisa", lastName: "Thomas", email: "l.thomas@hooli.com", phone: "+1-555-0108", title: "VP of Engineering", source: "COLD_CALL", status: "INACTIVE", leadScore: 30, companyId: companies[7].id, ownerId: sarah.id },
    { firstName: "Robert", lastName: "Jackson", email: "r.jackson@dundermifflin.com", phone: "+1-555-0109", title: "Regional Manager", source: "WEBSITE", status: "CUSTOMER", leadScore: 65, companyId: companies[8].id, ownerId: mike.id },
    { firstName: "Amanda", lastName: "White", email: "a.white@sterlingcooper.com", phone: "+1-555-0110", title: "Creative Director", source: "REFERRAL", status: "ACTIVE", leadScore: 82, companyId: companies[9].id, ownerId: admin.id },
    { firstName: "Chris", lastName: "Harris", email: "c.harris@acme.com", phone: "+1-555-0111", title: "Product Manager", source: "LINKEDIN", status: "LEAD", leadScore: 40, companyId: companies[0].id, ownerId: sarah.id },
    { firstName: "Jennifer", lastName: "Clark", email: "j.clark@globex.com", phone: "+1-555-0112", title: "Operations Director", source: "CONFERENCE", status: "CUSTOMER", leadScore: 88, companyId: companies[1].id, ownerId: mike.id },
    { firstName: "Daniel", lastName: "Lewis", email: "d.lewis@initech.com", phone: "+1-555-0113", title: "Software Architect", source: "WEBSITE", status: "ACTIVE", leadScore: 60, companyId: companies[2].id, ownerId: admin.id },
    { firstName: "Rachel", lastName: "Robinson", email: "r.robinson@umbrella.com", phone: "+1-555-0114", title: "Research Director", source: "REFERRAL", status: "LEAD", leadScore: 52, companyId: companies[3].id, ownerId: sarah.id },
    { firstName: "Kevin", lastName: "Walker", email: "k.walker@stark.com", phone: "+1-555-0115", title: "Technical Lead", source: "LINKEDIN", status: "ACTIVE", leadScore: 75, companyId: companies[4].id, ownerId: mike.id },
    { firstName: "Maria", lastName: "Young", email: "m.young@wayne.com", phone: "+1-555-0116", title: "Investment Director", source: "COLD_CALL", status: "INACTIVE", leadScore: 35, companyId: companies[5].id, ownerId: admin.id },
    { firstName: "Thomas", lastName: "King", email: "t.king@piedpiper.com", phone: "+1-555-0117", title: "CTO", source: "CONFERENCE", status: "CUSTOMER", leadScore: 92, companyId: companies[6].id, ownerId: sarah.id },
    { firstName: "Nicole", lastName: "Wright", email: "n.wright@hooli.com", phone: "+1-555-0118", title: "Director of Strategy", source: "WEBSITE", status: "LEAD", leadScore: 48, companyId: companies[7].id, ownerId: mike.id },
    { firstName: "Steven", lastName: "Lopez", email: "s.lopez@dundermifflin.com", phone: "+1-555-0119", title: "Sales Rep", source: "REFERRAL", status: "ACTIVE", leadScore: 70, companyId: companies[8].id, ownerId: admin.id },
    { firstName: "Laura", lastName: "Hill", email: "l.hill@sterlingcooper.com", phone: "+1-555-0120", title: "Account Executive", source: "LINKEDIN", status: "CUSTOMER", leadScore: 80, companyId: companies[9].id, ownerId: sarah.id },
    { firstName: "Andrew", lastName: "Scott", email: "a.scott@acme.com", phone: "+1-555-0121", title: "Sales Director", source: "CONFERENCE", status: "ACTIVE", leadScore: 77, companyId: companies[0].id, ownerId: mike.id },
    { firstName: "Patricia", lastName: "Green", email: "p.green@globex.com", phone: "+1-555-0122", title: "HR Director", source: "COLD_CALL", status: "LEAD", leadScore: 42, companyId: companies[1].id, ownerId: admin.id },
    { firstName: "Mark", lastName: "Adams", email: "m.adams@initech.com", phone: "+1-555-0123", title: "VP of Product", source: "WEBSITE", status: "CUSTOMER", leadScore: 86, companyId: companies[2].id, ownerId: sarah.id },
    { firstName: "Karen", lastName: "Baker", email: "k.baker@umbrella.com", phone: "+1-555-0124", title: "Lab Director", source: "REFERRAL", status: "ACTIVE", leadScore: 63, companyId: companies[3].id, ownerId: mike.id },
    { firstName: "Paul", lastName: "Gonzalez", email: "p.gonzalez@stark.com", phone: "+1-555-0125", title: "DevOps Lead", source: "LINKEDIN", status: "LEAD", leadScore: 50, companyId: companies[4].id, ownerId: admin.id },
    { firstName: "Nancy", lastName: "Nelson", email: "n.nelson@wayne.com", phone: "+1-555-0126", title: "Legal Counsel", source: "CONFERENCE", status: "INACTIVE", leadScore: 38, companyId: companies[5].id, ownerId: sarah.id },
    { firstName: "George", lastName: "Carter", email: "g.carter@piedpiper.com", phone: "+1-555-0127", title: "Marketing Lead", source: "WEBSITE", status: "CUSTOMER", leadScore: 73, companyId: companies[6].id, ownerId: mike.id },
    { firstName: "Sandra", lastName: "Mitchell", email: "s.mitchell@hooli.com", phone: "+1-555-0128", title: "Data Scientist", source: "REFERRAL", status: "ACTIVE", leadScore: 67, companyId: companies[7].id, ownerId: admin.id },
    { firstName: "Brian", lastName: "Perez", email: "b.perez@dundermifflin.com", phone: "+1-555-0129", title: "Asst. Regional Manager", source: "COLD_CALL", status: "LEAD", leadScore: 44, companyId: companies[8].id, ownerId: sarah.id },
    { firstName: "Dorothy", lastName: "Roberts", email: "d.roberts@sterlingcooper.com", phone: "+1-555-0130", title: "Media Buyer", source: "LINKEDIN", status: "ACTIVE", leadScore: 58, companyId: companies[9].id, ownerId: mike.id },
  ]

  const contacts = await Promise.all(
    contactsData.map((c) => prisma.contact.create({ data: c }))
  )

  // Create deals
  const dealsData = [
    { title: "Acme Enterprise License", value: 150000, stage: "NEGOTIATION", probability: 70, ownerId: admin.id, contactId: contacts[0].id, companyId: companies[0].id },
    { title: "Globex Platform Upgrade", value: 85000, stage: "PROPOSAL", probability: 55, ownerId: sarah.id, contactId: contacts[1].id, companyId: companies[1].id },
    { title: "Initech Cloud Migration", value: 200000, stage: "QUALIFIED", probability: 40, ownerId: mike.id, contactId: contacts[2].id, companyId: companies[2].id },
    { title: "Umbrella Security Suite", value: 320000, stage: "CLOSED_WON", probability: 100, ownerId: admin.id, contactId: contacts[3].id, companyId: companies[3].id },
    { title: "Stark Engineering Tools", value: 95000, stage: "LEAD", probability: 20, ownerId: sarah.id, contactId: contacts[4].id, companyId: companies[4].id },
    { title: "Wayne Financial Platform", value: 450000, stage: "NEGOTIATION", probability: 65, ownerId: mike.id, contactId: contacts[5].id, companyId: companies[5].id },
    { title: "Pied Piper API License", value: 35000, stage: "CLOSED_WON", probability: 100, ownerId: admin.id, contactId: contacts[6].id, companyId: companies[6].id },
    { title: "Hooli Analytics Suite", value: 175000, stage: "PROPOSAL", probability: 50, ownerId: sarah.id, contactId: contacts[7].id, companyId: companies[7].id },
    { title: "Dunder Mifflin SaaS", value: 25000, stage: "QUALIFIED", probability: 35, ownerId: mike.id, contactId: contacts[8].id, companyId: companies[8].id },
    { title: "Sterling Cooper CRM", value: 60000, stage: "LEAD", probability: 15, ownerId: admin.id, contactId: contacts[9].id, companyId: companies[9].id },
    { title: "Acme Support Contract", value: 45000, stage: "CLOSED_WON", probability: 100, ownerId: sarah.id, contactId: contacts[10].id, companyId: companies[0].id },
    { title: "Globex Training Program", value: 30000, stage: "PROPOSAL", probability: 60, ownerId: mike.id, contactId: contacts[11].id, companyId: companies[1].id },
    { title: "Umbrella Research Platform", value: 280000, stage: "NEGOTIATION", probability: 75, ownerId: admin.id, contactId: contacts[13].id, companyId: companies[3].id },
    { title: "Wayne Investment Dashboard", value: 120000, stage: "CLOSED_LOST", probability: 0, ownerId: sarah.id, contactId: contacts[15].id, companyId: companies[5].id },
    { title: "Hooli Data Pipeline", value: 210000, stage: "QUALIFIED", probability: 45, ownerId: mike.id, contactId: contacts[17].id, companyId: companies[7].id },
  ]

  const deals = await Promise.all(
    dealsData.map((d) =>
      prisma.deal.create({
        data: {
          ...d,
          expectedCloseDate: new Date(Date.now() + Math.random() * 90 * 24 * 60 * 60 * 1000),
        },
      })
    )
  )

  // Create activities
  const activityTypes = ["CALL", "EMAIL", "MEETING", "NOTE"]
  const activitySubjects = [
    "Initial discovery call", "Follow-up email sent", "Product demo meeting",
    "Pricing discussion notes", "Technical requirements review", "Contract negotiation call",
    "Quarterly business review", "Onboarding kickoff", "Support escalation note",
    "Upsell opportunity discussion", "Partnership exploration", "Budget approval follow-up",
    "Feature request discussion", "Renewal conversation", "Executive briefing",
    "Implementation planning", "ROI analysis review", "Competitive evaluation",
    "Integration requirements", "Security assessment meeting",
  ]

  const activities = []
  for (let i = 0; i < 40; i++) {
    const contactIndex = i % contacts.length
    const dealIndex = i % deals.length
    const userIndex = i % users.length
    const typeIndex = i % activityTypes.length

    activities.push(
      prisma.activity.create({
        data: {
          type: activityTypes[typeIndex],
          subject: activitySubjects[i % activitySubjects.length],
          description: `Detailed notes for: ${activitySubjects[i % activitySubjects.length]}. Key points discussed and action items recorded.`,
          date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
          userId: users[userIndex].id,
          contactId: contacts[contactIndex].id,
          dealId: deals[dealIndex].id,
        },
      })
    )
  }
  await Promise.all(activities)

  // Create tasks
  const taskStatuses = ["TODO", "IN_PROGRESS", "DONE", "TODO"]
  const taskPriorities = ["LOW", "MEDIUM", "HIGH", "URGENT"]
  const taskTitles = [
    "Send proposal to client", "Follow up on meeting notes", "Prepare demo environment",
    "Update CRM records", "Schedule quarterly review", "Review contract terms",
    "Create presentation deck", "Send pricing breakdown", "Research competitor offerings",
    "Prepare onboarding materials", "Update sales forecast", "Review support tickets",
    "Plan team training session", "Conduct customer survey", "Analyze pipeline metrics",
    "Prepare board report", "Update knowledge base", "Review integration requirements",
    "Schedule stakeholder meeting", "Finalize Q1 targets",
  ]

  const tasks = []
  for (let i = 0; i < 20; i++) {
    const creatorIndex = i % users.length
    const assigneeIndex = (i + 1) % users.length

    tasks.push(
      prisma.task.create({
        data: {
          title: taskTitles[i],
          description: `Task details for: ${taskTitles[i]}`,
          status: taskStatuses[i % taskStatuses.length],
          priority: taskPriorities[i % taskPriorities.length],
          dueDate: new Date(Date.now() + (i - 5) * 24 * 60 * 60 * 1000),
          creatorId: users[creatorIndex].id,
          assigneeId: users[assigneeIndex].id,
        },
      })
    )
  }
  await Promise.all(tasks)

  console.log("Seed completed successfully!")
  console.log(`Created: ${users.length} users, ${companies.length} companies, ${contacts.length} contacts, ${deals.length} deals, 40 activities, 20 tasks`)
  console.log("Login credentials: admin@crm.com / password123")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
