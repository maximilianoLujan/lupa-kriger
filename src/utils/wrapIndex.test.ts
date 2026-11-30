import { describe, expect, it } from 'vitest'
import { wrapIndex } from './wrapIndex'

describe('wrapIndex', () => {
  it('dentro de la lista devuelve la misma posición', () => {
    expect(wrapIndex(0, 3)).toBe(0)
    expect(wrapIndex(2, 3)).toBe(2)
  })

  it('pasada la última vuelve a la primera, y antes de la primera va a la última', () => {
    expect(wrapIndex(3, 3)).toBe(0)
    expect(wrapIndex(-1, 3)).toBe(2)
  })
})
