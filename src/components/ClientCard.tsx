import { Client } from '@/types/database'
import { MapPin, Mail, Phone, ChevronRight } from 'lucide-react'
import Link from 'next/link'

interface ClientCardProps {
  client: Client
}

/**
 * Card component displaying a client's basic info.
 * Links to the client's detail page.
 */
export default function ClientCard({ client }: ClientCardProps) {
  return (
    <Link
      href={`/clients/${client.id}`}
      className="block bg-card-bg rounded-xl border border-border p-5 hover:shadow-md hover:border-primary/30 transition-all group"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground text-lg truncate group-hover:text-primary transition-colors">
            {client.name}
          </h3>
          
          <div className="mt-3 space-y-1.5">
            {client.address && (
              <div className="flex items-center gap-2 text-sm text-muted">
                <MapPin className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">
                  {client.address}
                  {client.city && `, ${client.city}`}
                  {client.postal_code && ` ${client.postal_code}`}
                </span>
              </div>
            )}
            
            {client.email && (
              <div className="flex items-center gap-2 text-sm text-muted">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{client.email}</span>
              </div>
            )}
            
            {client.phone && (
              <div className="flex items-center gap-2 text-sm text-muted">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span>{client.phone}</span>
              </div>
            )}
          </div>
        </div>

        <ChevronRight className="w-5 h-5 text-muted group-hover:text-primary transition-colors flex-shrink-0 mt-1" />
      </div>
    </Link>
  )
}
