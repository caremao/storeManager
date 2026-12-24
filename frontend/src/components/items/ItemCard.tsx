import type { ComponentType, ReactNode } from 'react'
import { EyeOff, FlaskConical, Package, ScrollText, Sparkles, Sword, Tag } from 'lucide-react'
import type { Item, ItemType } from '../../api/types'
import { Money } from '../ui/Money'
import { RARITY_COLORS, RARITY_LABELS, TYPE_LABELS, keyStat } from './utils'
import type { ValueLine } from './value'
import { t } from '../../i18n'

const TYPE_ICONS: Record<ItemType, ComponentType<{ className?: string }>> = {
  EQUIPMENT: Sword,
  POTION: FlaskConical,
  SCROLL: ScrollText,
  CONSUMABLE: Sparkles,
  MISC: Package,
}

export function ItemIcon({ item, className }: { item: Pick<Item, 'type' | 'rarity'>; className?: string }) {
  const Icon = TYPE_ICONS[item.type]
  return <Icon className={`${className ?? 'w-6 h-6'} ${RARITY_COLORS[item.rarity].text}`} />
}

/** Lo que usa la tarjeta: la vitrina pública le pasa productos sin los campos privados del item. */
export type CardItem = Pick<
  Item,
  | 'name'
  | 'type'
  | 'category'
  | 'rarity'
  | 'quantity'
  | 'unlimitedStock'
  | 'properties'
  | 'priceDenomination'
  | 'perceivedValueCp'
  | 'valueRevealed'
  | 'negotiable'
  | 'hidden'
>

interface ItemCardProps {
  item: CardItem
  onClick?: () => void
  /** Precio a mostrar (p. ej. lo que cobra la tienda); se omite si es undefined. */
  price?: number | null
  /** Valores a mostrar en un personaje (ver `characterValues`); reemplazan la etiqueta "Valor estimado". */
  values?: ValueLine[]
  /** Tiendas: muestra "Agotado" o "∞" en vez de la cantidad. */
  showStock?: boolean
  /** Acciones bajo la tarjeta (fuera del área clickeable, para no anidar botones). */
  footer?: ReactNode
}

export function ItemCard({ item, onClick, price, values, showStock, footer }: ItemCardProps) {
  const rarity = RARITY_COLORS[item.rarity]
  const soldOut = showStock && !item.unlimitedStock && item.quantity === 0
  const stat = keyStat(item)

  return (
    <div className={`rounded-lg border-2 ${rarity.border} ${rarity.bg} ${soldOut ? 'opacity-60' : ''}`}>
      <button
        type="button"
        onClick={onClick}
        className="w-full text-left p-4 rounded-lg hover:bg-white/5 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-12 h-12 rounded bg-gray-700 border border-gray-600 flex items-center justify-center">
            <ItemIcon item={item} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-100 truncate">{item.name}</h3>
              {showStock ? (
                <span className="flex-shrink-0 px-2 py-0.5 text-xs font-medium bg-indigo-900/40 text-indigo-300 rounded-full">
                  {item.unlimitedStock ? '∞' : soldOut ? t('Agotado') : t('quedan {n}', { n: item.quantity })}
                </span>
              ) : (
                item.quantity > 1 && (
                  <span className="flex-shrink-0 px-2 py-0.5 text-xs font-medium bg-indigo-900/40 text-indigo-300 rounded-full">
                    ×{item.quantity}
                  </span>
                )
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className={`text-xs px-2 py-0.5 rounded ${rarity.badge}`}>{RARITY_LABELS[item.rarity]}</span>
              <span className="text-xs text-gray-400">{TYPE_LABELS[item.type]}</span>
              {item.category && (
                <span className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded bg-gray-700/70 text-gray-300">
                  <Tag className="w-3 h-3" /> {item.category}
                </span>
              )}
              {stat &&<span className="text-xs text-gray-400">· {stat}</span>}
              {item.hidden && (
                <span className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded bg-yellow-900/40 text-yellow-300">
                  <EyeOff className="w-3 h-3" /> {t('Oculto')}
                </span>
              )}
              {item.negotiable && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-indigo-900/50 text-indigo-300">{t('Negociable')}</span>
              )}
              {!item.valueRevealed && !values && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-gray-700 text-gray-300">
                  {item.perceivedValueCp === null ? t('Valor desconocido') : t('Valor estimado')}
                </span>
              )}
            </div>
            {price !== undefined && (
              <p className="mt-2"><Money cp={price} denomination={item.priceDenomination} /></p>
            )}
            {values && (
              <dl className="mt-2 space-y-1">
                {values.map(({ label, value }) => (
                  <div key={label} className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <dt className="text-xs text-gray-400">{label}</dt>
                    <dd className="text-sm">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </button>
      {footer && <div className="px-4 pb-3">{footer}</div>}
    </div>
  )
}
