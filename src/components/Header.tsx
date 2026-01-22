'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { LogOut, Zap } from 'lucide-react'
import Link from 'next/link'

/**
 * Application header with logo and logout button.
 * Displays on all authenticated pages.
 */
export default function Header() {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <header className="bg-card-bg border-b border-border sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <Zap className="w-5 h-5 text-primary" />
          </div>
          <span className="font-semibold text-lg text-foreground">Klanten CRM</span>
        </Link>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-muted hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-background"
        >
          <LogOut className="w-4 h-4" />
          <span className="text-sm font-medium">Uitloggen</span>
        </button>
      </div>
    </header>
  )
}
