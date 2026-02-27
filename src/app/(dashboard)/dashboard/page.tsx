"use client"

import { useEffect, useState } from "react"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { PipelineSummary } from "@/components/dashboard/pipeline-summary"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { AIInsightsCard } from "@/components/dashboard/ai-insights-card"

interface DashboardData {
  stats: {
    totalContacts: number
    activeDeals: number
    pipelineValue: number
    wonRevenue: number
    tasksDueToday: number
  }
  stages: Record<string, { count: number; value: number }>
  recentActivities: Array<{
    id: string
    type: string
    subject: string
    date: string
    user?: { name: string }
    contact?: { firstName: string; lastName: string } | null
  }>
  insights: {
    topDeals: Array<{ title: string; value: number; probability: number }>
    atRiskDeals: number
    hotLeads: number
    avgDealSize: number
  }
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const [contactsRes, dealsRes, activitiesRes, tasksRes] = await Promise.all([
          fetch("/api/contacts?pageSize=1"),
          fetch("/api/deals"),
          fetch("/api/activities?limit=10"),
          fetch("/api/tasks"),
        ])

        const contacts = await contactsRes.json()
        const deals = await dealsRes.json()
        const activitiesRaw = await activitiesRes.json()
        const activities = Array.isArray(activitiesRaw) ? activitiesRaw : []
        const tasks = await tasksRes.json()

        const dealsArray = Array.isArray(deals) ? deals : []
        const tasksArray = Array.isArray(tasks) ? tasks : []

        const activeStages = ["LEAD", "QUALIFIED", "PROPOSAL", "NEGOTIATION"]
        const activeDeals = dealsArray.filter((d: { stage: string }) => activeStages.includes(d.stage))
        const pipelineValue = activeDeals.reduce((sum: number, d: { value?: number }) => sum + (d.value || 0), 0)
        const wonDeals = dealsArray.filter((d: { stage: string }) => d.stage === "CLOSED_WON")
        const wonRevenue = wonDeals.reduce((sum: number, d: { value?: number }) => sum + (d.value || 0), 0)

        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)
        const tasksDueToday = tasksArray.filter((t: { dueDate?: string; status: string }) => {
          if (!t.dueDate || t.status === "DONE") return false
          const d = new Date(t.dueDate)
          return d >= today && d < tomorrow
        }).length

        const stages: Record<string, { count: number; value: number }> = {}
        for (const deal of dealsArray) {
          if (!stages[deal.stage]) stages[deal.stage] = { count: 0, value: 0 }
          stages[deal.stage].count++
          stages[deal.stage].value += deal.value || 0
        }

        // AI Insights
        const topDeals = dealsArray
          .filter((d: { probability?: number; stage: string }) => d.probability && d.probability >= 60 && d.stage !== "CLOSED_WON" && d.stage !== "CLOSED_LOST")
          .sort((a: { probability: number }, b: { probability: number }) => b.probability - a.probability)
          .slice(0, 3)
          .map((d: { title: string; value?: number; probability?: number }) => ({
            title: d.title,
            value: d.value || 0,
            probability: d.probability || 0,
          }))

        const atRiskDeals = dealsArray.filter((d: { probability?: number; stage: string }) =>
          d.probability && d.probability < 40 && ["PROPOSAL", "NEGOTIATION"].includes(d.stage)
        ).length

        const contactsAll = await fetch("/api/contacts?pageSize=100").then(r => r.json())
        const hotLeads = (contactsAll.data || []).filter((c: { leadScore?: number }) => c.leadScore && c.leadScore > 80).length

        const dealsWithValue = dealsArray.filter((d: { value?: number }) => d.value && d.value > 0)
        const avgDealSize = dealsWithValue.length > 0
          ? Math.round(dealsWithValue.reduce((sum: number, d: { value: number }) => sum + d.value, 0) / dealsWithValue.length)
          : 0

        setData({
          stats: {
            totalContacts: contacts.total || 0,
            activeDeals: activeDeals.length,
            pipelineValue,
            wonRevenue,
            tasksDueToday,
          },
          stages,
          recentActivities: activities,
          insights: { topDeals, atRiskDeals, hotLeads, avgDealSize },
        })
      } catch (error) {
        console.error("Dashboard fetch error:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [])

  if (loading) {
    return <div className="flex justify-center py-12">Loading dashboard...</div>
  }

  if (!data) {
    return <div className="flex justify-center py-12">Failed to load dashboard</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your CRM performance</p>
      </div>

      <StatsCards stats={data.stats} />

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <PipelineSummary stages={data.stages} />
          <RecentActivity activities={data.recentActivities} />
        </div>
        <div>
          <AIInsightsCard insights={data.insights} />
        </div>
      </div>
    </div>
  )
}
