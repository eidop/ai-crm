"use client"

import { useState, useEffect } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { ActivityTimeline } from "@/components/activities/activity-timeline"
import { ActivityForm } from "@/components/activities/activity-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus } from "lucide-react"

export default function ActivitiesPage() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)

  useEffect(() => { fetchActivities() }, [])

  async function fetchActivities() {
    const res = await fetch("/api/activities?limit=100")
    const data = await res.json()
    setActivities(data)
    setLoading(false)
  }

  return (
    <div>
      <PageHeader
        title="Activities"
        description="All activity across your CRM"
        action={
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Log Activity
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Activity Feed</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-muted-foreground py-8">Loading...</p>
          ) : (
            <ActivityTimeline activities={activities} />
          )}
        </CardContent>
      </Card>

      <ActivityForm open={formOpen} onOpenChange={setFormOpen} onSuccess={fetchActivities} />
    </div>
  )
}
