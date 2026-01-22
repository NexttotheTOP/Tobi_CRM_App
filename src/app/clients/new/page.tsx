'use client'

import { createClient } from '@/lib/supabase'
import { ClientFormData } from '@/types/database'
import { useRouter } from 'next/navigation'
import Header from '@/components/Header'
import ClientForm from '@/components/ClientForm'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

/**
 * New client page - Form to add a new client to the CRM.
 */
export default function NewClientPage() {
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (data: ClientFormData) => {
    const { error } = await supabase.from('clients').insert([data])

    if (error) {
      console.error('Error creating client:', error)
      alert('Er is iets misgegaan bij het aanmaken van de klant.')
      return
    }

    router.push('/')
    router.refresh()
  }

  const handleCancel = () => {
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-2xl mx-auto px-4 py-8">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-muted hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Terug naar overzicht
        </Link>

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Nieuwe klant</h1>
          <p className="text-muted mt-1">Vul de gegevens van de nieuwe klant in.</p>
        </div>

        {/* Form Card */}
        <div className="bg-card-bg rounded-xl border border-border p-6">
          <ClientForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            submitLabel="Klant toevoegen"
          />
        </div>
      </main>
    </div>
  )
}
