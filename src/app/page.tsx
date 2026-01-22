'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Client } from '@/types/database'
import Header from '@/components/Header'
import ClientCard from '@/components/ClientCard'
import SearchBar from '@/components/SearchBar'
import { Plus, Users, Loader2 } from 'lucide-react'
import Link from 'next/link'

/**
 * Home page - Displays list of all clients with search functionality.
 * Main entry point of the CRM application.
 */
export default function HomePage() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const supabase = createClient()

  useEffect(() => {
    fetchClients()
  }, [])

  const fetchClients = async () => {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('name', { ascending: true })

    if (!error && data) {
      setClients(data)
    }
    setLoading(false)
  }

  // Filter clients based on search query
  const filteredClients = clients.filter((client) => {
    const searchLower = search.toLowerCase()
    return (
      client.name.toLowerCase().includes(searchLower) ||
      client.email?.toLowerCase().includes(searchLower) ||
      client.city?.toLowerCase().includes(searchLower) ||
      client.address?.toLowerCase().includes(searchLower)
    )
  })

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Klanten</h1>
            <p className="text-muted mt-1">
              {clients.length} {clients.length === 1 ? 'klant' : 'klanten'} in totaal
            </p>
          </div>

          <Link
            href="/clients/new"
            className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white font-medium py-2.5 px-5 rounded-lg transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Nieuwe klant
          </Link>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Zoek op naam, e-mail, adres..."
          />
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        )}

        {/* Empty State */}
        {!loading && clients.length === 0 && (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-muted/20 rounded-full mb-4">
              <Users className="w-8 h-8 text-muted" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">
              Nog geen klanten
            </h3>
            <p className="text-muted mb-6">
              Voeg je eerste klant toe om te beginnen.
            </p>
            <Link
              href="/clients/new"
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white font-medium py-2.5 px-5 rounded-lg transition-colors"
            >
              <Plus className="w-5 h-5" />
              Nieuwe klant toevoegen
            </Link>
          </div>
        )}

        {/* No Search Results */}
        {!loading && clients.length > 0 && filteredClients.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted">
              Geen klanten gevonden voor &quot;{search}&quot;
            </p>
          </div>
        )}

        {/* Client Grid */}
        {!loading && filteredClients.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredClients.map((client) => (
              <ClientCard key={client.id} client={client} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
