'use client'

import { useEffect, useState } from 'react'
import { D_PATH, mosaic } from '@/lib/shapes'
import { reducedMotion } from './ui'

const pieces = mosaic('nora', 4, 5)

/** Letras D que giran solas y al pasar por encima. Es decorativo. */
export function HeroMosaic() {
  const [turns, setTurns] = useState(() => pieces.map(({ turn }) => turn))
  const spin = (index: number) => setTurns((all) => all.map((turn, position) => (position === index ? turn + 90 : turn)))

  useEffect(() => {
    if (reducedMotion()) return
    const timer = setInterval(() => {
      if (!document.hidden && window.scrollY < window.innerHeight) spin(Math.floor(Math.random() * pieces.length))
    }, 900)
    return () => clearInterval(timer)
  }, [])

  return (
    <svg viewBox="0 0 400 500" aria-hidden="true" className="block w-full max-lg:max-h-[42svh]">
      {pieces.map(({ x, y, fill }, index) => (
        <g key={index} transform={`translate(${x} ${y})`} onPointerEnter={() => spin(index)}>
          <rect width="100" height="100" fill="transparent" />
          <path d={D_PATH} className={`origin-[50px_50px] transition-transform duration-900 ease-expo ${fill}`} style={{ transform: `rotate(${turns[index]}deg)` }} />
        </g>
      ))}
    </svg>
  )
}
