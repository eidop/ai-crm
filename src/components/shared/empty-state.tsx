import { Button } from "@/components/ui/button"
import Link from "next/link"
import { LucideIcon, Plus } from "lucide-react"

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  createHref?: string
  createLabel?: string
}

export function EmptyState({ icon: Icon, title, description, createHref, createLabel }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="rounded-full bg-gray-100 p-4 mb-4">
        <Icon className="h-8 w-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium mb-1">{title}</h3>
      <p className="text-muted-foreground mb-4 max-w-sm">{description}</p>
      {createHref && (
        <Button asChild>
          <Link href={createHref}>
            <Plus className="mr-2 h-4 w-4" />
            {createLabel || "Create"}
          </Link>
        </Button>
      )}
    </div>
  )
}
