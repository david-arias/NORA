'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { contactMessage, mailLink, personError } from '@/lib/contact'
import type { SiteContent } from '@/lib/site'
import { button, quietButton } from './ui'

const STEPS = ['Motivo', 'Detalles', 'Tus datos', 'Revisar']

type Texts = Pick<SiteContent,
  'email' | 'reasonTitle' | 'reasons' | 'topicTitle' | 'topicOther' | 'personTitle' | 'reviewTitle' | 'mailSubject'>

function Option({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`group flex min-h-16 items-center gap-3.5 rounded-full border py-3 pr-7 pl-5.5 text-left text-[clamp(1.125rem,1.8vw,1.4375rem)] leading-tight transition duration-300 ${active ? 'border-action bg-action' : 'border-line hover:border-accent'}`}
    >
      <span aria-hidden="true" className={`h-5.5 w-[19px] flex-none rounded-r-full transition duration-500 ease-expo ${active ? 'rotate-90 bg-white' : 'bg-accent group-hover:rotate-90'}`} />
      {label}
    </button>
  )
}

/** Cuatro pasos que preparan un correo. No envía ni guarda nada: el mensaje sale del correo de quien escribe. */
export function ContactForm({ texts, topics }: { texts: Texts; topics: string[] }) {
  const [step, setStep] = useState(0)
  const [reason, setReason] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const [name, setName] = useState('')
  const [mail, setMail] = useState('')
  const [error, setError] = useState<{ field: 'topics' | 'name' | 'mail'; text: string } | null>(null)
  const [copied, setCopied] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const moved = useRef(false)

  // Lleva el foco al paso nuevo, salvo en la carga inicial.
  useEffect(() => {
    if (!moved.current) return
    form.current?.querySelector<HTMLElement>(step === 2 ? 'input' : 'h1')?.focus({ preventScroll: step !== 2 })
  }, [step])

  const go = (next: number) => {
    moved.current = true
    setError(null)
    setCopied('')
    setStep(next)
  }

  const answers = { reason, topics: picked, name, mail }
  const options = [...topics, texts.topicOther]
  const title = [texts.reasonTitle, texts.topicTitle, texts.personTitle, texts.reviewTitle][step]

  function onSubmit(event: FormEvent) {
    event.preventDefault()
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
  }

  const input = 'mt-1.5 w-full rounded-none border-b-2 border-control bg-transparent py-3 text-[clamp(1.3rem,2.3vw,1.875rem)] font-medium text-ink outline-none transition duration-300 focus:border-accent aria-invalid:border-danger'

  return (
    <>
      <p className="text-muted" aria-live="polite">Paso {step + 1} de {STEPS.length}: {STEPS[step]}</p>
      <div aria-hidden="true" className="mt-2.5 flex max-w-[460px] gap-2">
        {STEPS.map((label, index) => (
          <span key={label} className="h-1 flex-1 overflow-hidden rounded-full bg-line">
            <span className={`block h-full origin-left bg-accent transition-transform duration-600 ease-expo ${index <= step ? '' : 'scale-x-0'}`} />
          </span>
        ))}
      </div>

      <form ref={form} noValidate onSubmit={onSubmit} className="mt-[clamp(32px,5vw,64px)]">
        <div key={step} className="animate-rise">
          <h1 tabIndex={-1} className="max-w-[16ch] text-[clamp(2.375rem,6vw,5.25rem)] leading-none tracking-[-.03em] outline-none">{title}</h1>

          {step === 0 && (
            <div className="mt-9 flex flex-wrap gap-3">
              {texts.reasons.map((label) => (
                <Option
                  key={label}
                  label={label}
                  active={reason === label}
                  onClick={() => {
                    setReason(label)
                    go(1)
                  }}
                />
              ))}
            </div>
          )}

          {step === 1 && (
            <>
              <p className="mt-5 text-muted">Puedes elegir varias.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {options.map((label) => (
                  <Option
                    key={label}
                    label={label}
                    active={picked.includes(label)}
                    onClick={() => {
                      setPicked(picked.includes(label) ? picked.filter((item) => item !== label) : [...picked, label])
                      setError(null)
                    }}
                  />
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <div className="mt-10 grid gap-9 md:grid-cols-2">
              <label className="text-muted">
                Tu nombre
                <input
                  name="name"
                  autoComplete="name"
                  value={name}
                  maxLength={100}
                  aria-invalid={error?.field === 'name'}
                  aria-describedby="aviso"
                  className={input}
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
                  value={mail}
                  maxLength={200}
                  aria-invalid={error?.field === 'mail'}
                  aria-describedby="aviso"
                  className={input}
                  onChange={(event) => {
                    setMail(event.target.value)
                    setError(null)
                  }}
                />
              </label>
            </div>
          )}

          {step === 3 && (
            <dl className="mt-8 max-w-[760px] border-b border-line">
              {[['Motivo', reason], ['Detalles', picked.join(', ')], ['De', `${name.trim()}, ${mail.trim()}`]].map(([label, value], index) => (
                <div key={label} className="grid min-h-[62px] grid-cols-[80px_minmax(0,1fr)_auto] items-center gap-4 border-t border-line md:grid-cols-[110px_minmax(0,1fr)_auto]">
                  <dt className="text-muted">{label}</dt>
                  <dd className="wrap-anywhere">{value}</dd>
                  <button type="button" onClick={() => go(index)} className="min-h-11 underline decoration-accent underline-offset-4">
                    Editar<span className="sr-only"> {label.toLowerCase()}</span>
                  </button>
                </div>
              ))}
            </dl>
          )}

          {step > 0 && (
            <div className="mt-11 flex flex-wrap items-center gap-3">
              <button type="button" className={quietButton} onClick={() => go(step - 1)}>Atrás</button>
              {step < 3 && <button className={button}>Siguiente</button>}
              {step === 3 && (
                <>
                  <a className={button} href={mailLink(texts, answers)}>Abrir borrador de correo</a>
                  <button
                    type="button"
                    className={quietButton}
                    onClick={() => navigator.clipboard
                      .writeText(`Para: ${texts.email}\n\n${contactMessage(answers)}`)
                      .then(() => setCopied('Copiado'), () => setCopied('No se pudo copiar'))}
                  >
                    Copiar mensaje
                  </button>
                </>
              )}
              <span id="aviso" role="alert" className="text-danger">{error?.text}</span>
              <span role="status">{copied}</span>
            </div>
          )}
          {step === 3 && <p className="mt-6 text-muted">Se abre en tu aplicación de correo. Nada se envía desde esta página.</p>}
        </div>
      </form>
    </>
  )
}
