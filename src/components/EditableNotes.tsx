'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { StickyNote, Pencil, Check, X, Loader2 } from 'lucide-react'

interface EditableNotesProps {
  clientId: string
  initialNotes: string | null
  onUpdate: (notes: string) => void
}

/**
 * Inline editable notes component.
 * Displays notes with a pencil icon to enable editing mode.
 * Changes are saved directly to the database.
 */
export default function EditableNotes({ clientId, initialNotes, onUpdate }: EditableNotesProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [notes, setNotes] = useState(initialNotes || '')
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  const handleSave = async () => {
    setSaving(true)

    const { error } = await supabase
      .from('clients')
      .update({ notes })
      .eq('id', clientId)

    if (error) {
      console.error('Error saving notes:', error)
      alert('Er is iets misgegaan bij het opslaan van de notities.')
      setSaving(false)
      return
    }

    onUpdate(notes)
    setIsEditing(false)
    setSaving(false)
  }

  const handleCancel = () => {
    setNotes(initialNotes || '')
    setIsEditing(false)
  }

  return (
    <div className="bg-card-bg rounded-xl border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <StickyNote className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Notities</h2>
        </div>

        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="p-2 text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
            title="Notities bewerken"
          >
            <Pencil className="w-4 h-4" />
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-3">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Voeg notities toe..."
            rows={6}
            className="w-full px-4 py-3 bg-background border border-border rounded-lg text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none transition-all"
            autoFocus
          />
          <div className="flex items-center gap-2 justify-end">
            <button
              onClick={handleCancel}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-muted hover:text-foreground border border-border rounded-lg hover:bg-background transition-colors disabled:opacity-50"
            >
              <X className="w-4 h-4" />
              Annuleren
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              Opslaan
            </button>
          </div>
        </div>
      ) : (
        <>
          {notes ? (
            <p className="text-foreground whitespace-pre-wrap leading-relaxed">{notes}</p>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="w-full py-8 text-muted italic hover:text-primary hover:bg-primary/5 rounded-lg transition-colors cursor-pointer border-2 border-dashed border-border hover:border-primary/30"
            >
              Klik om notities toe te voegen...
            </button>
          )}
        </>
      )}
    </div>
  )
}
