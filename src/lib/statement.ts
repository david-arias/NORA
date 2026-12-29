// Guion de la frase animada del home: en qué golpes se divide y dónde cambia el color.

export type StatementWord = { text: string; accent: boolean }
export type Beat = { words: StatementWord[]; glyph: boolean }

const bare = (word: string) => word.toLocaleLowerCase('es').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')

/** Divide la frase en golpes de hasta tres palabras. Se corta en cada pausa y tras cada palabra destacada. */
export function splitBeats(text: string, accents: string[]): Beat[] {
  const marked = new Set(accents.flatMap((accent) => accent.split(/\s+/)).map(bare).filter(Boolean))
  const clauses: StatementWord[][] = [[]]
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const accent = marked.has(bare(word))
    clauses.at(-1)!.push({ text: word, accent })
    if (accent || /[.,;:!?…]$/.test(word)) clauses.push([])
  }
  const beats: Beat[] = clauses.flatMap((clause) => {
    const parts = Math.ceil(clause.length / 3)
    // Las partes largas van primero: 5 palabras son 3 + 2.
    return Array.from({ length: parts }, (_, part) => {
      const at = (index: number) => Math.ceil((clause.length * index) / parts)
      return { words: clause.slice(at(part), at(part + 1)), glyph: false }
    })
  })
  // Cantidad impar de cambios: la frase termina sobre azul y el último la devuelve a negro.
  const glyphs = beats.length >= 5 ? 3 : beats.length >= 2 ? 1 : 0
  for (let index = 1; index <= glyphs; index++) {
    beats[Math.round((index * beats.length) / (glyphs + 1)) - 1].glyph = true
  }
  return beats
}
