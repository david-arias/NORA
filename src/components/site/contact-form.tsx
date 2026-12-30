'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react'
import { sendMessage } from '@/app/(public)/contacto/actions'
import { CONTACT_LIMITS, mailLink, personError } from '@/lib/contact'
import type { GlyphName } from '@/lib/glyphs'
import type { SiteContent } from '@/lib/site'
import { Glyph } from './glyphs'
import { button, quietButton } from './ui'

const STEPS = ['Motivo', 'Detalles', 'Tus datos', 'Enviar']
const REASON_GLYPHS: GlyphName[] = ['trebol', 'molino', 'flor', 'rayos', 'estrella', 'puntos', 'estallido', 'atomo']

type Texts = Pick<SiteContent,
  | 'email' | 'availability' | 'reasonTitle' | 'reasons' | 'topicTitle' | 'topicOther' | 'personTitle' | 'phoneLabel' | 'messageLabel'
  | 'reviewTitle' | 'sendLabel' | 'sendNotesTitle' | 'sendNotes' | 'sentTitle' | 'sentText' | 'mailSubject' | 'menuHome'>
type Topic = { title: string; glyph: GlyphName }

function Option({ label, glyph, index, active, onClick }: { label: string; glyph: GlyphName; index: number; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      style={{ animationDelay: `${80 + index * 45}ms` }}
      className={`group flex min-h-16 animate-rise items-center gap-4 rounded-full border py-3 pr-7 pl-5.5 text-left text-[clamp(1.125rem,1.9vw,1.6rem)] leading-tight tracking-[-.02em] transition-colors duration-300 active:scale-[.98] md:min-h-[70px] md:pr-8.5 ${active ? 'border-ink bg-ink text-ground' : 'border-line hover:border-ink'}`}
    >
      <span aria-hidden="true" className={`transition-transform duration-500 ease-expo group-hover:scale-115 group-hover:rotate-45 ${active ? 'text-ocean-blue-400' : 'text-accent'}`}>
        <Glyph name={glyph} className="size-7 md:size-8" />
      </span>
      {label}
    </button>
  )
}

const Arrow = () => (
  <span aria-hidden="true" className="ml-2 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
)

/** Cuatro pasos y un envío: la respuesta queda en el panel, en Mensajes. */
export function ContactForm({ texts, topics }: { texts: Texts; topics: Topic[] }) {
  const [step, setStep] = useState(0)
  const [reason, setReason] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const [name, setName] = useState('')
  const [mail, setMail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [trap, setTrap] = useState('')
  const [error, setError] = useState<{ field: 'topics' | 'name' | 'mail' | 'phone' | 'send'; text: string } | null>(null)
  const [sent, setSent] = useState(false)
  const [sending, startSending] = useTransition()
  const form = useRef<HTMLFormElement>(null)
  const moved = useRef(false)

  // Lleva el foco al paso nuevo, salvo en la carga inicial.
  useEffect(() => {
    if (!moved.current) return
    window.scrollTo({ top: 0 })
    form.current?.querySelector<HTMLElement>(step === 2 && !sent ? '[name=name]' : 'h1')?.focus({ preventScroll: true })
  }, [step, sent])

  const go = (next: number) => {
    moved.current = true
    setError(null)
    setStep(next)
  }

  const answers = { reason, topics: picked, name, mail, phone, message }
  const options: Topic[] = [...topics, { title: texts.topicOther, glyph: 'asterisco' }]
  const title = sent ? texts.sentTitle : [texts.reasonTitle, texts.topicTitle, texts.personTitle, texts.reviewTitle][step]

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (sending || sent) return
    if (step === 1) {
      if (picked.length === 0) setError({ field: 'topics', text: 'Elige al menos una opción.' })
      else go(2)
    }
    if (step === 2) {
      const problem = personError(answers)
      if (!problem) return go(3)
      setError(problem)
      form.current?.querySelector<HTMLElement>(`[name=${problem.field}]`)?.focus()
    }
    if (step === 3) {
      setError(null)
      startSending(async () => {
        try {
          const result = await sendMessage(answers, trap)
          if (!result.ok) return setError({ field: 'send', text: result.error })
          moved.current = true
          setSent(true)
        } catch {
          setError({ field: 'send', text: 'No se pudo enviar. Revisa tu conexión.' })
        }
      })
    }
  }

  function restart() {
    setReason('')
    setPicked([])
    setMessage('')
    setSent(false)
    go(0)
  }

  const input = 'mt-1.5 w-full rounded-none border-b-2 border-control bg-transparent py-3 font-medium tracking-[-.02em] text-ink outline-none transition-colors duration-300 placeholder:text-iron-grey-500 focus:border-accent aria-invalid:border-danger'
  const review = [
    { label: 'Motivo', value: reason, step: 0 },
    { label: 'Detalles', value: picked.join(', '), step: 1 },
    { label: 'De', value: [name, mail, phone].map((item) => item.trim()).filter(Boolean).join(' · '), step: 2 },
    ...(message.trim() ? [{ label: 'Mensaje', value: message.trim(), step: 2 }] : []),
  ]

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="w-full max-w-[420px]">
          <p className="text-muted" aria-live="polite">{sent ? 'Listo' : `Paso ${step + 1} de ${STEPS.length} · ${STEPS[step]}`}</p>
          <div aria-hidden="true" className="mt-2.5 flex gap-1.5">
            {STEPS.map((label, index) => (
              <span key={label} className="h-1 flex-1 overflow-hidden rounded-full bg-line">
                <span className={`block h-full origin-left transition-[transform,background-color] duration-600 ease-expo ${sent ? 'bg-accent' : 'bg-ink'} ${index <= step ? '' : 'scale-x-0'}`} />
              </span>
            ))}
          </div>
        </div>
        {texts.availability && (
          <p className="flex items-center gap-2.5 text-muted"><span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-accent" />{texts.availability}</p>
        )}
      </div>

      <form ref={form} noValidate onSubmit={onSubmit} aria-busy={sending} className="mt-[clamp(32px,4.5vw,60px)]">
        <label className="absolute -left-[9999px]" aria-hidden="true">
          No rellenes este campo
          <input name="web" tabIndex={-1} autoComplete="off" value={trap} onChange={(event) => setTrap(event.target.value)} />
        </label>
        <div key={sent ? 'fin' : step} className="animate-rise">
          <h1 tabIndex={-1} className="max-w-[17ch] text-[clamp(2.25rem,6.2vw,5.5rem)] leading-[.98] tracking-[-.04em] uppercase outline-none">{title}</h1>

          {sent && (
            <div className="mt-7 grid justify-items-start gap-10">
              {texts.sentText && <p className="max-w-[46ch] text-[clamp(1.25rem,2.1vw,1.75rem)] leading-snug">{texts.sentText}</p>}
              <div className="flex flex-wrap gap-3">
                <Link href="/" className={button}>{texts.menuHome}</Link>
                <button type="button" className={quietButton} onClick={restart}>Enviar otro mensaje</button>
              </div>
            </div>
          )}

          {!sent && step === 0 && (
            <div className="mt-[clamp(28px,3.4vw,46px)] flex flex-wrap gap-2.5">
              {texts.reasons.map((label, index) => (
                <Option
                  key={label}
                  label={label}
                  glyph={REASON_GLYPHS[index % REASON_GLYPHS.length]}
                  index={index}
                  active={reason === label}
                  onClick={() => {
                    setReason(label)
                    go(1)
                  }}
                />
              ))}
            </div>
          )}

          {!sent && step === 1 && (
            <div className="mt-[clamp(28px,3.4vw,46px)] flex flex-wrap gap-2.5">
              {options.map(({ title: label, glyph }, index) => (
                <Option
                  key={label}
                  label={label}
                  glyph={glyph}
                  index={index}
                  active={picked.includes(label)}
                  onClick={() => {
                    setPicked(picked.includes(label) ? picked.filter((item) => item !== label) : [...picked, label])
                    setError(null)
                  }}
                />
              ))}
            </div>
          )}

          {!sent && step === 2 && (
            <div className="mt-[clamp(28px,3.4vw,46px)] grid gap-x-10 gap-y-9 md:grid-cols-2">
              <label className="text-muted">
                Tu nombre
                <input
                  name="name"
                  autoComplete="name"
                  placeholder="Nombre y apellido"
                  value={name}
                  maxLength={CONTACT_LIMITS.name}
                  aria-invalid={error?.field === 'name'}
                  aria-describedby="aviso"
                  className={`${input} text-[clamp(1.3rem,2.6vw,2.25rem)]`}
                  onChange={(event) => {
                    setName(event.target.value)
                    setError(null)
                  }}
                />
              </label>
              <label className="text-muted">
                Tu correo
                <input
                  name="mail"
                  type="email"
                  autoComplete="email"
                  placeholder="nombre@empresa.com"
                  value={mail}
                  maxLength={CONTACT_LIMITS.mail}
                  aria-invalid={error?.field === 'mail'}
                  aria-describedby="aviso"
                  className={`${input} text-[clamp(1.3rem,2.6vw,2.25rem)]`}
                  onChange={(event) => {
                    setMail(event.target.value)
                    setError(null)
                  }}
                />
              </label>
              <label className="text-muted">
                {texts.phoneLabel}
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+57 300 123 4567"
                  value={phone}
                  maxLength={CONTACT_LIMITS.phone}
                  aria-invalid={error?.field === 'phone'}
                  aria-describedby="aviso"
                  className={`${input} text-[clamp(1.3rem,2.6vw,2.25rem)]`}
                  onChange={(event) => {
                    setPhone(event.target.value)
                    setError(null)
                  }}
                />
              </label>
              <label className="text-muted">
                {texts.messageLabel}
                <textarea
                  name="message"
                  rows={1}
                  value={message}
                  maxLength={CONTACT_LIMITS.message}
                  className={`${input} field-sizing-content min-h-[calc(clamp(1.3rem,2.6vw,2.25rem)*1.55+26px)] max-h-[40svh] resize-none text-[clamp(1.2rem,1.9vw,1.6rem)]`}
                  onChange={(event) => setMessage(event.target.value)}
                />
              </label>
            </div>
          )}

          {!sent && step === 3 && (
            <div className="mt-[clamp(28px,3.4vw,46px)] grid gap-x-18 gap-y-9 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
              <dl className="h-fit border-b border-line">
                {review.map(({ label, value, step: target }) => (
                  <div key={label} className="grid min-h-[66px] grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-4 border-t border-line py-2 md:grid-cols-[104px_minmax(0,1fr)_auto]">
                    <dt className="text-muted">{label}</dt>
                    <dd className="max-h-48 overflow-y-auto text-[clamp(1.0625rem,1.6vw,1.375rem)] leading-snug wrap-anywhere whitespace-pre-line">{value}</dd>
                    <button type="button" disabled={sending} onClick={() => go(target)} className="min-h-11 underline decoration-accent underline-offset-4">
                      Editar<span className="sr-only"> {label.toLowerCase()}</span>
                    </button>
                  </div>
                ))}
              </dl>
              {texts.sendNotes.length > 0 && (
                <div className="grid content-start gap-4">
                  {texts.sendNotesTitle && <h2 className="text-base font-normal text-muted">{texts.sendNotesTitle}</h2>}
                  <ul className="grid gap-3">
                    {texts.sendNotes.map((note, index) => (
                      <li key={index} className="flex gap-3 leading-snug">
                        <span aria-hidden="true" className="mt-[.42em] size-2.5 shrink-0 rounded-[3px] bg-accent" />{note}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {!sent && step > 0 && (
            <div className="mt-[clamp(36px,4.5vw,56px)] flex flex-wrap items-center gap-3">
              <button type="button" className={quietButton} disabled={sending} onClick={() => go(step - 1)}>Atrás</button>
              <button className={`${button} group`} disabled={sending}>
                {step < 3 ? 'Siguiente' : sending ? 'Enviando…' : texts.sendLabel}<Arrow />
              </button>
              {step === 1 && !error && <span className="text-muted">Puedes elegir varias</span>}
              <span id="aviso" role="alert" className="text-danger">{error?.text}</span>
              {error?.field === 'send' && (
                <a href={mailLink(texts, answers)} className="inline-flex min-h-11 items-center">Enviarlo desde mi correo</a>
              )}
            </div>
          )}
        </div>
      </form>
    </>
  )
}
