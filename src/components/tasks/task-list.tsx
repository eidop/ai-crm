"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { TASK_STATUS_LABELS, TASK_STATUS_COLORS, PRIORITY_LABELS, PRIORITY_COLORS } from "@/lib/constants"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { toast } from "sonner"
import { Trash2, Calendar } from "lucide-react"
import { format, isPast, isToday } from "date-fns"

interface Task {
  id: string
  title: string
  description?: string | null
  status: string
  priority: string
  dueDate?: string | null
  assignee?: { name: string } | null
  creator?: { name: string }
}

export function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState("")
  const [priorityFilter, setPriorityFilter] = useState("")
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    fetchTasks()
  }, [statusFilter, priorityFilter])

  async function fetchTasks() {
    setLoading(true)
    const params = new URLSearchParams()
    if (statusFilter) params.set("status", statusFilter)
    if (priorityFilter) params.set("priority", priorityFilter)

    const res = await fetch(`/api/tasks?${params}`)
    const data = await res.json()
    setTasks(data)
    setLoading(false)
  }

  async function toggleStatus(taskId: string, currentStatus: string) {
    const newStatus = currentStatus === "DONE" ? "TODO" : "DONE"
    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      toast.success(`Task marked as ${newStatus === "DONE" ? "done" : "to do"}`)
      fetchTasks()
    } catch {
      toast.error("Failed to update task")
    }
  }

  async function handleDelete() {
    if (!deleteId) return
    setDeleting(true)
    try {
      await fetch(`/api/tasks/${deleteId}`, { method: "DELETE" })
      toast.success("Task deleted")
      fetchTasks()
    } catch {
      toast.error("Failed to delete task")
    } finally {
      setDeleting(false)
      setDeleteId(null)
    }
  }

  function getDueDateColor(dateStr: string) {
    const date = new Date(dateStr)
    if (isPast(date) && !isToday(date)) return "text-red-600"
    if (isToday(date)) return "text-orange-600"
    return "text-muted-foreground"
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v === "ALL" ? "" : v)}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            {Object.entries(TASK_STATUS_LABELS).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v === "ALL" ? "" : v)}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Priority" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Priorities</SelectItem>
            {Object.entries(PRIORITY_LABELS).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <p className="text-center text-muted-foreground py-8">Loading...</p>
      ) : tasks.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">No tasks found</p>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <Card key={task.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <Checkbox
                  checked={task.status === "DONE"}
                  onCheckedChange={() => toggleStatus(task.id, task.status)}
                />
                <div className="flex-1 min-w-0">
                  <p className={`font-medium ${task.status === "DONE" ? "line-through text-muted-foreground" : ""}`}>
                    {task.title}
                  </p>
                  {task.description && (
                    <p className="text-sm text-muted-foreground truncate">{task.description}</p>
                  )}
                  <div className="flex items-center gap-3 mt-1">
                    {task.dueDate && (
                      <span className={`text-xs flex items-center gap-1 ${getDueDateColor(task.dueDate)}`}>
                        <Calendar className="h-3 w-3" />
                        {format(new Date(task.dueDate), "MMM d, yyyy")}
                      </span>
                    )}
                    {task.assignee && (
                      <span className="text-xs text-muted-foreground">
                        Assigned to {task.assignee.name}
                      </span>
                    )}
                  </div>
                </div>
                <Badge className={PRIORITY_COLORS[task.priority]} variant="secondary">
                  {PRIORITY_LABELS[task.priority]}
                </Badge>
                <Badge className={TASK_STATUS_COLORS[task.status]} variant="secondary">
                  {TASK_STATUS_LABELS[task.status]}
                </Badge>
                <Button size="icon" variant="ghost" onClick={() => setDeleteId(task.id)}>
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Delete Task"
        description="Are you sure you want to delete this task?"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
