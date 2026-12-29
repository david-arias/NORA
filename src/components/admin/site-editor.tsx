'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { saveSite } from '@/app/admin/actions'
import { CONTENT_SECTIONS, readSection, sectionHref, type SectionId } from '@/lib/admin-sections'
import {
  DISCIPLINE_ART,
  TEXT_FIELDS,
  type Discipline,
  type DisciplineArt,
  type ImageSlot,
  type SiteContent,
  type SiteLink,
  type TextKey,
} from '@/lib/site'
import { Icon } from './icons'
import { CharacterImages } from './character-images'
import { ListActions } from './list-actions'
import { SaveBar, type SaveMessage } from './save-bar'
import { SiteImage } from './site-image'
import { StatementIcons } from './statement-icons'
import { box, Card, PageTitle } from './ui'

const HINTS: Partial<Record<TextKey, string>> = {
  headline: 'Va junto a tu nombre y en el título para buscadores.',
  heroLine1: 'En la portada se ve en mayúsculas.',
  heroLine3: 'Va seguida de las palabras que rotan.',
  ringText: 'Da vueltas alrededor de la flecha. Vacío oculta el sello.',
  intro: 'Una o dos frases debajo del titular.',
  description: 'Lo que muestran Google y las redes al compartir el sitio.',
  statement: 'Se arma por partes al bajar la página. Las comas y los puntos marcan las pausas.',
  aboutText: 'Deja una línea en blanco entre párrafos. La sección aparece cuando hay texto o foto.',
  contactLabel: 'También es el botón de la cabecera.',
  email: 'Será visible para cualquiera. Sin correo no se muestran el botón, la página ni el formulario de contacto.',
  availability: 'Aparece en el menú y en la página de contacto.',
  location: 'Ciudad o zona horaria, al pie del menú. Vacío no se muestra.',
}
const LONG: TextKey[] = ['description', 'intro', 'statement', 'aboutText']

export function SiteEditor({
  content: initial,
  images,
}: {
  content: SiteContent
  images: Partial<Record<ImageSlot, { url: string; alt: string; width: number; height: number }>>
}) {
  const [content, setContent] = useState(initial)
  const [reasons, setReasons] = useState(initial.reasons.join('\n'))
  const [wavePhrases, setWavePhrases] = useState(initial.wavePhrases.join('\n'))
  const [accents, setAccents] = useState(initial.statementAccents.join('\n'))
  const [heroWords, setHeroWords] = useState(initial.heroWords.join('\n'))
  const [alts, setAlts] = useState<Partial<Record<ImageSlot, string>>>(() =>
    Object.fromEntries(Object.entries(images).map(([slot, image]) => [slot, image.alt])),
  )
  const [dirty, setDirty] = useState(false)
  const [message, setMessage] = useState<SaveMessage>(null)
  const [pending, startTransition] = useTransition()

  const section = readSection(useSearchParams().get('seccion'))
  const { label, hint } = CONTENT_SECTIONS.find(({ id }) => id === section)!
  const invalid = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    invalid.current?.reportValidity()
    invalid.current = null
  }, [section])

  const open = (id: SectionId) => window.history.pushState(null, '', sectionHref(id))

  // Los apartados ocultos también se comprueban: si falla uno, se abre antes de avisar.
  function submit(form: HTMLFormElement) {
    const field = form.querySelector<HTMLInputElement>(':is(input, textarea, select):invalid')
    if (!field) return save()
    const owner = readSection(field.closest<HTMLElement>('[data-section]')?.dataset.section ?? null)
    if (owner === section) return field.reportValidity()
    invalid.current = field
    open(owner)
  }

  const set = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => {
    setContent((current) => ({ ...current, [key]: value }))
    setDirty(true)
    setMessage(null)
  }
  const setDiscipline = (id: string, change: Partial<Discipline>) =>
    set(
      'disciplines',
      content.disciplines.map((item) => (item.id === id ? { ...item, ...change } : item)),
    )
  const setLink = (index: number, change: Partial<SiteLink>) =>
    set(
      'links',
      content.links.map((item, position) => (position === index ? { ...item, ...change } : item)),
    )

  function save() {
    setMessage(null)
    startTransition(async () => {
      try {
        const result = await saveSite(
          { ...content, heroWords: heroWords.split('\n'), wavePhrases: wavePhrases.split('\n'), statementAccents: accents.split('\n'), reasons: reasons.split('\n') },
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
        <span>
          {spec.label}
          {HINTS[key] && <small>{HINTS[key]}</small>}
        </span>
        {LONG.includes(key) ? (
          <textarea rows={key === 'aboutText' ? 8 : 2} {...shared} />
        ) : (
          <input type={key === 'email' ? 'email' : 'text'} {...shared} />
        )}
      </label>
    )
  }

  const image = (slot: ImageSlot, name: string, hint: string, required = false) => (
    <SiteImage
      slot={slot}
      name={name}
      hint={hint}
      required={required}
      url={images[slot]?.url ?? null}
      alt={alts[slot] ?? ''}
      onAltChange={(alt) => {
        setAlts((current) => ({ ...current, [slot]: alt }))
        if (images[slot]) setDirty(true)
      }}
    />
  )

  const lines = (title: string, help: string, value: string, change: (value: string) => void, required = false) => (
    <label className="field">
      <span>
        {title}
        <small>{help}</small>
      </span>
      <textarea
        rows={4}
        required={required}
        value={value}
        onChange={(event) => {
          change(event.target.value)
          setDirty(true)
          setMessage(null)
        }}
      />
    </label>
  )
  const part = (id: SectionId, children: React.ReactNode, className = '') => (
    <div data-section={id} hidden={section !== id} className={section === id ? `grid items-start gap-5 ${className}` : undefined}>
      {children}
    </div>
  )
  const split = 'xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]'

  return (
    <form
      noValidate
      className="grid gap-7"
      onSubmit={(event) => {
        event.preventDefault()
        submit(event.currentTarget)
      }}
    >
      <PageTitle title={label} hint={hint} />
      <div role="group" aria-label="Apartados" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:-mx-8 sm:px-8 lg:hidden">
        {CONTENT_SECTIONS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={section === id}
            onClick={() => open(id)}
            className={`min-h-11 shrink-0 rounded-full border px-4 ${section === id ? 'border-accent bg-ocean-blue-400/40' : 'border-white/15 bg-white/5'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {part(
        'general',
        <>
          <Card title="Identidad">
            {field('name')}
            {field('description')}
          </Card>
          <Card title="Sección de proyectos" hint="Cada proyecto se edita en su propia ficha.">
            {field('projectsTitle')}
          </Card>
        </>,
        split,
      )}

      {part(
        'menu',
        <>
          <Card title="Personaje" hint="La cabeza y los ojos siguen al cursor. Se arma con capas del mismo tamaño.">
            <CharacterImages images={images} visible={section === 'menu'} />
          </Card>
          <div className="grid gap-5">
            <Card title="Enlaces" hint="En el menú se ven en mayúsculas.">
              {field('menuHome')}
              {field('menuProjects')}
              {field('menuAbout')}
              {field('menuContact')}
            </Card>
            <Card title="Pie del menú" hint="También muestra el correo, la disponibilidad y las redes de Contacto.">
              {field('location')}
            </Card>
          </div>
        </>,
        split,
      )}

      {part(
        'portada',
        <>
          <div className="grid gap-5">
            <Card title="Titular">
              {field('headline')}
              {field('heroLine1')}
              {field('heroLine2')}
              {field('heroLine3')}
              {lines('Palabras que rotan', 'Una por línea, hasta 8. Con una sola, se queda fija.', heroWords, setHeroWords)}
            </Card>
            <Card title="Presentación y botón">
              {field('intro')}
              {field('heroButton')}
              {field('ringText')}
            </Card>
            <Card title="Cinta ondulada" hint="Pasa entre la portada y la frase grande.">
              {lines('Textos de la cinta', 'Uno por línea, hasta 8. Vacío la oculta.', wavePhrases, setWavePhrases)}
            </Card>
            <Card title="Frase animada">
              {field('statement')}
              {lines('Palabras destacadas', 'Una por línea, hasta 8, tal como están en la frase. Quedan en azul al terminar.', accents, setAccents)}
            </Card>
            <Card title="Iconos de la frase" hint="Aparecen alrededor mientras la frase se arma.">
              <StatementIcons images={images} />
            </Card>
          </div>
          <div className="grid gap-5">
            <Card title="Imagen principal">
              {image('hero-main', 'la imagen principal', 'PNG o WebP con fondo transparente, vertical, de unos 1300 × 1600 px.')}
            </Card>
            <Card title="Imagen secundaria">
              {image('hero-second', 'la imagen secundaria', 'PNG o WebP con fondo transparente, de unos 1000 × 700 px.')}
            </Card>
          </div>
        </>,
        split,
      )}

      {part(
        'sobre-mi',
        <>
          <Card title="Historia">
            {field('aboutTitle')}
            {field('aboutText')}
          </Card>
          <Card title="Foto">{image('about', 'tu foto', 'WebP, AVIF, JPEG o PNG.', true)}</Card>
        </>,
        split,
      )}

      {part(
        'bento',
        <>
          <Card title="Título de la sección">{field('disciplinesTitle')}</Card>
          <Card title="Tarjetas" hint="Hasta seis. El orden es el mismo que en el sitio.">
            <div className="grid gap-4 xl:grid-cols-2">
              {content.disciplines.map((item, index) => (
                <fieldset key={item.id} className={box}>
                  <legend className="sr-only">Disciplina {index + 1}</legend>
                  <div className="columns">
                    <label className="field">
                      Disciplina
                      <input
                        value={item.title}
                        required
                        maxLength={40}
                        onChange={(e) => setDiscipline(item.id, { title: e.target.value })}
                      />
                    </label>
                    <label className="field">
                      Ilustración
                      <select value={item.art} onChange={(e) => setDiscipline(item.id, { art: e.target.value as DisciplineArt })}>
                        {Object.entries(DISCIPLINE_ART).map(([art, label]) => (
                          <option key={art} value={art}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className="field">
                    Texto
                    <textarea
                      rows={2}
                      value={item.text}
                      maxLength={200}
                      onChange={(e) => setDiscipline(item.id, { text: e.target.value })}
                    />
                  </label>
                  <ListActions
                    items={content.disciplines}
                    index={index}
                    name={item.title}
                    onChange={(next) => set('disciplines', next)}
                  />
                </fieldset>
              ))}
            </div>
            {content.disciplines.length < 6 && (
              <button
                type="button"
                className="button button-quiet w-fit"
                onClick={() =>
                  set('disciplines', [
                    ...content.disciplines,
                    { id: crypto.randomUUID(), title: '', text: '', art: 'composition' },
                  ])
                }
              >
                <Icon name="plus" />
                Añadir disciplina
              </button>
            )}
          </Card>
        </>,
      )}

      {part(
        'contacto',
        <>
          <Card title="Datos de contacto">
            {field('email')}
            {field('contactTitle')}
            {field('contactLabel')}
            {field('availability')}
          </Card>
          <Card title="Redes y enlaces">
            {content.links.map((item, index) => (
              <fieldset key={index} className={box}>
                <legend className="sr-only">Enlace {index + 1}</legend>
                <div className="columns">
                  <label className="field">
                    Nombre
                    <input
                      value={item.label}
                      required
                      maxLength={40}
                      onChange={(e) => setLink(index, { label: e.target.value })}
                    />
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
              <button
                type="button"
                className="button button-quiet w-fit"
                onClick={() => set('links', [...content.links, { label: '', url: '' }])}
              >
                <Icon name="plus" />
                Añadir enlace
              </button>
            )}
          </Card>
        </>,
        'xl:grid-cols-2',
      )}

      {part(
        'formulario',
        <>
          <Card title="Preguntas">
            {field('reasonTitle')}
            {lines('Motivos', 'Uno por línea.', reasons, setReasons, true)}
            {field('topicTitle')}
            {field('topicOther')}
            {field('personTitle')}
          </Card>
          <Card title="Revisión y envío">
            {field('reviewTitle')}
            {field('mailSubject')}
          </Card>
        </>,
        split,
      )}

      <SaveBar dirty={dirty} pending={pending} message={message}>
        <button className="button" disabled={pending}>
          Guardar y publicar
        </button>
      </SaveBar>
    </form>
  )
}
