const base =
  'inline-flex min-h-[50px] items-center justify-center rounded-full px-6 font-medium text-ink no-underline transition duration-300 ease-out hover:text-ink active:scale-[.97] disabled:opacity-50'

export const button = `${base} bg-action hover:bg-action-hover`
export const quietButton = `${base} border border-control hover:bg-surface`
export const wrap = 'mx-auto w-full max-w-[1360px] px-(--gutter)'
export const pageTitle = 'text-[clamp(2.875rem,7.6vw,7.25rem)] leading-none tracking-[-.03em]'
export const sectionTitle = 'text-[clamp(2.375rem,5.6vw,5rem)] leading-none tracking-[-.03em]'

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
