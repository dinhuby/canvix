import { describe, expect, it } from 'vitest'
import { sanitizePatch } from './tools'
import { createShapeElement, createTextElement } from '@/lib/types'

describe('sanitizePatch — colors', () => {
  const ellipse = createShapeElement('ellipse', { fill: '#E8B27A' })

  it('accepts "transparent" for shape fill and stroke', () => {
    expect(sanitizePatch({ fill: 'transparent', stroke: 'transparent' }, ellipse, 1080, 1080)).toEqual({
      fill: 'transparent',
      stroke: 'transparent',
    })
  })

  it('drops an invalid color instead of turning it black', () => {
    expect(sanitizePatch({ fill: 'red', opacity: 0.5 }, ellipse, 1080, 1080)).toEqual({ opacity: 0.5 })
  })

  it('keeps valid hex colors', () => {
    expect(sanitizePatch({ fill: '#4F2F1E' }, createTextElement(), 1080, 1080)).toEqual({ fill: '#4F2F1E' })
  })
})
