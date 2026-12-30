'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { saveSite } from '@/app/admin/actions'
import { CONTENT_SECTIONS, readSection, sectionHref, type SectionId } from '@/lib/admin-sections'
import { LOADER_MAX_SECONDS, LOADER_SIZE } from '@/lib/loader'
import {
  itemSlot,
  TEXT_FIELDS,
  type BySlot,
  type Discipline,
  type ImageSlot,
  type SiteContent,
  type SiteLink,
  type TextKey,
} from '@/lib/site'
import { BrandLibrary } from './brand-library'
import { GlyphPicker, ToolPicker } from './discipline-fields'
import { IconText } from './icon-text'
import { Icon } from './icons'
import { CharacterImages } from './character-images'
import { LoaderVideoField } from './loader-video-field'
import { ListActions } from './list-actions'
import { SaveBar, type SaveMessage } from './save-bar'
import { SiteImage } from './site-image'
import { StatementIcons } from './statement-icons'
import { TalkImages } from './talk-images'
import { box, Card, PageTitle } from './ui'

const HINTS: Partial<Record<TextKey, string>> = {
  headline: 'Va junto a tu nombre y en el título para buscadores.',
  heroLine1: 'En la portada se ve en mayúsculas.',
  heroLine3: 'Va seguida de las palabras que rotan.',
  ringText: 'Da vueltas alrededor de la flecha. Vacío oculta el sello.',
  intro: 'Una o dos frases debajo del titular.',
  description: 'Lo que muestran Google y las redes al compartir el sitio.',
  statement: 'Se arma por partes al bajar la página. Las comas y los puntos marcan las pausas.',
  storyText: 'Deja una línea en blanco entre párrafos. Toca un icono para insertarlo donde esté el cursor.',
  numbersText: 'Una o dos frases. Toca un icono para insertarlo donde esté el cursor.',
  teamsNote: 'Va en una pastilla debajo del título.',
  projectsIntro: 'Va junto al título en /proyectos. Vacío no se muestra.',
  projectsAll: 'Debajo de los proyectos del inicio.',
  contactTitle: 'Abre la sección final. El sitio le cambia letras por formas.',
  contactLabel: 'El botón de la cabecera y del menú.',
  email: 'Será visible para cualquiera: se ve enorme en la sección final. Sin correo no se muestran los botones, la página ni el formulario de contacto.',
  talkDetails: 'Lleva a la página del formulario.',
  talkOpenTitle: 'Va encima de las etiquetas.',
  availability: 'Aparece en el menú y en la página de contacto.',
  loaderText: 'Abajo, mientras carga. Vacío muestra tu nombre público.',
  location: 'Ciudad o zona horaria, al pie del menú y de cada página. Vacío no se muestra.',
}
const LONG: TextKey[] = ['description', 'intro', 'statement', 'projectsIntro']

export function SiteEditor({
  content: initial,
  images,
}: {
  content: SiteContent
  images: BySlot<{ url: string; alt: string; width: number; height: number }>
}) {
  const [content, setContent] = useState(initial)
  const [talkOpen, setTalkOpen] = useState(initial.talkOpen.join('\n'))
  const [talkGreetings, setTalkGreetings] = useState(initial.talkGreetings.join('\n'))
  const [sendNotes, setSendNotes] = useState(initial.sendNotes.join('\n'))
  const [reasons, setReasons] = useState(initial.reasons.join('\n'))
  const [wavePhrases, setWavePhrases] = useState(initial.wavePhrases.join('\n'))
  const [accents, setAccents] = useState(initial.statementAccents.join('\n'))
  const [numbersLines, setNumbersLines] = useState(initial.numbersLines.join('\n'))
  const [heroWords, setHeroWords] = useState(initial.heroWords.join('\n'))
  const [alts, setAlts] = useState<BySlot<string>>(() =>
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
  const change = <K extends keyof SiteContent>(key: K, update: (value: SiteContent[K]) => SiteContent[K]) => {
    setContent((current) => ({ ...current, [key]: update(current[key]) }))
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
          { ...content, heroWords: heroWords.split('\n'), wavePhrases: wavePhrases.split('\n'), statementAccents: accents.split('\n'), numbersLines: numbersLines.split('\n'), reasons: reasons.split('\n'), sendNotes: sendNotes.split('\n'), talkOpen: talkOpen.split('\n'), talkGreetings: talkGreetings.split('\n') },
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
          <textarea rows={2} {...shared} />
        ) : (
          <input type={key === 'email' ? 'email' : 'text'} {...shared} />
        )}
      </label>
    )
  }

  const iconField = (key: TextKey, rows: number) => (
    <IconText
      label={TEXT_FIELDS[key].label}
      hint={HINTS[key] ?? ''}
      value={content[key]}
      rows={rows}
      max={TEXT_FIELDS[key].max}
      onChange={(value) => set(key, value)}
    />
  )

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
        'transicion',
        <>
          <Card title="Video" hint="Se ve mientras se pasa de una página a otra. El fondo liso del video se vuelve transparente, y la pantalla toma su color.">
            <LoaderVideoField
              url={images['loader-video']?.url ?? null}
              color={content.loaderColor}
              size={content.loaderSize}
              text={content.loaderText || content.name}
              onColorSaved={(loaderColor) => setContent((current) => ({ ...current, loaderColor }))}
            />
          </Card>
          <Card title="Ajustes">
            <label className="check">
              <input type="checkbox" checked={content.loaderVideo} onChange={(event) => set('loaderVideo', event.target.checked)} />
              Mostrar el video en la transición
            </label>
            <label className="field">
              <span>
                Tiempo del video en pantalla: {content.loaderSeconds.toLocaleString('es')} s
                <small>Lo mínimo que se ve, aunque la página cargue antes. Más tiempo hace más lento navegar.</small>
              </span>
              <input
                type="range"
                min={0}
                max={LOADER_MAX_SECONDS}
                step={0.25}
                value={content.loaderSeconds}
                onChange={(event) => set('loaderSeconds', Number(event.target.value))}
                className="accent-accent"
              />
            </label>
            <label className="field">
              <span>
                Tamaño del video: {content.loaderSize} %
                <small>Del ancho de la pantalla. En el celular se ve más grande para que no se pierda.</small>
              </span>
              <input
                type="range"
                min={LOADER_SIZE.min}
                max={LOADER_SIZE.max}
                step={5}
                value={content.loaderSize}
                onChange={(event) => set('loaderSize', Number(event.target.value))}
                className="accent-accent"
              />
            </label>
            <label className="field">
              <span>
                Color de la pantalla
                <small>Se ajusta solo al cambiar el video. Puedes elegir otro.</small>
              </span>
              <input type="color" value={content.loaderColor} onChange={(event) => set('loaderColor', event.target.value)} className="h-12 p-1.5" />
            </label>
            {field('loaderText')}
          </Card>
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
          <div className="grid gap-5">
            <Card title="Historia" hint="Título grande y texto con iconos. Al título, el sitio le cambia letras por formas.">
              {field('storyTitle')}
              {iconField('storyText', 10)}
            </Card>
            <Card title="Cifras" hint="Titular de varias líneas, texto y objeto flotante.">
              <IconText
                label="Titular"
                hint="Una línea por renglón, hasta 4. Los números cuentan desde cero al aparecer."
                value={numbersLines}
                rows={3}
                onChange={(value) => {
                  setNumbersLines(value)
                  setDirty(true)
                  setMessage(null)
                }}
              />
              {iconField('numbersText', 4)}
            </Card>
          </div>
          <div className="grid gap-5">
            <Card title="Objeto flotante" hint="Acompaña a las cifras. Sin imagen se ve un dibujo provisional.">
              {image('numbers-object', 'el objeto flotante', 'PNG o WebP con fondo transparente, cuadrado, de unos 800 × 800 px.')}
            </Card>
            <Card title="Foto" hint="Opcional. Va a la izquierda de tu historia.">{image('about', 'tu foto', 'WebP, AVIF, JPEG o PNG, vertical.', true)}</Card>
          </div>
          <Card title="Equipos" hint="Los logos se relevan por tandas. Quien no tenga logo sale con su nombre; sin equipos, la sección no aparece." className="xl:col-span-2">
            <div className="columns">
              {field('teamsTitle')}
              {field('teamsNote')}
            </div>
            <BrandLibrary kind="team" items={content.teams} images={images} onChange={(update) => change('teams', update)} />
          </Card>
        </>,
        split,
      )}

      {part(
        'bento',
        <>
          <Card title="Título de la sección">{field('disciplinesTitle')}</Card>
          {content.disciplines.map((item, index) => {
            const slot = itemSlot('discipline', item.id)
            const name = item.title || `disciplina ${index + 1}`
            return (
              <Card
                key={item.id}
                title={item.title || 'Disciplina nueva'}
                action={
                  <ListActions
                    items={content.disciplines}
                    index={index}
                    name={name}
                    onChange={(next) => set('disciplines', next)}
                    onRemove={() => {
                      if (images[slot] && !window.confirm(`¿Quitar «${name}»? Al guardar se borra también su imagen.`)) return
                      set('disciplines', content.disciplines.filter(({ id }) => id !== item.id))
                    }}
                  />
                }
              >
                <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
                  <div className="grid gap-5">
                    <label className="field">
                      Nombre
                      <input value={item.title} required maxLength={40} onChange={(e) => setDiscipline(item.id, { title: e.target.value })} />
                    </label>
                    <label className="field">
                      Texto
                      <textarea rows={3} value={item.text} maxLength={200} onChange={(e) => setDiscipline(item.id, { text: e.target.value })} />
                    </label>
                    <GlyphPicker value={item.glyph} name={name} onChange={(glyph) => setDiscipline(item.id, { glyph })} />
                    <ToolPicker value={item.tools} tools={content.tools} images={images} name={name} onChange={(tools) => setDiscipline(item.id, { tools })} onManage={() => open('herramientas')} />
                  </div>
                  {image(slot, `la imagen de ${name}`, 'PNG o WebP con fondo transparente, vertical, de unos 1000 × 1300 px. Se apoya abajo a la derecha: deja la base pegada al borde del archivo.')}
                </div>
              </Card>
            )
          })}
          {content.disciplines.length < 6 && (
            <button
              type="button"
              className="button button-quiet w-fit"
              onClick={() => set('disciplines', [...content.disciplines, { id: crypto.randomUUID(), title: '', text: '', glyph: 'estrella', tools: [] }])}
            >
              <Icon name="plus" />
              Añadir disciplina
            </button>
          )}
        </>,
      )}

      {part(
        'herramientas',
        <Card title="Biblioteca" hint="El orden es el de la cinta de tecnologías. Si no subes logo, se usa el incluido o las iniciales.">
          <BrandLibrary
            kind="tool"
            items={content.tools}
            images={images}
            onChange={(update) => change('tools', update)}
          />
        </Card>,
      )}

      {part(
        'proyectos',
        <>
          <Card title="Sección y página de proyectos">
            {field('projectsTitle')}
            {field('projectsIntro')}
            {field('projectsAll')}
          </Card>
          <Card title="Títulos de cada ficha" hint="Se repiten en todos los proyectos. Un apartado sin contenido no se muestra.">
            {field('caseProblem')}
            {field('caseSolution')}
            {field('caseOutcome')}
            {field('caseTools')}
            {field('caseGallery')}
            {field('caseRelated')}
            {field('caseNext')}
          </Card>
        </>,
        'xl:grid-cols-2',
      )}

      {part(
        'contacto',
        <>
          <div className="grid gap-5">
            <Card title="Datos de contacto">
              {field('email')}
              {field('contactTitle')}
              {field('contactLabel')}
              {field('availability')}
            </Card>
            <Card title="Etiquetas y botones">
              {field('talkOpenTitle')}
              {lines('Etiquetas', 'Una por línea, hasta 8. Vacío las oculta.', talkOpen, setTalkOpen)}
              {field('talkCopy')}
              {field('talkDetails')}
            </Card>
          </div>
          <div className="grid gap-5">
          <Card title="Personaje que saluda" hint="Cierra cada página. Al pulsarlo, saluda con otra frase.">
            <TalkImages images={images} name={content.name} greetings={talkGreetings.split('\n').map((item) => item.trim()).filter(Boolean)} />
            {lines('Saludos del globo', 'Uno por línea, hasta 8. Vacío oculta el globo.', talkGreetings, setTalkGreetings)}
          </Card>
          <Card title="Redes y enlaces" hint="LinkedIn, GitHub, Behance, Dribbble, Instagram y otras se ven con su logotipo.">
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
          </div>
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
            {field('phoneLabel')}
            {field('messageLabel')}
          </Card>
          <Card title="Revisión y envío">
            {field('reviewTitle')}
            {field('sendLabel')}
            {field('sendNotesTitle')}
            {lines('Notas junto al envío', 'Una por línea, hasta 5. Vacío las oculta.', sendNotes, setSendNotes)}
            {field('sentTitle')}
            {field('sentText')}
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
