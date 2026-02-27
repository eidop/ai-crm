"use client"

import { format } from "date-fns"
import { ACTIVITY_TYPE_LABELS, ACTIVITY_TYPE_COLORS } from "@/lib/constants"
import { Badge } from "@/components/ui/badge"
import { Phone, Mail, Calendar, FileText } from "lucide-react"

const ACTIVITY_ICONS: Record<string, React.ElementType> = {
  CALL: Phone,
  EMAIL: Mail,
  MEETING: Calendar,
  NOTE: FileText,
}

interface Activity {
  id: string
  type: string
  subject: string
  description?: string | null
  date: string
  user?: { name: string }
}

interface ActivityTimelineProps {
  activities: Activity[]
}

export function ActivityTimeline({ activities }: ActivityTimelineProps) {
  if (activities.length === 0) {
    return (
      <p className="text-center text-muted-foreground py-4">
        No activities yet
      </p>
    )
  }

  return (
    <div className="space-y-4">
      {activities.map((activity) => {
        const Icon = ACTIVITY_ICONS[activity.type] || FileText
        return (
          <div key={activity.id} className="flex gap-3">
            <div className="flex-shrink-0 mt-1">
              <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                <Icon className="h-4 w-4 text-gray-600" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Badge className={ACTIVITY_TYPE_COLORS[activity.type]} variant="secondary">
                  {ACTIVITY_TYPE_LABELS[activity.type]}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {format(new Date(activity.date), "MMM d, yyyy 'at' h:mm a")}
                </span>
              </div>
              <p className="font-medium text-sm">{activity.subject}</p>
              {activity.description && (
                <p className="text-sm text-muted-foreground mt-1">{activity.description}</p>
              )}
              {activity.user && (
                <p className="text-xs text-muted-foreground mt-1">by {activity.user.name}</p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
