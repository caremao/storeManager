import type { ReactNode } from 'react'
import type { Item } from '../../api/types'
import { Money } from '../ui/Money'
import { t } from '../../i18n'

export interface ValueLine {
  label: string
  value: ReactNode
}

/**
 * El valor de un objeto de personaje: el real si el dueño lo conoce, o lo que cree que vale. El GM
 * ve las dos cosas. Lo usan la tarjeta de la lista y el detalle.
 */
export function characterValues(item: Item, role: 'gm' | 'player'): ValueLine[] {
  const real = (empty: string) => <Money cp={item.valueCp} denomination={item.priceDenomination} empty={empty} />
  const perceived = <Money cp={item.perceivedValueCp} denomination={item.perceivedDenomination} empty={t('desconocido')} />
  if (role === 'gm') {
    return [
      { label: t('Valor real'), value: real(t('sin fijar')) },
      { label: t('El jugador cree'), value: item.valueRevealed ? <span className="text-gray-300">{t('lo conoce')}</span> : perceived },
    ]
  }
  return item.valueRevealed
    ? [{ label: t('Valor'), value: real(t('sin precio')) }]
    : [{ label: t('Valor estimado'), value: perceived }]
}
