import { useEffect, useRef } from 'react'

/** Los bordes se desvanecen para que el video se funda con el color de la pantalla. */
export const loaderFade =
  '[mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent),linear-gradient(transparent,#000_6%,#000_95%,transparent)] [mask-composite:intersect]'

/**
 * Descarga el video cuando la página ya cargó y lo deja listo en memoria, para que la
 * transición no espere por él. Con ahorro de datos o movimiento reducido no se descarga.
 */
export function useLoaderVideo(source: string | null) {
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const element = video.current
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } }
    if (!element || !source || connection?.saveData || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const stop = new AbortController()
    let url = ''
    async function download() {
      try {
        const response = await fetch(source!, { signal: stop.signal, priority: 'low' })
        if (!response.ok) return
        url = URL.createObjectURL(await response.blob())
        if (stop.signal.aborted) return URL.revokeObjectURL(url)
        element!.src = url
      } catch {
        // Sin video, la transición sigue con la barra.
      }
    }
    if (document.readyState === 'complete') void download()
    else window.addEventListener('load', () => void download(), { once: true, signal: stop.signal })
    return () => {
      stop.abort()
      element.removeAttribute('src')
      if (url) URL.revokeObjectURL(url)
    }
  }, [source])

  return video
}

/** Empieza desde el principio. Devuelve false si aún no está listo o el navegador no lo permite. */
export async function startVideo(video: HTMLVideoElement | null): Promise<boolean> {
  if (!video?.src) return false
  try {
    video.currentTime = 0
    await video.play()
    return true
  } catch {
    return false
  }
}
