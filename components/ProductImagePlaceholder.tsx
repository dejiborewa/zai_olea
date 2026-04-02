const PALETTES = [
  { bg: '#1a1a2e', text: '#e8d5b7' },
  { bg: '#2d1b33', text: '#f0c4d4' },
  { bg: '#0f2027', text: '#c9d6df' },
  { bg: '#1b2838', text: '#deb887' },
  { bg: '#1a1a1a', text: '#d4af8c' },
  { bg: '#2c1810', text: '#f5deb3' },
  { bg: '#0d1b2a', text: '#b8c5d6' },
]

function pickPalette(slug: string) {
  let hash = 0
  for (let i = 0; i < slug.length; i++) hash = (hash * 31 + slug.charCodeAt(i)) >>> 0
  return PALETTES[hash % PALETTES.length]
}

interface Props {
  name: string
  scent: string
  slug: string
}

export default function ProductImagePlaceholder({ name, scent, slug }: Props) {
  const { bg, text } = pickPalette(slug)

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center"
      style={{ backgroundColor: bg, color: text }}
    >
      <p className="text-[9px] tracking-[0.35em] uppercase opacity-60">{scent}</p>
      <p className="text-sm font-light leading-snug tracking-wide">{name}</p>
    </div>
  )
}
