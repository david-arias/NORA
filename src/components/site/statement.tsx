'use client'

import { useEffect, useRef, useState } from 'react'
import { reducedMotion, wrap } from './ui'

/** Frase que se enciende palabra por palabra al bajar. El texto completo está siempre en la página. */
export function Statement({ text }: { text: string }) {
  const section = useRef<HTMLElement>(null)
  const words = text.split(/\s+/)
  const [lit, setLit] = useState(0)
  const [blue, setBlue] = useState(false)

  useEffect(() => {
    const total = text.split(/\s+/).length
    const update = () => {
      const box = section.current!.getBoundingClientRect()
      const progress = reducedMotion() ? 1 : (innerHeight * 0.35 - box.top) / (box.height - innerHeight * 0.9)
      setLit(Math.max(0, Math.min(total, Math.ceil(progress * total))))
      setBlue(progress > 0.45 && box.bottom > innerHeight * 0.4)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [text])

  return (
    <section ref={section} className={`relative z-1 h-[260vh] transition-colors duration-800 motion-reduce:h-auto ${blue ? 'bg-yale-blue-500' : ''}`}>
      <div className="sticky top-0 grid h-svh items-center">
        <p className={`${wrap} text-[clamp(2.375rem,7.2vw,7rem)] leading-[1.04] font-bold tracking-[-.035em]`}>
          {words.map((word, index) => (
            <span key={index} className={`transition-opacity duration-400 ${index < lit ? '' : 'opacity-15'}`}>{word} </span>
          ))}
        </p>
      </div>
    </section>
  )
}
