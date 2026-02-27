"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Brain, Loader2, Sparkles } from "lucide-react"

interface AIDraftPanelProps {
  contactId: string
  contactName: string
  purpose: string
  setPurpose: (purpose: string) => void
  tone: string
  setTone: (tone: string) => void
  onDraftGenerated: (draft: { subject: string; body: string }) => void
}

export function AIDraftPanel({
  contactId,
  contactName,
  purpose,
  setPurpose,
  tone,
  setTone,
  onDraftGenerated,
}: AIDraftPanelProps) {
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState<{ subject: string; body: string } | null>(null)

  async function handleGenerate() {
    if (!contactId || !purpose) return
    setLoading(true)

    try {
      const res = await fetch("/api/ai/email-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contactId, purpose, tone }),
      })

      if (res.ok) {
        const data = await res.json()
        setPreview(data)
      }
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-purple-600" />
          AI Email Drafter
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Purpose</Label>
          <Input
            placeholder="e.g., Follow up on our meeting, Introduce new product..."
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Tone</Label>
          <Select value={tone} onValueChange={setTone}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="professional">Professional</SelectItem>
              <SelectItem value="friendly">Friendly</SelectItem>
              <SelectItem value="persuasive">Persuasive</SelectItem>
              <SelectItem value="formal">Formal</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {contactName && (
          <p className="text-sm text-muted-foreground">
            Drafting for: <span className="font-medium">{contactName}</span>
          </p>
        )}

        <Button
          onClick={handleGenerate}
          disabled={loading || !contactId || !purpose}
          className="w-full"
        >
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Brain className="mr-2 h-4 w-4" />
          )}
          Generate Draft
        </Button>

        {preview && (
          <div className="border rounded-lg p-4 space-y-3 bg-gray-50">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Subject:</p>
              <p className="text-sm font-medium">{preview.subject}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Body:</p>
              <p className="text-sm whitespace-pre-wrap">{preview.body}</p>
            </div>
            <Button size="sm" onClick={() => onDraftGenerated(preview)}>
              Use This Draft
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
