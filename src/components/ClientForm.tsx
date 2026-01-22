'use client'

import { useState } from 'react'
import { Client, ClientFormData } from '@/types/database'
import { Loader2 } from 'lucide-react'

interface ClientFormProps {
  initialData?: Client
  onSubmit: (data: ClientFormData) => Promise<void>
  onCancel: () => void
  submitLabel?: string
}

/**
 * Form component for creating/editing clients.
 * Handles form state and validation.
 */
export default function ClientForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = 'Opslaan',
}: ClientFormProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<ClientFormData>({
    name: initialData?.name || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    address: initialData?.address || '',
    city: initialData?.city || '',
    postal_code: initialData?.postal_code || '',
    notes: initialData?.notes || '',
  })

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSubmit(formData)
    } finally {
      setLoading(false)
    }
  }

  const inputClasses =
    'w-full px-4 py-2.5 rounded-lg border border-border bg-card-bg text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors'

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Name - Required */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1.5">
          Naam <span className="text-danger">*</span>
        </label>
        <input
          id="name"
          name="name"
          type="text"
          value={formData.name}
          onChange={handleChange}
          className={inputClasses}
          placeholder="Volledige naam"
          required
        />
      </div>

      {/* Contact Info Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">
            E-mailadres
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            className={inputClasses}
            placeholder="email@voorbeeld.com"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-1.5">
            Telefoonnummer
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            className={inputClasses}
            placeholder="+32 123 45 67 89"
          />
        </div>
      </div>

      {/* Address */}
      <div>
        <label htmlFor="address" className="block text-sm font-medium text-foreground mb-1.5">
          Adres
        </label>
        <input
          id="address"
          name="address"
          type="text"
          value={formData.address}
          onChange={handleChange}
          className={inputClasses}
          placeholder="Straat en huisnummer"
        />
      </div>

      {/* City & Postal Code Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="city" className="block text-sm font-medium text-foreground mb-1.5">
            Stad
          </label>
          <input
            id="city"
            name="city"
            type="text"
            value={formData.city}
            onChange={handleChange}
            className={inputClasses}
            placeholder="Stad of gemeente"
          />
        </div>

        <div>
          <label htmlFor="postal_code" className="block text-sm font-medium text-foreground mb-1.5">
            Postcode
          </label>
          <input
            id="postal_code"
            name="postal_code"
            type="text"
            value={formData.postal_code}
            onChange={handleChange}
            className={inputClasses}
            placeholder="1234"
          />
        </div>
      </div>

      {/* Notes */}
      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-foreground mb-1.5">
          Notities
        </label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={4}
          className={`${inputClasses} resize-none`}
          placeholder="Extra informatie over de klant..."
        />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 sm:flex-none px-5 py-2.5 rounded-lg border border-border text-foreground font-medium hover:bg-background transition-colors"
        >
          Annuleren
        </button>
        <button
          type="submit"
          disabled={loading || !formData.name.trim()}
          className="flex-1 sm:flex-none bg-primary hover:bg-primary-hover text-white font-medium py-2.5 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Opslaan...
            </>
          ) : (
            submitLabel
          )}
        </button>
      </div>
    </form>
  )
}
