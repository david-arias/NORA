import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="site">
      <section className="band min-h-svh content-center">
        <h1>No existe esta página</h1>
        <p>Puede que el proyecto haya cambiado de dirección. <Link href="/proyectos">Ver todos los proyectos</Link></p>
      </section>
    </main>
  )
}
