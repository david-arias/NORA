'use client'

export default function PublicError({ retry }: { error: Error; retry: () => void }) {
  return (
    <section className="band min-h-svh content-center">
      <h1>Esta página no está disponible ahora</h1>
      <p>Vuelve a intentarlo en unos minutos.</p>
      <button className="button" onClick={retry}>Volver a intentarlo</button>
    </section>
  )
}
