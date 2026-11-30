import { useState } from 'react'
import logo from '../../assets/logo.jpg'
import type { ArticlePhotoSource } from '../../types/article'
import { wrapIndex } from '../../utils/wrapIndex'
import { Chevron, PhotoLightbox } from './PhotoLightbox'

interface ArticlePhotoProps {
  /** Miniatura para la card. */
  src?: string
  /** Foto en tamaño completo para el visor. Si falta, se abre la misma `src`. */
  fullSrc?: string
  /** Todas las fotos del artículo. Con más de una se arma el carrusel; si falta, la única es `src`. */
  photos?: ArticlePhotoSource[]
  alt: string
  className?: string
}

const FRAME = 'flex items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-line'
const ARROW =
  'absolute top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm ring-1 ring-line transition hover:text-brand focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none'

/**
 * Foto del artículo. Si no hay URL o la imagen falla, muestra el logo del cliente.
 * Con foto real, tocarla la abre en grande (`PhotoLightbox`). Con más de una foto es un carrusel: las flechas pasan
 * de una a otra sin abrir el visor, un indicador dice cuál se está viendo y el visor abre en esa misma. Solo se
 * carga la foto que se ve.
 */
export function ArticlePhoto({ src, fullSrc, photos, alt, className = '' }: ArticlePhotoProps) {
  const list: ArticlePhotoSource[] = photos?.length
    ? photos
    : src
      ? [{ url: fullSrc ?? src, thumbUrl: src }]
      : []
  const [position, setPosition] = useState(0)
  const [failed, setFailed] = useState<ReadonlySet<string>>(new Set())
  const [open, setOpen] = useState(false)

  const count = list.length
  // La lista puede achicarse (otra búsqueda reutiliza la card): la posición nunca queda fuera.
  const index = count ? Math.min(position, count - 1) : 0
  const current = list[index]
  const many = count > 1
  const showLogo = !current || failed.has(current.thumbUrl)

  const image = showLogo ? (
    <div className={`${FRAME} ${many ? 'h-full w-full' : className}`}>
      <img src={logo} alt={alt} loading="lazy" className="h-full w-full object-contain p-2 opacity-80" />
    </div>
  ) : (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label={`Ver foto de ${alt} en grande`}
      className={`${FRAME} cursor-zoom-in transition hover:ring-brand focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none ${many ? 'h-full w-full' : className}`}
    >
      <img
        src={current.thumbUrl}
        alt={alt}
        loading="lazy"
        onError={() => setFailed((prev) => new Set(prev).add(current.thumbUrl))}
        className="h-full w-full object-contain"
      />
    </button>
  )

  const lightbox = open && (
    <PhotoLightbox photos={list.map((p) => p.url)} initialIndex={index} alt={alt} onClose={() => setOpen(false)} />
  )

  if (!many) {
    return (
      <>
        {image}
        {lightbox}
      </>
    )
  }

  return (
    <>
      <div role="group" aria-label={`Fotos de ${alt}`} className={`relative ${className}`}>
        {image}
        <button
          type="button"
          aria-label="Foto anterior"
          onClick={() => setPosition(wrapIndex(index - 1, count))}
          className={`${ARROW} left-0.5`}
        >
          <Chevron direction="left" className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="Foto siguiente"
          onClick={() => setPosition(wrapIndex(index + 1, count))}
          className={`${ARROW} right-0.5`}
        >
          <Chevron direction="right" className="h-3.5 w-3.5" />
        </button>
        <p
          aria-live="polite"
          className="pointer-events-none absolute bottom-0.5 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-1.5 text-[10px] leading-4 font-semibold text-ink-soft tabular-nums ring-1 ring-line"
        >
          {index + 1} / {count}
        </p>
      </div>
      {lightbox}
    </>
  )
}
