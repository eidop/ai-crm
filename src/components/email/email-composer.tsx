"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AIDraftPanel } from "./ai-draft-panel"
import { toast } from "sonner"

interface Contact {
  id: string
  firstName: string
  lastName: string
  email?: string | null
}

export function EmailComposer() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [selectedContactId, setSelectedContactId] = useState("")
  const [purpose, setPurpose] = useState("")
  const [tone, setTone] = useState("professional")
  const [subject, setSubject] = useState("")
  const [body, setBody] = useState("")

  useEffect(() => {
    fetch("/api/contacts?pageSize=100")
      .then((r) => r.json())
      .then((d) => setContacts(d.data || []))
  }, [])

  const selectedContact = contacts.find((c) => c.id === selectedContactId)

  function handleDraftGenerated(draft: { subject: string; body: string }) {
    setSubject(draft.subject)
    setBody(draft.body)
    toast.success("AI draft applied")
  }

  function handleCopyToClipboard() {
    const fullEmail = `Subject: ${subject}\n\n${body}`
    navigator.clipboard.writeText(fullEmail)
    toast.success("Email copied to clipboard")
  }

  return (
    <div className="grid grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Compose Email</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>To (Contact)</Label>
            <Select value={selectedContactId} onValueChange={setSelectedContactId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a contact" />
              </SelectTrigger>
              <SelectContent>
                {contacts
                  .filter((c) => c.email)
                  .map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.firstName} {c.lastName} ({c.email})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="body">Body</Label>
            <Textarea
              id="body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={12}
              placeholder="Write your email..."
              className="font-mono text-sm"
            />
          </div>

          <Button onClick={handleCopyToClipboard} disabled={!subject && !body}>
            Copy to Clipboard
          </Button>
        </CardContent>
      </Card>

      <AIDraftPanel
        contactId={selectedContactId}
        contactName={selectedContact ? `${selectedContact.firstName} ${selectedContact.lastName}` : ""}
        purpose={purpose}
        setPurpose={setPurpose}
        tone={tone}
        setTone={setTone}
        onDraftGenerated={handleDraftGenerated}
      />
    </div>
  )
}
