'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import type { CharacterArt } from '@/lib/character'
import { armPivot, type TalkArt } from '@/lib/talk'
import { sampleTalk } from '@/lib/talk-sample'
import { Character } from './character'
import { Glyph } from './glyphs'

const SAMPLE_SIZE = 120
const GESTURE = 1800

/** Lee los píxeles de la capa del brazo para saber dónde está el codo. */
function findPivot(image: HTMLImageElement): [number, number] | null {
  const canvas = document.createElement('canvas')
  canvas.width = SAMPLE_SIZE
  canvas.height = Math.max(1, Math.round((SAMPLE_SIZE * image.naturalHeight) / image.naturalWidth))
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context || !image.naturalWidth) return null
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  try {
    return armPivot(context.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height)
  } catch {
    return null
  }
}

/**
 * Personaje que saluda, con su globo. Al pulsarlo cambia de saludo, agita más rápido el brazo y pone
 * el otro gesto. Sin personaje propio usa el del menú, que sigue al cursor, y si tampoco lo hay, el provisional.
 */
export function TalkFigure({
  name,
  greetings,
  art,
  menuArt,
  optimize = false,
}: {
  name: string
  greetings: string[]
  art: TalkArt | null
  menuArt: CharacterArt | null
  optimize?: boolean
}) {
  const root = useRef<HTMLButtonElement>(null)
  const arm = useRef<HTMLDivElement>(null)
  const calm = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [turn, setTurn] = useState(0)
  const [excited, setExcited] = useState(false)
  const [visible, setVisible] = useState(false)
  const [pivot, setPivot] = useState<{ src: string; at: [number, number] } | null>(null)

  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    seen.observe(root.current!)
    return () => {
      seen.disconnect()
      clearTimeout(calm.current)
    }
  }, [])

  useEffect(() => {
    // Cambia la velocidad sin reiniciar el movimiento.
    for (const animation of arm.current?.getAnimations() ?? []) animation.updatePlaybackRate(excited ? 2 : 1)
  }, [excited])

  function greet() {
    setTurn((current) => current + 1)
    setExcited(true)
    clearTimeout(calm.current)
    calm.current = setTimeout(() => setExcited(false), GESTURE)
  }

  const bust = !art && menuArt
  const shown = art ?? sampleTalk
  const greeting = greetings[turn % Math.max(1, greetings.length)]
  const layer = (src: string, className = '', onLoad?: (image: HTMLImageElement) => void) => (
    <Image
      key={src}
      src={src}
      alt=""
      fill
      sizes="(max-width: 767px) 78vw, 520px"
      unoptimized={!optimize || src.startsWith('data:')}
      crossOrigin="anonymous"
      draggable={false}
      onLoad={onLoad && ((event) => onLoad(event.currentTarget))}
      className={`object-contain object-bottom ${className}`}
    />
  )

  return (
    <button
      ref={root}
      type="button"
      onClick={greet}
      aria-label={`Saludar a ${name}`}
      style={{ aspectRatio: bust ? menuArt.ratio : shown.ratio }}
      className="group relative block w-full rounded-3xl transition-[scale] duration-200 active:scale-[.985]"
    >
      {bust ? (
        <span className="block size-full"><Character art={menuArt} active={visible} optimize={optimize} /></span>
      ) : (
        <span className="absolute inset-0 origin-bottom animate-stand">
          {shown.arm && (
            <span
              ref={arm}
              style={pivot?.src === shown.arm ? { transformOrigin: `${pivot.at[0] * 100}% ${pivot.at[1] * 100}%` } : { animation: 'none' }}
              className="absolute inset-0 animate-wave"
            >
              {layer(shown.arm, '', (image) => {
                const at = findPivot(image)
                if (at) setPivot({ src: shown.arm!, at })
              })}
            </span>
          )}
          {layer(shown.body)}
          {shown.face && layer(shown.face, `transition-opacity duration-150 ${excited ? '' : 'opacity-0'}`)}
        </span>
      )}
      {greeting && (
        <span className={`absolute left-0 z-1 inline-flex h-12 animate-hail items-center gap-2 rounded-full rounded-bl-md bg-white px-4.5 font-bold tracking-[-.02em] whitespace-nowrap text-ground shadow-xl shadow-black/50 max-md:h-11 ${bust ? '-top-6' : '-top-6 md:top-[5%]'}`}>
          <span key={turn} aria-live="polite" className="inline-block animate-pop">{greeting}</span>
          <Glyph name="estrella" className="size-4 text-action" />
        </span>
      )}
    </button>
  )
}
