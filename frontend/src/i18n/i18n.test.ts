import { afterEach, describe, expect, it } from 'vitest'
import { formatMoney, fromCp } from '../lib/coins'
import { RARITY_LABELS } from '../components/items/utils'
import { setLang, t } from '.'
import en from './en.json'
import { serverMessage } from './server'

afterEach(() => setLang('es'))

const slots = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort()

describe('idiomas', () => {
  it('cada traducción conserva los datos de su frase', () => {
    for (const [es, translated] of Object.entries(en)) {
      expect(translated, es).not.toBe('')
      expect(slots(translated), es).toEqual(slots(es))
    }
  })

  it('traduce, también las etiquetas fijas, y vuelve al español', () => {
    setLang('en')
    expect(t('Vender {name}', { name: 'Soga' })).toBe('Sell Soga')
    expect(RARITY_LABELS.VERY_RARE).toBe('Very rare')
    setLang('es')
    expect(t('Vender {name}', { name: 'Soga' })).toBe('Vender Soga')
    expect(RARITY_LABELS.VERY_RARE).toBe('Muy raro')
  })

  it('no confunde un dato con otro hueco de la frase', () => {
    expect(t('{who} compra {what} en {shop}', { who: '{what}', what: 'x', shop: 'y' })).toBe('{what} compra x en y')
  })

  it('cada moneda usa su abreviatura en inglés', () => {
    setLang('en')
    expect(formatMoney(30, 'SILVER')).toBe('3 sp')
    expect(formatMoney(2000, 'PLATINUM')).toBe('2 pp')
    expect(formatMoney(1250)).toBe('12 gp 5 sp')
    expect(fromCp(250, 'GOLD')).toBe('2.5')
  })
})

describe('avisos del servidor', () => {
  it('en español quedan como llegan', () => {
    expect(serverMessage('Clave incorrecta')).toBe('Clave incorrecta')
  })

  it('en inglés traduce los fijos y los que llevan datos', () => {
    setLang('en')
    expect(serverMessage('Clave incorrecta')).toBe('Wrong key')
    expect(serverMessage('Artículo no encontrado')).toBe('Item not found')
    expect(serverMessage('No te alcanza: cuesta 12 po 5 pp 1 pc')).toBe("You can't afford it: it costs 12 gp 5 sp 1 cp")
    expect(serverMessage('Gharra solo tiene 2 de Poción de curación')).toBe('Gharra only has 2 of Poción de curación')
    expect(serverMessage('Zoco no tiene fondos suficientes')).toBe("Zoco doesn't have enough funds")
    expect(serverMessage('No tienes suficientes monedas de plata: tienes 1, necesitas 5'))
      .toBe("You don't have enough silver coins: you have 1, you need 5")
    expect(serverMessage('«x» no es un valor válido; usa sí o no')).toBe('"x" is not a valid value; use: sí o no')
  })

  it('uno desconocido se muestra igual', () => {
    setLang('en')
    expect(serverMessage('Algo nuevo')).toBe('Algo nuevo')
  })
})
