import { splitGlyphs } from '@/lib/glyphs'
import { Glyph } from './glyphs'

/** Texto con formas intercaladas. `size` es el tamaño de cada forma respecto a la letra. */
export function RichText({ text, size = 'size-[.86em] align-[-.1em]' }: { text: string; size?: string }) {
  return splitGlyphs(text).map((part, index) =>
    'text' in part ? part.text : (
      <span key={index} className="whitespace-nowrap">
        <span className={`mx-[.12em] inline-block text-accent transition-transform duration-500 ease-[cubic-bezier(.3,1.9,.5,1)] hover:scale-140 ${size}`}>
          <Glyph name={part.glyph} className="block size-full" />
        </span>
        {part.after}
      </span>
    ),
  )
}
