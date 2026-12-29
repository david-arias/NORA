'use client'

export default function AdminError({ retry }: { error: Error; retry: () => void }) {
  return (
    <div className="panel panel-backdrop grid min-h-dvh place-items-center p-4">
      <section className="pane grid max-w-xl justify-items-start gap-4 p-6 sm:p-8">
        <h1>El panel no responde</h1>
        <p>
          Puede ser un fallo puntual o que Supabase haya pausado el proyecto. Si no vuelve en unos
          minutos, entra en el panel de Supabase y comprueba si aparece «Resume project».
        </p>
        <button className="button" onClick={retry}>Volver a intentarlo</button>
      </section>
    </div>
  )
}
