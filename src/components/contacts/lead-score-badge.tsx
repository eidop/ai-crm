import { cn } from "@/lib/utils"

interface LeadScoreBadgeProps {
  score?: number | null
}

export function LeadScoreBadge({ score }: LeadScoreBadgeProps) {
  if (score == null) return <span className="text-muted-foreground text-sm">-</span>

  const color =
    score >= 80
      ? "bg-green-100 text-green-800"
      : score >= 60
      ? "bg-blue-100 text-blue-800"
      : score >= 40
      ? "bg-yellow-100 text-yellow-800"
      : "bg-red-100 text-red-800"

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        color
      )}
    >
      {score}
    </span>
  )
}
