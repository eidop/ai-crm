"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ACTIVITY_TYPE_LABELS, ACTIVITY_TYPE_COLORS } from "@/lib/constants"
import { format } from "date-fns"

interface RecentActivityProps {
  activities: Array<{
    id: string
    type: string
    subject: string
    date: string
    user?: { name: string }
    contact?: { firstName: string; lastName: string } | null
  }>
}

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <p className="text-center text-muted-foreground py-4">No recent activity</p>
        ) : (
          <div className="space-y-3">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3 pb-3 border-b last:border-0">
                <Badge className={ACTIVITY_TYPE_COLORS[activity.type]} variant="secondary">
                  {ACTIVITY_TYPE_LABELS[activity.type]}
                </Badge>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{activity.subject}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {activity.contact && (
                      <p className="text-xs text-muted-foreground">
                        {activity.contact.firstName} {activity.contact.lastName}
                      </p>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(activity.date), "MMM d, h:mm a")}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
