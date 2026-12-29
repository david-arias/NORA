'use client'

import { useEffect, useRef, useState } from 'react'
import { CHARACTER_LAYERS, type CharacterArt } from '@/lib/character'
import { sampleCharacter } from '@/lib/character-sample'
import { createStage, MARGIN, type Stage } from './character-engine'
import { reducedMotion } from './ui'

const percent = (value: number) => `${value * 100}%`
const clamp = (value: number) => Math.max(-1, Math.min(1, value))

/**
 * El personaje del menú. La cabeza y los ojos siguen al cursor; en pantallas táctiles, al dedo.
 * Si se navega con el teclado, mira el enlace enfocado. `active` lo pone en marcha.
 */
export function Character({ art, active, optimize = false }: { art: CharacterArt | null; active: boolean; optimize?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<Stage | null>(null)
  const [state, setState] = useState<'idle' | 'ready' | 'flat'>('idle')
  const { ratio, layers } = art ?? sampleCharacter
  const key = JSON.stringify(layers)

  // Se prepara la primera vez que hace falta y se rehace si cambian las imágenes.
  const [wanted, setWanted] = useState(active)
  if (active && !wanted) setWanted(true)

  useEffect(() => {
    if (!wanted) return
    const target = canvas.current!
    let alive = true
    const density = Math.min(2, window.devicePixelRatio || 1)
    const size = target.clientHeight * density
    const sources = Object.fromEntries(Object.entries(JSON.parse(key) as CharacterArt['layers']).map(([layer, src]) => [
      layer,
      optimize && src.startsWith('http') ? `/_next/image?url=${encodeURIComponent(src)}&w=${size * ratio > 1200 ? 1920 : 1080}&q=75` : src,
    ]))
    const lost = () => setState('flat')
    target.addEventListener('webglcontextlost', lost)
    createStage(target, { ratio, layers: sources }, Math.round(Math.min(1600, Math.max(600, size))))
      .then((created) => {
        if (!alive) return created?.destroy()
        stage.current = created
        setState(created ? 'ready' : 'flat')
      })
      .catch(() => alive && setState('flat'))
    return () => {
      alive = false
      target.removeEventListener('webglcontextlost', lost)
      stage.current?.destroy()
      stage.current = null
    }
  }, [wanted, key, ratio, optimize])

  useEffect(() => {
    if (!active || state !== 'ready') return
    const target = canvas.current!
    const still = reducedMotion()
    const aim: [number, number] = [0, 0]
    const look: [number, number] = [0, 0]
    const gaze: [number, number] = [0, 0]
    let frame = 0
    let last = performance.now()
    let touched = -Infinity
    let nextBlink = last + 1800

    const resize = () => {
      const density = Math.min(2, window.devicePixelRatio || 1)
      target.width = Math.max(1, Math.round(target.clientWidth * density))
      target.height = Math.max(1, Math.round(target.clientHeight * density))
      if (still) paint(last)
    }
    const aimAt = (x: number, y: number) => {
      const box = target.getBoundingClientRect()
      const [cx, cy] = stage.current?.center ?? [0.5, 0.5]
      const [dx, dy] = [x - (box.left + box.width * cx), y - (box.top + box.height * cy)]
      aim[0] = clamp(dx / (innerWidth * 0.42))
      aim[1] = clamp(dy / (innerHeight * 0.5))
      touched = performance.now()
    }
    const onPointer = (event: PointerEvent) => aimAt(event.clientX, event.clientY)
    const onFocus = (event: FocusEvent) => {
      const element = event.target as Element
      if (!element.matches?.(':focus-visible')) return
      const box = element.getBoundingClientRect()
      aimAt(box.x + box.width / 2, box.y + box.height / 2)
    }

    function paint(now: number) {
      const step = Math.min(64, now - last) / 1000
      last = now
      // Sin nadie moviendo el cursor durante un rato, mira alrededor por su cuenta.
      if (now - touched > 5000 && !still) {
        aim[0] = Math.sin(now / 1900) * 0.55
        aim[1] = Math.sin(now / 2700 + 1) * 0.3
      }
      // Los ojos llegan antes que la cabeza, como en una mirada real.
      const ease = (current: number, goal: number, speed: number) => current + (goal - current) * (1 - Math.exp(-speed * step))
      for (const axis of [0, 1] as const) {
        look[axis] = ease(look[axis], aim[axis], 4.5)
        gaze[axis] = ease(gaze[axis], clamp(aim[axis] * 1.5), 13)
      }
      const length = Math.max(1, Math.hypot(...gaze))
      if (now > nextBlink + 190) nextBlink = now + 2200 + Math.random() * 3600
      const blink = now > nextBlink ? 1 : 0
      stage.current?.draw({
        look,
        gaze: [gaze[0] / length, gaze[1] / length],
        blink: still ? 0 : blink,
        breath: still ? 0 : Math.sin(now / 1100),
      })
    }
    const loop = (now: number) => {
      paint(now)
      frame = requestAnimationFrame(loop)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(target)
    resize()
    if (!still) {
      frame = requestAnimationFrame(loop)
      window.addEventListener('pointermove', onPointer, { passive: true })
      window.addEventListener('pointerdown', onPointer, { passive: true })
      window.addEventListener('focusin', onFocus)
    }
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('focusin', onFocus)
    }
  }, [active, state])

  const size = { width: percent(1 + MARGIN * 2), height: percent(1 + MARGIN), left: percent(-MARGIN), top: percent(-MARGIN) }
  return (
    <div aria-hidden="true" className="relative size-full">
      <canvas
        key={key}
        ref={canvas}
        style={size}
        className={`absolute max-w-none transition-opacity duration-500 ${state === 'ready' ? 'opacity-100' : 'opacity-0'}`}
      />
      {state === 'flat' && CHARACTER_LAYERS.filter((layer) => layer !== 'lids' && layers[layer]).map((layer) => (
        // eslint-disable-next-line @next/next/no-img-element -- mismas imágenes que ya pidió el lienzo
        <img key={layer} src={layers[layer]} alt="" className="absolute inset-0 size-full object-contain" />
      ))}
    </div>
  )
}
