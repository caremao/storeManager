import { describe, expect, it } from 'vitest'
import { basePath } from './basePath'

describe('basePath', () => {
  it('es vacía en la raíz', () => {
    expect(basePath('https://tienda.test/')).toBe('')
  })

  it('es la ruta sin la barra final', () => {
    expect(basePath('https://mesa.test:8443/tienda/')).toBe('/tienda')
  })
})
