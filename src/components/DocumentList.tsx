'use client'

import { Document } from '@/types/database'
import { createClient } from '@/lib/supabase'
import { FileText, Image, Receipt, Download, Trash2, Loader2, X, ZoomIn, Eye } from 'lucide-react'
import { useState, useEffect } from 'react'

interface DocumentListProps {
  documents: Document[]
  onDelete: (id: string) => void
}

// Image file extensions to detect photos regardless of stored type
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.heic', '.heif']

/**
 * Check if a filename is an image based on extension
 */
const isImageFile = (fileName: string): boolean => {
  const lowerName = fileName.toLowerCase()
  return IMAGE_EXTENSIONS.some((ext) => lowerName.endsWith(ext))
}

/**
 * Check if a filename is a PDF
 */
const isPdfFile = (fileName: string): boolean => {
  return fileName.toLowerCase().endsWith('.pdf')
}

/**
 * Displays a list of uploaded documents with download/delete actions.
 * Photos are displayed as a gallery with lightbox preview.
 * PDFs can be viewed inline in a modal.
 * Other documents shown as list items.
 */
export default function DocumentList({ documents, onDelete }: DocumentListProps) {
  const [deleting, setDeleting] = useState<string | null>(null)
  const [lightboxImage, setLightboxImage] = useState<{ url: string; name: string } | null>(null)
  const [pdfViewer, setPdfViewer] = useState<{ url: string; name: string } | null>(null)
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({})
  const [loadingPhotos, setLoadingPhotos] = useState(true)
  const supabase = createClient()

  // Separate photos from other documents - detect by type OR file extension
  const photos = documents.filter((doc) => doc.type === 'photo' || isImageFile(doc.file_name))
  const otherDocs = documents.filter((doc) => doc.type !== 'photo' && !isImageFile(doc.file_name))

  // Load photo URLs on mount and when photos change
  useEffect(() => {
    const loadPhotoUrls = async () => {
      if (photos.length === 0) {
        setLoadingPhotos(false)
        return
      }

      setLoadingPhotos(true)
      const urls: Record<string, string> = {}

      await Promise.all(
        photos.map(async (photo) => {
          const { data } = await supabase.storage
            .from('documents')
            .createSignedUrl(photo.file_path, 3600) // 1 hour

          if (data?.signedUrl) {
            urls[photo.id] = data.signedUrl
          }
        })
      )

      setPhotoUrls(urls)
      setLoadingPhotos(false)
    }

    loadPhotoUrls()
  }, [photos.length, supabase.storage])

  const getIcon = (doc: Document) => {
    if (isPdfFile(doc.file_name)) {
      return <FileText className="w-5 h-5" />
    }
    switch (doc.type) {
      case 'invoice':
        return <Receipt className="w-5 h-5" />
      case 'quote':
        return <FileText className="w-5 h-5" />
      default:
        return <FileText className="w-5 h-5" />
    }
  }

  const getTypeLabel = (doc: Document) => {
    if (isPdfFile(doc.file_name)) {
      return 'PDF'
    }
    switch (doc.type) {
      case 'invoice':
        return 'Factuur'
      case 'quote':
        return 'Offerte'
      default:
        return doc.type
    }
  }

  const handleDownload = async (doc: Document) => {
    const { data } = await supabase.storage
      .from('documents')
      .createSignedUrl(doc.file_path, 60)

    if (data?.signedUrl) {
      window.open(data.signedUrl, '_blank')
    }
  }

  const handleViewPdf = async (doc: Document) => {
    const { data } = await supabase.storage
      .from('documents')
      .createSignedUrl(doc.file_path, 3600) // 1 hour for viewing

    if (data?.signedUrl) {
      setPdfViewer({ url: data.signedUrl, name: doc.file_name })
    }
  }

  const handleDelete = async (doc: Document) => {
    if (!confirm(`Weet je zeker dat je "${doc.file_name}" wilt verwijderen?`)) {
      return
    }

    setDeleting(doc.id)

    await supabase.storage.from('documents').remove([doc.file_path])
    await supabase.from('documents').delete().eq('id', doc.id)

    onDelete(doc.id)
    setDeleting(null)

    // Close modals if deleting the displayed item
    if (lightboxImage && photoUrls[doc.id] === lightboxImage.url) {
      setLightboxImage(null)
    }
  }

  const openLightbox = (photo: Document) => {
    const url = photoUrls[photo.id]
    if (url) {
      setLightboxImage({ url, name: photo.file_name })
    }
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
    <>
      {/* Image Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-50"
          onClick={() => setLightboxImage(null)}
        >
          <button
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 p-2 text-white/70 hover:text-white transition-colors"
          >
            <X className="w-8 h-8" />
          </button>
          <div className="max-w-5xl max-h-[90vh] relative" onClick={(e) => e.stopPropagation()}>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.name}
              className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
            />
            <p className="absolute bottom-0 left-0 right-0 text-center text-white/80 py-3 bg-gradient-to-t from-black/60 to-transparent rounded-b-lg">
              {lightboxImage.name}
            </p>
          </div>
        </div>
      )}

      {/* PDF Viewer Modal */}
      {pdfViewer && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
          onClick={() => setPdfViewer(null)}
        >
          <div
            className="bg-card-bg rounded-xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* PDF Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-background">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-danger/10 text-danger flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <span className="font-medium text-foreground truncate max-w-md">
                  {pdfViewer.name}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={pdfViewer.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Downloaden
                </a>
                <button
                  onClick={() => setPdfViewer(null)}
                  className="p-2 text-muted hover:text-foreground transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* PDF Content */}
            <div className="flex-1 bg-neutral-800">
              <iframe
                src={`${pdfViewer.url}#toolbar=1&navpanes=0`}
                className="w-full h-full"
                title={pdfViewer.name}
              />
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* Photo Gallery */}
        {photos.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Image className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-medium text-foreground">
                Foto&apos;s ({photos.length})
              </h3>
            </div>

            {loadingPhotos ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 text-primary animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative group aspect-square rounded-xl overflow-hidden bg-background border border-border hover:border-primary/50 transition-all cursor-pointer"
                  >
                    {photoUrls[photo.id] ? (
                      <img
                        src={photoUrls[photo.id]}
                        alt={photo.file_name}
                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                        onClick={() => openLightbox(photo)}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted">
                        <Image className="w-8 h-8 opacity-50" />
                      </div>
                    )}

                    {/* Overlay with actions */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <p className="text-white text-xs truncate mb-2">{photo.file_name}</p>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openLightbox(photo)}
                            className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-colors"
                            title="Bekijken"
                          >
                            <ZoomIn className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDownload(photo)}
                            className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-colors"
                            title="Downloaden"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(photo)}
                            disabled={deleting === photo.id}
                            className="p-1.5 bg-danger/80 hover:bg-danger rounded-lg text-white transition-colors disabled:opacity-50"
                            title="Verwijderen"
                          >
                            {deleting === photo.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Other Documents List */}
        {otherDocs.length > 0 && (
          <div>
            {photos.length > 0 && (
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-medium text-foreground">
                  Documenten ({otherDocs.length})
                </h3>
              </div>
            )}

            <div className="space-y-2">
              {otherDocs.map((doc) => (
                <div
                  key={doc.id}
                  className={`flex items-center gap-3 p-3 bg-background rounded-lg border border-border group hover:border-primary/30 transition-colors ${
                    isPdfFile(doc.file_name) ? 'cursor-pointer' : ''
                  }`}
                  onClick={() => isPdfFile(doc.file_name) && handleViewPdf(doc)}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    isPdfFile(doc.file_name) 
                      ? 'bg-danger/10 text-danger' 
                      : 'bg-primary/10 text-primary'
                  }`}>
                    {getIcon(doc)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{doc.file_name}</p>
                    <p className="text-sm text-muted">
                      {getTypeLabel(doc)} • {formatDate(doc.uploaded_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {isPdfFile(doc.file_name) && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleViewPdf(doc)
                        }}
                        className="p-2 text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                        title="Bekijken"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDownload(doc)
                      }}
                      className="p-2 text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                      title="Downloaden"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(doc)
                      }}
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
          </div>
        )}
      </div>
    </>
  )
}
