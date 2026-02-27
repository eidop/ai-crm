import {
  Contact,
  Company,
  Deal,
  Activity,
  Task,
  User,
} from "@prisma/client"

export type {
  Contact,
  Company,
  Deal,
  Activity,
  Task,
  User,
}

export type ContactWithRelations = Contact & {
  company?: Company | null
  owner?: User
  activities?: Activity[]
  deals?: Deal[]
}

export type CompanyWithRelations = Company & {
  owner?: User
  contacts?: Contact[]
  deals?: Deal[]
}

export type DealWithRelations = Deal & {
  owner?: User
  contact?: Contact | null
  company?: Company | null
  activities?: Activity[]
}

export type ActivityWithRelations = Activity & {
  user?: User
  contact?: Contact | null
  deal?: Deal | null
}

export type TaskWithRelations = Task & {
  assignee?: User | null
  creator?: User
}

export type PaginatedResponse<T> = {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export type AIResponse = {
  success: boolean
  data?: unknown
  error?: string
}
