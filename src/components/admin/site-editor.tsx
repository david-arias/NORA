'use client'

import { useEffect, useState, useTransition } from 'react'
import { saveSite } from '@/app/admin/actions'
import {
  DISCIPLINE_ART, TEXT_FIELDS,
  type Discipline, type DisciplineArt, type ImageSlot, type SiteContent, type SiteLink, type TextKey,
} from '@/lib/site'
import { ListActions } from './list-actions'
import { SiteImage } from './site-image'

const HINTS: Partial<Record<TextKey, string>> = {
  headline: 'Va junto a tu nombre y en el título para buscadores.',
  heroLine1: 'En la portada se ve en mayúsculas.',
  heroLine3: 'Va seguida de las palabras que rotan.',
  ringText: 'Da vueltas alrededor de la flecha. Vacío oculta el sello.',
  intro: 'Una o dos frases debajo del titular.',
  description: 'Lo que muestran Google y las redes al compartir el sitio.',
  statement: 'Se enciende palabra por palabra al bajar.',
  aboutText: 'Deja una línea en blanco entre párrafos. La sección aparece cuando hay texto o foto.',
  contactLabel: 'También es el botón de la cabecera.',
  email: 'Será visible para cualquiera. Sin correo no se muestran el botón, la página ni el formulario de contacto.',
  availability: 'Aparece en el menú y en la página de contacto.',
}
const LONG: TextKey[] = ['description', 'intro', 'statement', 'aboutText']

const SECTIONS = [
  ['general', 'General'], ['portada', 'Portada'], ['sobre-mi', 'Sobre mí'], ['bento', 'Bento'],
  ['proyectos', 'Proyectos'], ['contacto', 'Contacto'], ['formulario', 'Formulario'], ['menu', 'Menú'],
] as const

export function SiteEditor({
  content: initial,
  images,
}: {
  content: SiteContent
  images: Partial<Record<ImageSlot, { url: string; alt: string }>>
}) {
  const [content, setContent] = useState(initial)
  const [reasons, setReasons] = useState(initial.reasons.join('\n'))
  const [wavePhrases, setWavePhrases] = useState(initial.wavePhrases.join('\n'))
  const [heroWords, setHeroWords] = useState(initial.heroWords.join('\n'))
  const [alts, setAlts] = useState<Partial<Record<ImageSlot, string>>>(() =>
    Object.fromEntries(Object.entries(images).map(([slot, image]) => [slot, image.alt])),
  )
  const [dirty, setDirty] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const set = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => {
    setContent((current) => ({ ...current, [key]: value }))
    setDirty(true)
    setMessage(null)
  }
  const setDiscipline = (id: string, change: Partial<Discipline>) =>
    set('disciplines', content.disciplines.map((item) => (item.id === id ? { ...item, ...change } : item)))
  const setLink = (index: number, change: Partial<SiteLink>) =>
    set('links', content.links.map((item, position) => (position === index ? { ...item, ...change } : item)))

  function save() {
    setMessage(null)
    startTransition(async () => {
      try {
        const result = await saveSite(
          { ...content, heroWords: heroWords.split('\n'), wavePhrases: wavePhrases.split('\n'), reasons: reasons.split('\n') },
          alts,
        )
        if (!result.ok) return setMessage({ ok: false, text: result.error })
        setDirty(false)
        setMessage({ ok: true, text: 'Guardado. Ya se ve en el sitio.' })
      } catch {
        setMessage({ ok: false, text: 'No hay conexión. Tus cambios siguen en pantalla; vuelve a intentarlo.' })
      }
    })
  }

  const field = (key: TextKey) => {
    const spec = TEXT_FIELDS[key]
    const shared = {
      value: content[key],
      maxLength: spec.max,
      required: 'required' in spec,
      onChange: (event: { target: { value: string } }) => set(key, event.target.value),
    }
    return (
      <label className="field" key={key}>
        <span>{spec.label}{HINTS[key] && <small>{HINTS[key]}</small>}</span>
        {LONG.includes(key)
          ? <textarea rows={key === 'aboutText' ? 8 : 2} {...shared} />
          : <input type={key === 'email' ? 'email' : 'text'} {...shared} />}
      </label>
    )
  }

  const image = (slot: ImageSlot, name: string, hint: string, className: string, required = false) => (
    <SiteImage
      slot={slot}
      name={name}
      hint={hint}
      required={required}
      url={images[slot]?.url ?? null}
      alt={alts[slot] ?? ''}
      className={className}
      onAltChange={(alt) => {
        setAlts((current) => ({ ...current, [slot]: alt }))
        if (images[slot]) setDirty(true)
      }}
    />
  )

  return (
    <form
      className="editor"
      onSubmit={(event) => {
        event.preventDefault()
        save()
      }}
    >
      <div className="stack">
        <h1>Contenido del sitio</h1>
        <p>Al guardar, los cambios se publican. Lo que dejes vacío no se muestra.</p>
        <nav aria-label="Secciones" className="flex flex-wrap gap-x-5">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center">{label}</a>
          ))}
        </nav>
      </div>

      <section className="stack scroll-mt-6" id="general">
        <h2>General</h2>
        {field('name')}
        {field('description')}
      </section>

      <section className="stack scroll-mt-6" id="portada">
        <h2>Portada</h2>
        {field('headline')}
        {field('heroLine1')}
        {field('heroLine2')}
        {field('heroLine3')}
        <label className="field">
          <span>Palabras que rotan<small>Una por línea, hasta 8. Con una sola, se queda fija.</small></span>
          <textarea
            rows={4}
            value={heroWords}
            onChange={(event) => {
              setHeroWords(event.target.value)
              setDirty(true)
              setMessage(null)
            }}
          />
        </label>
        {field('intro')}
        {field('heroButton')}
        {field('ringText')}
        <h3>Imagen principal</h3>
        {image('hero-main', 'la imagen principal', 'PNG o WebP con fondo transparente, vertical, de unos 1300 × 1600 px.', 'h-56 w-auto rounded')}
        <h3>Imagen secundaria</h3>
        {image('hero-second', 'la imagen secundaria', 'PNG o WebP con fondo transparente, de unos 1000 × 700 px.', 'h-32 w-auto rounded')}
        <h3>Cinta ondulada</h3>
        <label className="field">
          <span>Textos de la cinta<small>Uno por línea, hasta 8. Pasa entre la portada y la frase grande. Vacío la oculta.</small></span>
          <textarea
            rows={4}
            value={wavePhrases}
            onChange={(event) => {
              setWavePhrases(event.target.value)
              setDirty(true)
              setMessage(null)
            }}
          />
        </label>
        <h3>Frase</h3>
        {field('statement')}
      </section>

      <section className="stack scroll-mt-6" id="sobre-mi">
        <h2>Sobre mí</h2>
        {field('aboutTitle')}
        {field('aboutText')}
        {image('about', 'tu foto', 'WebP, AVIF, JPEG o PNG.', 'aspect-[0.85] w-40 rounded-r-full object-cover', true)}
      </section>

      <section className="stack scroll-mt-6" id="bento">
        <h2>Bento</h2>
        <p>Las mismas disciplinas ordenan los filtros de proyectos y las opciones del formulario.</p>
        {field('disciplinesTitle')}
        {content.disciplines.map((item, index) => (
          <fieldset key={item.id} className="stack m-0 w-full border-0 border-b border-line p-0 pb-5">
            <legend className="sr-only">Disciplina {index + 1}</legend>
            <div className="columns">
              <label className="field">
                Disciplina
                <input value={item.title} required maxLength={40} onChange={(e) => setDiscipline(item.id, { title: e.target.value })} />
              </label>
              <label className="field">
                Ilustración
                <select value={item.art} onChange={(e) => setDiscipline(item.id, { art: e.target.value as DisciplineArt })}>
                  {Object.entries(DISCIPLINE_ART).map(([art, label]) => <option key={art} value={art}>{label}</option>)}
                </select>
              </label>
            </div>
            <label className="field">
              Texto
              <textarea rows={2} value={item.text} maxLength={200} onChange={(e) => setDiscipline(item.id, { text: e.target.value })} />
            </label>
            <ListActions items={content.disciplines} index={index} name={item.title} onChange={(next) => set('disciplines', next)} />
          </fieldset>
        ))}
        {content.disciplines.length < 6 && (
          <button
            type="button"
            className="button button-quiet"
            onClick={() => set('disciplines', [
              ...content.disciplines,
              { id: crypto.randomUUID(), title: '', text: '', art: 'composition' },
            ])}
          >
            Añadir disciplina
          </button>
        )}
      </section>

      <section className="stack scroll-mt-6" id="proyectos">
        <h2>Proyectos</h2>
        <p>Cada proyecto se edita en su propia ficha.</p>
        {field('projectsTitle')}
      </section>

      <section className="stack scroll-mt-6" id="contacto">
        <h2>Contacto</h2>
        {field('email')}
        {field('contactTitle')}
        {field('contactLabel')}
        {field('availability')}
        <h3>Redes y enlaces</h3>
        {content.links.map((item, index) => (
          <fieldset key={index} className="stack m-0 w-full border-0 border-b border-line p-0 pb-5">
            <legend className="sr-only">Enlace {index + 1}</legend>
            <div className="columns">
              <label className="field">
                Nombre
                <input value={item.label} required maxLength={40} onChange={(e) => setLink(index, { label: e.target.value })} />
              </label>
              <label className="field">
                Dirección
                <input
                  type="url"
                  value={item.url}
                  required
                  maxLength={500}
                  pattern="https://.*"
                  title="Debe empezar por https://"
                  onChange={(e) => setLink(index, { url: e.target.value })}
                />
              </label>
            </div>
            <ListActions items={content.links} index={index} name={item.label} onChange={(next) => set('links', next)} />
          </fieldset>
        ))}
        {content.links.length < 12 && (
          <button type="button" className="button button-quiet" onClick={() => set('links', [...content.links, { label: '', url: '' }])}>
            Añadir enlace
          </button>
        )}
      </section>

      <section className="stack scroll-mt-6" id="formulario">
        <h2>Formulario</h2>
        {field('reasonTitle')}
        <label className="field">
          <span>Motivos<small>Uno por línea.</small></span>
          <textarea
            rows={4}
            required
            value={reasons}
            onChange={(event) => {
              setReasons(event.target.value)
              setDirty(true)
              setMessage(null)
            }}
          />
        </label>
        {field('topicTitle')}
        {field('topicOther')}
        {field('personTitle')}
        {field('reviewTitle')}
        {field('mailSubject')}
      </section>

      <section className="stack scroll-mt-6" id="menu">
        <h2>Menú</h2>
        <div className="columns">
          {field('menuHome')}
          {field('menuProjects')}
          {field('menuAbout')}
          {field('menuContact')}
        </div>
      </section>

      <div className="save-bar">
        <p role="status" className={message ? (message.ok ? 'ok' : 'danger') : undefined}>
          {pending ? 'Guardando…' : (message?.text ?? (dirty ? 'Hay cambios sin guardar.' : ''))}
        </p>
        <button className="button" disabled={pending}>Guardar y publicar</button>
      </div>
    </form>
  )
}
