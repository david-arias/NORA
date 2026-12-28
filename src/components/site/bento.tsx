'use client'

import { useState, type KeyboardEvent } from 'react'
import { D_PATH } from '@/lib/shapes'
import type { Discipline, DisciplineArt } from '@/lib/site'

const ICONS: Record<DisciplineArt, string> = {
  composition: D_PATH,
  flow: `${D_PATH}M24 24V76H50A26 26 0 0 0 50 24Z`,
  code: 'M45 0V100A50 50 0 0 1 45 0ZM55 0A50 50 0 0 1 55 100Z',
}

const ART: Record<DisciplineArt, React.ReactNode> = {
  composition: (
    <>
      <rect width="400" height="240" rx="18" className="fill-yale-blue-900" />
      <path transform="translate(24 20) scale(2)" d={D_PATH} className="fill-ocean-blue-500" />
      <path transform="translate(190 20)" d={D_PATH} className="fill-carbon-black-500" />
      <path transform="translate(290 120) rotate(180 50 50)" d={D_PATH} className="fill-yale-blue-500" />
      <path transform="translate(190 120) rotate(90 50 50)" d={D_PATH} className="fill-white" />
      <path transform="translate(290 20) rotate(270 50 50)" d={D_PATH} className="fill-ocean-blue-600" />
    </>
  ),
  flow: (
    <>
      <g fill="none" strokeWidth="3" className="stroke-carbon-black-500">
        {[4, 148, 292].map((x) => <rect key={x} x={x} y="30" width="104" height="180" rx="16" />)}
        <path d="M108 120h34m-9-8 9 8-9 8M252 120h34m-9-8 9 8-9 8" className="stroke-ocean-blue-500" />
      </g>
      <rect x="18" y="48" width="76" height="66" rx="8" className="fill-yale-blue-900" />
      {[48, 82, 116].map((y) => <rect key={y} x="162" y={y} width="76" height="26" rx="8" className="fill-yale-blue-900" />)}
      {[18, 162].map((x) => <rect key={x} x={x} y="170" width="76" height="24" rx="12" className="fill-ocean-blue-500" />)}
      <path transform="translate(320 88) scale(.52)" d={D_PATH} className="fill-ocean-blue-500" />
    </>
  ),
  code: (
    <>
      <rect width="400" height="240" rx="18" className="fill-carbon-black-500" />
      {[26, 46].map((x) => <circle key={x} cx={x} cy="24" r="6" className="fill-iron-grey-500" />)}
      <g fill="none" strokeWidth="12" strokeLinecap="round">
        <path d="M30 68h70M58 98h50M86 158h44M58 188h50M30 214h70" className="stroke-ocean-blue-600" />
        <path d="M124 68h90M132 98h130M86 128h170M154 158h60" className="stroke-ocean-blue-800" />
      </g>
      <path transform="translate(290 118)" d={D_PATH} className="fill-ocean-blue-500" />
    </>
  ),
}

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

export function Bento({ items, label }: { items: Discipline[]; label: string }) {
  const [active, setActive] = useState(0)
  const current = items[active]

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = STEP[event.key]
    if (!step) return
    event.preventDefault()
    const next = (active + step + items.length) % items.length
    setActive(next)
    event.currentTarget.querySelectorAll<HTMLElement>('[role=tab]')[next].focus()
  }

  return (
    <div className="grid gap-3.5 lg:grid-cols-2">
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="grid grid-cols-2 gap-3.5 lg:auto-rows-[minmax(150px,1fr)]">
        {items.map((item, index) => {
          const selected = index === active
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`disciplina-${index}`}
              aria-selected={selected}
              aria-controls="disciplina"
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(index)}
              className={`flex min-h-[170px] flex-col items-start justify-between gap-6 rounded-[26px] border p-5 text-left text-[clamp(1.3rem,2vw,1.875rem)] leading-[1.1] font-bold tracking-[-.02em] transition duration-400 ease-expo hover:-translate-y-1 md:p-6 lg:min-h-0 ${items.length % 2 ? 'first:col-span-2' : ''} ${selected ? 'border-action bg-action' : 'border-iron-grey-300 bg-surface hover:bg-iron-grey-200'}`}
            >
              <svg viewBox="0 0 100 100" aria-hidden="true" className={`size-16 transition duration-700 ease-expo ${selected ? 'rotate-90 fill-white' : 'fill-accent'}`}>
                <path fillRule="evenodd" d={ICONS[item.art]} />
              </svg>
              {item.title}
            </button>
          )
        })}
      </div>
      <div
        role="tabpanel"
        id="disciplina"
        aria-labelledby={`disciplina-${active}`}
        tabIndex={0}
        className="flex flex-col overflow-hidden rounded-[26px] bg-white p-[clamp(24px,3vw,44px)] text-carbon-black-500 lg:min-h-[504px]"
      >
        <div key={current.id} className="flex flex-1 animate-rise flex-col">
          <h3 className="text-[clamp(1.75rem,3.2vw,2.875rem)] leading-[1.02] tracking-[-.03em]">{current.title}</h3>
          {current.text && <p className="mt-3.5 max-w-[38ch]">{current.text}</p>}
          <svg viewBox="0 0 400 240" aria-hidden="true" className="mt-5 h-[220px] w-full flex-1">{ART[current.art]}</svg>
        </div>
      </div>
    </div>
  )
}
