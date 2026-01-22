'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Client, Document, ClientFormData } from '@/types/database'
import Header from '@/components/Header'
import ClientForm from '@/components/ClientForm'
import DocumentList from '@/components/DocumentList'
import FileUpload from '@/components/FileUpload'
import {
  ArrowLeft,
  MapPin,
  Mail,
  Phone,
  Pencil,
  Trash2,
  Loader2,
  StickyNote,
  FileText,
  X,
} from 'lucide-react'
import Link from 'next/link'

/**
 * Client detail page - Shows all info, documents, and notes for a specific client.
 * Supports editing client info and uploading documents.
 */
export default function ClientDetailPage() {
  const params = useParams()
  const router = useRouter()
  const clientId = params.id as string
  const supabase = createClient()

  const [client, setClient] = useState<Client | null>(null)
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const fetchClient = useCallback(async () => {
    const { data: clientData } = await supabase
      .from('clients')
      .select('*')
      .eq('id', clientId)
      .single()

    if (clientData) {
      setClient(clientData)
    }

    const { data: docsData } = await supabase
      .from('documents')
      .select('*')
      .eq('client_id', clientId)
      .order('uploaded_at', { ascending: false })

    if (docsData) {
      setDocuments(docsData)
    }

    setLoading(false)
  }, [clientId, supabase])

  useEffect(() => {
    fetchClient()
  }, [fetchClient])

  const handleUpdate = async (data: ClientFormData) => {
    const { error } = await supabase
      .from('clients')
      .update(data)
      .eq('id', clientId)

    if (error) {
      console.error('Error updating client:', error)
      alert('Er is iets misgegaan bij het bijwerken.')
      return
    }

    setClient((prev) => (prev ? { ...prev, ...data } : null))
    setEditing(false)
  }

  const handleDelete = async () => {
    if (!confirm('Weet je zeker dat je deze klant wilt verwijderen? Alle documenten worden ook verwijderd.')) {
      return
    }

    setDeleting(true)

    // Delete all documents from storage
    for (const doc of documents) {
      await supabase.storage.from('documents').remove([doc.file_path])
    }

    // Delete client (cascade deletes documents from DB)
    const { error } = await supabase.from('clients').delete().eq('id', clientId)

    if (error) {
      console.error('Error deleting client:', error)
      alert('Er is iets misgegaan bij het verwijderen.')
      setDeleting(false)
      return
    }

    router.push('/')
  }

  const handleDocumentUploaded = (doc: Document) => {
    setDocuments((prev) => [doc, ...prev])
  }

  const handleDocumentDeleted = (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </div>
    )
  }

  if (!client) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center py-20">
            <h2 className="text-xl font-semibold text-foreground mb-2">Klant niet gevonden</h2>
            <p className="text-muted mb-6">Deze klant bestaat niet of is verwijderd.</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white font-medium py-2.5 px-5 rounded-lg transition-colors"
            >
              Terug naar overzicht
            </Link>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-muted hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Terug naar overzicht
        </Link>

        {/* Edit Modal */}
        {editing && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-card-bg rounded-xl border border-border p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-foreground">Klant bewerken</h2>
                <button
                  onClick={() => setEditing(false)}
                  className="p-2 text-muted hover:text-foreground transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ClientForm
                initialData={client}
                onSubmit={handleUpdate}
                onCancel={() => setEditing(false)}
                submitLabel="Wijzigingen opslaan"
              />
            </div>
          </div>
        )}

        {/* Client Header */}
        <div className="bg-card-bg rounded-xl border border-border p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">{client.name}</h1>
              <div className="mt-3 space-y-1.5">
                {client.address && (
                  <div className="flex items-center gap-2 text-muted">
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    <span>
                      {client.address}
                      {client.city && `, ${client.city}`}
                      {client.postal_code && ` ${client.postal_code}`}
                    </span>
                  </div>
                )}
                {client.email && (
                  <div className="flex items-center gap-2 text-muted">
                    <Mail className="w-4 h-4 flex-shrink-0" />
                    <a href={`mailto:${client.email}`} className="hover:text-primary transition-colors">
                      {client.email}
                    </a>
                  </div>
                )}
                {client.phone && (
                  <div className="flex items-center gap-2 text-muted">
                    <Phone className="w-4 h-4 flex-shrink-0" />
                    <a href={`tel:${client.phone}`} className="hover:text-primary transition-colors">
                      {client.phone}
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-foreground hover:bg-background transition-colors"
              >
                <Pencil className="w-4 h-4" />
                Bewerken
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 px-4 py-2 border border-danger/30 rounded-lg text-danger hover:bg-danger/10 transition-colors disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                Verwijderen
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Notes Section */}
          <div className="bg-card-bg rounded-xl border border-border p-6">
            <div className="flex items-center gap-2 mb-4">
              <StickyNote className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold text-foreground">Notities</h2>
            </div>
            {client.notes ? (
              <p className="text-foreground whitespace-pre-wrap">{client.notes}</p>
            ) : (
              <p className="text-muted italic">Geen notities toegevoegd</p>
            )}
          </div>

          {/* Documents Section */}
          <div className="bg-card-bg rounded-xl border border-border p-6">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold text-foreground">Documenten</h2>
            </div>

            {/* File Upload */}
            <div className="mb-4">
              <FileUpload clientId={clientId} onUploaded={handleDocumentUploaded} />
            </div>

            {/* Document List */}
            <DocumentList documents={documents} onDelete={handleDocumentDeleted} />
          </div>
        </div>
      </main>
    </div>
  )
}
