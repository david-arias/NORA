'use client'

import { useEffect, useRef } from 'react'
import { reducedMotion } from './ui'

const SIGNS = '0123456789<>+=/#%&'

/** Texto corto que se descifra al entrar en pantalla. */
export function Scramble({ text }: { text: string }) {
  const node = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (reducedMotion()) return
    const element = node.current!
    let timer: ReturnType<typeof setInterval> | undefined
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      let step = 0
      timer = setInterval(() => {
        step += 1
        element.textContent = [...text]
          .map((char, index) => (step > 6 + index * 3 ? char : SIGNS[Math.floor(Math.random() * SIGNS.length)]))
          .join('')
        if (step > 6 + text.length * 3) clearInterval(timer)
      }, 45)
    })
    seen.observe(element)
    return () => {
      seen.disconnect()
      clearInterval(timer)
      element.textContent = text
    }
  }, [text])
  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={node} aria-hidden="true" className="tabular-nums">{text}</span>
    </>
  )
}
