import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { wrapIndex } from '../../utils/wrapIndex'

interface PhotoLightboxProps {
  /** Fotos en tamaño completo. Con más de una se puede pasar de una a otra. */
  photos: string[]
  /** Foto con la que abre (posición en `photos`). */
  initialIndex?: number
  alt: string
  onClose: () => void
}

const ROUND_BUTTON =
  'flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-md ring-1 ring-line transition hover:bg-canvas focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none'

/**
 * Foto en grande sobre toda la pantalla. Se cierra con Escape, con el botón o tocando fuera de la imagen.
 * Con varias fotos suma las flechas (también ← y → del teclado) y el contador «2 / 3»; se muestra de a una.
 * Va en un portal al body para que ningún contenedor la recorte.
 */
export function PhotoLightbox({ photos, initialIndex = 0, alt, onClose }: PhotoLightboxProps) {
  const count = photos.length
  const [index, setIndex] = useState(() => (count ? wrapIndex(initialIndex, count) : 0))
  const many = count > 1
  const closeRef = useRef<HTMLButtonElement>(null)
  // Refs para no reabrir el efecto (ni devolver el foco) cada vez que el padre re-renderiza.
  const onCloseRef = useRef(onClose)
  const countRef = useRef(count)
  useEffect(() => {
    onCloseRef.current = onClose
    countRef.current = count
  })

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current()
      if (countRef.current < 2) return
      if (e.key === 'ArrowLeft') setIndex((i) => wrapIndex(i - 1, countRef.current))
      if (e.key === 'ArrowRight') setIndex((i) => wrapIndex(i + 1, countRef.current))
    }
    document.addEventListener('keydown', onKey)
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus()
    }
  }, [])

  const current = count ? wrapIndex(index, count) : 0

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Foto de ${alt}`}
      // Solo cierra si el toque cae en el fondo: ni en la imagen ni en los botones.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm"
    >
      <button
        ref={closeRef}
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className={`absolute top-4 right-4 ${ROUND_BUTTON}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
          aria-hidden
        >
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>

      <img
        src={photos[current]}
        alt={alt}
        className="max-h-[85dvh] max-w-full rounded-2xl bg-white object-contain shadow-xl"
      />

      {many && (
        <>
          <button
            type="button"
            aria-label="Foto anterior"
            onClick={() => setIndex(wrapIndex(current - 1, count))}
            className={`absolute top-1/2 left-2 -translate-y-1/2 sm:left-4 ${ROUND_BUTTON}`}
          >
            <Chevron direction="left" className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Foto siguiente"
            onClick={() => setIndex(wrapIndex(current + 1, count))}
            className={`absolute top-1/2 right-2 -translate-y-1/2 sm:right-4 ${ROUND_BUTTON}`}
          >
            <Chevron direction="right" className="h-5 w-5" />
          </button>
          <p
            aria-live="polite"
            className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white px-3 py-1 text-sm font-semibold text-ink tabular-nums shadow-md ring-1 ring-line"
          >
            {current + 1} / {count}
          </p>
        </>
      )}
    </div>,
    document.body,
  )
}

/** Flecha de los carruseles de fotos. */
export function Chevron({ direction, className }: { direction: 'left' | 'right'; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d={direction === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </svg>
  )
}
