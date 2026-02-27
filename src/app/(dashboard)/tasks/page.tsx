"use client"

import { useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { TaskList } from "@/components/tasks/task-list"
import { TaskForm } from "@/components/tasks/task-form"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default function TasksPage() {
  const [formOpen, setFormOpen] = useState(false)

  return (
    <div>
      <PageHeader
        title="Tasks"
        description="Manage your tasks and to-dos"
        action={
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> New Task
          </Button>
        }
      />
      <TaskList />
      <TaskForm open={formOpen} onOpenChange={setFormOpen} />
    </div>
  )
}
