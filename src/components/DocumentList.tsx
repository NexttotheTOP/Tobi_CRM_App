'use client'

import { Document } from '@/types/database'
import { createClient } from '@/lib/supabase'
import { FileText, Image, Receipt, Download, Trash2, Loader2 } from 'lucide-react'
import { useState } from 'react'

interface DocumentListProps {
  documents: Document[]
  onDelete: (id: string) => void
}

/**
 * Displays a list of uploaded documents with download/delete actions.
 * Groups documents by type (invoices, quotes, photos).
 */
export default function DocumentList({ documents, onDelete }: DocumentListProps) {
  const [deleting, setDeleting] = useState<string | null>(null)
  const supabase = createClient()

  const getIcon = (type: string) => {
    switch (type) {
      case 'invoice':
        return <Receipt className="w-5 h-5" />
      case 'quote':
        return <FileText className="w-5 h-5" />
      case 'photo':
        return <Image className="w-5 h-5" />
      default:
        return <FileText className="w-5 h-5" />
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'invoice':
        return 'Factuur'
      case 'quote':
        return 'Offerte'
      case 'photo':
        return 'Foto'
      default:
        return type
    }
  }

  const handleDownload = async (doc: Document) => {
    const { data } = await supabase.storage
      .from('documents')
      .createSignedUrl(doc.file_path, 60) // 60 seconds

    if (data?.signedUrl) {
      window.open(data.signedUrl, '_blank')
    }
  }

  const handleDelete = async (doc: Document) => {
    if (!confirm(`Weet je zeker dat je "${doc.file_name}" wilt verwijderen?`)) {
      return
    }

    setDeleting(doc.id)

    // Delete from storage
    await supabase.storage.from('documents').remove([doc.file_path])

    // Delete from database
    await supabase.from('documents').delete().eq('id', doc.id)

    onDelete(doc.id)
    setDeleting(null)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('nl-BE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  if (documents.length === 0) {
    return (
      <div className="text-center py-8 text-muted">
        <FileText className="w-10 h-10 mx-auto mb-3 opacity-50" />
        <p>Nog geen documenten geüpload</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {documents.map((doc) => (
        <div
          key={doc.id}
          className="flex items-center gap-3 p-3 bg-background rounded-lg border border-border group hover:border-primary/30 transition-colors"
        >
          <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
            {getIcon(doc.type)}
          </div>

          <div className="flex-1 min-w-0">
            <p className="font-medium text-foreground truncate">{doc.file_name}</p>
            <p className="text-sm text-muted">
              {getTypeLabel(doc.type)} • {formatDate(doc.uploaded_at)}
            </p>
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => handleDownload(doc)}
              className="p-2 text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
              title="Downloaden"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleDelete(doc)}
              disabled={deleting === doc.id}
              className="p-2 text-muted hover:text-danger hover:bg-danger/10 rounded-lg transition-colors disabled:opacity-50"
              title="Verwijderen"
            >
              {deleting === doc.id ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
