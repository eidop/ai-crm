import { z } from "zod"

export const contactSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  title: z.string().optional().or(z.literal("")),
  source: z.enum(["WEBSITE", "REFERRAL", "LINKEDIN", "COLD_CALL", "CONFERENCE", "OTHER"]).default("OTHER"),
  status: z.enum(["ACTIVE", "INACTIVE", "LEAD", "CUSTOMER", "CHURNED"]).default("LEAD"),
  companyId: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
})

export const companySchema = z.object({
  name: z.string().min(1, "Company name is required"),
  industry: z.string().optional().or(z.literal("")),
  website: z.string().optional().or(z.literal("")),
  size: z.enum(["STARTUP", "SMALL", "MEDIUM", "LARGE", "ENTERPRISE"]).optional().nullable(),
  address: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
})

export const dealSchema = z.object({
  title: z.string().min(1, "Deal title is required"),
  value: z.coerce.number().min(0).optional().nullable(),
  stage: z.enum(["LEAD", "QUALIFIED", "PROPOSAL", "NEGOTIATION", "CLOSED_WON", "CLOSED_LOST"]).default("LEAD"),
  probability: z.coerce.number().min(0).max(100).optional().nullable(),
  expectedCloseDate: z.string().optional().or(z.literal("")),
  contactId: z.string().optional().or(z.literal("")),
  companyId: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
})

export const activitySchema = z.object({
  type: z.enum(["CALL", "EMAIL", "MEETING", "NOTE"]),
  subject: z.string().min(1, "Subject is required"),
  description: z.string().optional().or(z.literal("")),
  date: z.string().optional(),
  contactId: z.string().optional().or(z.literal("")),
  dealId: z.string().optional().or(z.literal("")),
})

export const taskSchema = z.object({
  title: z.string().min(1, "Task title is required"),
  description: z.string().optional().or(z.literal("")),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE", "CANCELLED"]).default("TODO"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  dueDate: z.string().optional().or(z.literal("")),
  assigneeId: z.string().optional().or(z.literal("")),
})

export type ContactFormData = z.infer<typeof contactSchema>
export type CompanyFormData = z.infer<typeof companySchema>
export type DealFormData = z.infer<typeof dealSchema>
export type ActivityFormData = z.infer<typeof activitySchema>
export type TaskFormData = z.infer<typeof taskSchema>
