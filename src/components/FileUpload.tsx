'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { Document } from '@/types/database'
import { Upload, Loader2, FileText, Receipt, Image } from 'lucide-react'

interface FileUploadProps {
  clientId: string
  onUploaded: (document: Document) => void
}

type DocumentType = 'invoice' | 'quote' | 'photo'

/**
 * File upload component with drag & drop support.
 * Allows uploading invoices, quotes, and photos.
 */
export default function FileUpload({ clientId, onUploaded }: FileUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [selectedType, setSelectedType] = useState<DocumentType>('invoice')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  const documentTypes: { value: DocumentType; label: string; icon: React.ReactNode }[] = [
    { value: 'invoice', label: 'Factuur', icon: <Receipt className="w-4 h-4" /> },
    { value: 'quote', label: 'Offerte', icon: <FileText className="w-4 h-4" /> },
    { value: 'photo', label: 'Foto', icon: <Image className="w-4 h-4" /> },
  ]

  // Auto-detect if file is an image
  const isImageFile = (fileName: string): boolean => {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.heic', '.heif']
    const lowerName = fileName.toLowerCase()
    return imageExtensions.some((ext) => lowerName.endsWith(ext))
  }

  const handleUpload = async (file: File) => {
    if (!file) return

    setUploading(true)

    // Auto-detect type: if it's an image file, use 'photo' regardless of selected type
    const effectiveType: DocumentType = isImageFile(file.name) ? 'photo' : selectedType

    try {
      // Generate unique file path
      const fileExt = file.name.split('.').pop()
      const fileName = `${clientId}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(fileName, file)

      if (uploadError) {
        console.error('Upload error:', uploadError)
        alert('Er is iets misgegaan bij het uploaden.')
        return
      }

      // Create document record in database
      const { data: docData, error: dbError } = await supabase
        .from('documents')
        .insert([
          {
            client_id: clientId,
            type: effectiveType,
            file_name: file.name,
            file_path: fileName,
          },
        ])
        .select()
        .single()

      if (dbError) {
        console.error('Database error:', dbError)
        // Try to clean up the uploaded file
        await supabase.storage.from('documents').remove([fileName])
        alert('Er is iets misgegaan bij het opslaan.')
        return
      }

      onUploaded(docData)
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      handleUpload(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => {
    setDragOver(false)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleUpload(file)
    }
  }

  return (
    <div className="space-y-3">
      {/* Document Type Selector */}
      <div className="flex gap-2">
        {documentTypes.map((type) => (
          <button
            key={type.value}
            onClick={() => setSelectedType(type.value)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              selectedType === type.value
                ? 'bg-primary text-white'
                : 'bg-background border border-border text-muted hover:text-foreground'
            }`}
          >
            {type.icon}
            {type.label}
          </button>
        ))}
      </div>

      {/* Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !uploading && fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
          dragOver
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/50 hover:bg-background'
        } ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          className="hidden"
          accept={selectedType === 'photo' ? 'image/*' : '.pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png'}
          disabled={uploading}
        />

        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="text-sm text-muted">Bestand uploaden...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Upload className="w-8 h-8 text-muted" />
            <div>
              <p className="text-sm font-medium text-foreground">
                Sleep een bestand hierheen
              </p>
              <p className="text-xs text-muted mt-1">
                of klik om te bladeren
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
