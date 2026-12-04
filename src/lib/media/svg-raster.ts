// SVG uploads → PNG, in the browser, before they reach the media store.
//
// The media store serves raster only (sniff.ts: an SVG document can
// carry script, so this origin never serves one inline). Rasterizing
// through an <img> is inert — scripts and external fetches do not run
// in image context — so logos import without widening that boundary.
//
// shortcut: imported SVGs become PNG at SVG_RASTER_MAX px on the long side —
// no vector recolor/scaling beyond that; upgrade to a sanitized vector element
// when logo editing needs it.

export const SVG_RASTER_MAX = 2048

export function isSvgFile(file: { type: string; name: string }): boolean {
  return file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)
}

/** Output size for an SVG: aspect from viewBox (else width/height
 *  attributes, else square), long side = SVG_RASTER_MAX. */
export function svgRasterSize(svgText: string): { w: number; h: number } {
  const tag = svgText.match(/<svg\b[^>]*>/i)?.[0] ?? ''
  const attr = (n: string) => tag.match(new RegExp(`\\s${n}\\s*=\\s*["']([^"']+)["']`, 'i'))?.[1]?.trim()
  const dim = (n: string) => {
    const v = attr(n)
    return v && !v.endsWith('%') ? parseFloat(v) : NaN
  }
  const vb = (attr('viewBox') ?? '').split(/[\s,]+/).map(Number)
  let aw = vb.length === 4 ? vb[2] : NaN
  let ah = vb.length === 4 ? vb[3] : NaN
  if (!(aw > 0 && ah > 0)) {
    aw = dim('width')
    ah = dim('height')
  }
  if (!(aw > 0 && ah > 0)) return { w: SVG_RASTER_MAX, h: SVG_RASTER_MAX }
  const k = SVG_RASTER_MAX / Math.max(aw, ah)
  return { w: Math.max(1, Math.round(aw * k)), h: Math.max(1, Math.round(ah * k)) }
}

/** Rasterize an SVG File to a PNG File (browser only). */
export async function rasterizeSvgFile(file: File): Promise<File> {
  const text = await file.text()
  const { w, h } = svgRasterSize(text)
  const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }))
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new window.Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error('Could not read this SVG file'))
      i.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas not available')
    ctx.drawImage(img, 0, 0, w, h)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('Could not convert this SVG file')
    return new File([blob], `${file.name.replace(/\.svg$/i, '') || 'image'}.png`, { type: 'image/png' })
  } finally {
    URL.revokeObjectURL(url)
  }
}
