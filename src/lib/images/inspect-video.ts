type Box = { type: string; start: number; end: number }

/** Cajas de un MP4 entre dos posiciones. Se detiene en la primera que no cuadre. */
function boxes(bytes: Buffer, from: number, to: number): Box[] {
  const found: Box[] = []
  let at = from
  while (at + 8 <= to) {
    let size = bytes.readUInt32BE(at)
    let header = 8
    if (size === 1 && at + 16 <= to) {
      size = Number(bytes.readBigUInt64BE(at + 8))
      header = 16
    } else if (size === 0) size = to - at
    if (size < header || at + size > to) break
    found.push({ type: bytes.toString('latin1', at + 4, at + 8), start: at + header, end: at + size })
    at += size
  }
  return found
}

function find(bytes: Buffer, parent: Box, ...path: string[]): Box | undefined {
  return path.reduce<Box | undefined>(
    (box, type) => box && boxes(bytes, box.start, box.end).find((child) => child.type === type),
    parent,
  )
}

/** Comprueba que sea un MP4 con video H.264, el que se ve en todos los navegadores. */
export function inspectVideo(bytes: Buffer): { width: number; height: number } | null {
  const top = boxes(bytes, 0, bytes.length)
  const movie = top.find(({ type }) => type === 'moov')
  if (top[0]?.type !== 'ftyp' || !movie) return null
  for (const track of boxes(bytes, movie.start, movie.end)) {
    if (track.type !== 'trak') continue
    const samples = find(bytes, track, 'mdia', 'minf', 'stbl', 'stsd')
    // stsd: 8 bytes de cabecera, y dentro la descripción de cada formato.
    const format = samples && boxes(bytes, samples.start + 8, samples.end)[0]
    if (!format || !/^avc[13]$/.test(format.type) || format.start + 28 > format.end) continue
    const width = bytes.readUInt16BE(format.start + 24)
    const height = bytes.readUInt16BE(format.start + 26)
    if (width && height) return { width, height }
  }
  return null
}
