import { describe, expect, it } from 'vitest'
import { SVG_RASTER_MAX, isSvgFile, svgRasterSize } from './svg-raster'

describe('svgRasterSize', () => {
  it('takes the aspect from viewBox, long side = max', () => {
    expect(svgRasterSize('<svg xmlns="x" viewBox="0 0 200 100">')).toEqual({ w: SVG_RASTER_MAX, h: SVG_RASTER_MAX / 2 })
    expect(svgRasterSize('<svg viewBox="0,0,24,48" width="12" height="99">')).toEqual({ w: SVG_RASTER_MAX / 2, h: SVG_RASTER_MAX })
  })

  it('falls back to width/height, ignoring percent and stroke-width', () => {
    expect(svgRasterSize('<svg stroke-width="9" width="300px" height="150px">')).toEqual({ w: SVG_RASTER_MAX, h: SVG_RASTER_MAX / 2 })
    expect(svgRasterSize('<svg width="100%" height="50%">')).toEqual({ w: SVG_RASTER_MAX, h: SVG_RASTER_MAX })
  })

  it('squares unknown or broken sizes', () => {
    expect(svgRasterSize('not an svg')).toEqual({ w: SVG_RASTER_MAX, h: SVG_RASTER_MAX })
    expect(svgRasterSize('<svg viewBox="0 0 0 0">')).toEqual({ w: SVG_RASTER_MAX, h: SVG_RASTER_MAX })
  })
})

describe('isSvgFile', () => {
  it('matches by mime or extension', () => {
    expect(isSvgFile({ type: 'image/svg+xml', name: 'a' })).toBe(true)
    expect(isSvgFile({ type: '', name: 'Logo.SVG' })).toBe(true)
    expect(isSvgFile({ type: 'image/png', name: 'a.png' })).toBe(false)
  })
})
