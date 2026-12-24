import type { HistoryEntry } from '../../api/types'
import { labels, t } from '../../i18n'
import { formatMoney, type Denomination } from '../../lib/coins'

const FIELD_LABELS: Record<string, string> = labels({
  name: 'nombre',
  type: 'tipo',
  category: 'categoría',
  rarity: 'rareza',
  description: 'descripción',
  notes: 'notas',
  quantity: 'cantidad',
  unlimitedStock: 'stock ilimitado',
  weight: 'peso',
  valueCp: 'valor',
  perceivedValueCp: 'valor estimado',
  valueRevealed: 'conoce el valor',
  negotiable: 'negociable',
  hidden: 'oculto',
  copper: 'pc',
  silver: 'pp',
  gold: 'po',
  platinum: 'ppt',
})

type Changes = Record<string, { old: unknown; new: unknown }>

/** Campos que no vale la pena listar: la moneda ya va con el monto. */
const SILENT = new Set(['priceDenomination', 'perceivedDenomination'])

function show(field: string, value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  if (field.endsWith('ValueCp') || field === 'valueCp') return formatMoney(Number(value))
  if (typeof value === 'boolean') return value ? t('sí') : t('no')
  const text = String(value)
  return text.length > 30 ? `${text.slice(0, 30)}…` : text
}

function describeChanges(changes: Changes | undefined): string | null {
  if (!changes) return null
  return Object.entries(changes)
    .filter(([field]) => !SILENT.has(field))
    .map(([field, c]) =>
      field === 'description' || field === 'notes'
        ? FIELD_LABELS[field]
        : `${FIELD_LABELS[field] ?? field}: ${show(field, c.old)} → ${show(field, c.new)}`,
    )
    .join(', ')
}

/** Texto principal y detalle de una entrada del historial. */
export function describe(entry: HistoryEntry): { text: string; detail: string | null } {
  const d = entry.details ?? {}
  const where = entry.inventoryName ?? t('un inventario borrado')
  const { actor } = entry
  const item = entry.entityName ?? ''
  switch (entry.action) {
    case 'ITEM_ADDED':
      return { text: t('{actor} agregó {what} a {where}', { actor, what: `${d.quantity ?? 1}× ${item}`, where }), detail: null }
    case 'ITEM_UPDATED':
      return { text: t('{actor} editó {item} en {where}', { actor, item, where }), detail: describeChanges(d.changes as Changes) }
    case 'ITEM_REMOVED':
      return { text: t('{actor} quitó {item} de {where}', { actor, item, where }), detail: null }
    case 'CURRENCY_UPDATED':
      return {
        text: t('{actor} cambió las monedas de {where}', { actor, where }),
        detail: [describeChanges(d.changes as Changes), d.note ? `«${d.note}»` : null].filter(Boolean).join(' · '),
      }
    case 'TRADE_EXECUTED': {
      const who = (d.characterName as string) ?? t('Alguien')
      const what = `${d.quantity}× ${item}`
      const denomination = d.priceDenomination as Denomination | null
      const price = formatMoney(Number(d.totalCp), denomination)
      const haggled = d.listUnitPriceCp != null && d.listUnitPriceCp !== d.unitPriceCp
      return {
        text: d.kind === 'SELL'
          ? t('{who} vendió {what} a {where} por {price}', { who, what, where, price })
          : t('{who} compró {what} en {where} por {price}', { who, what, where, price }),
        detail: [
          haggled ? t('regateado (lista {price} c/u)', { price: formatMoney(Number(d.listUnitPriceCp), denomination) }) : null,
          entry.actor === 'GM' ? t('aprobado por el GM') : null,
        ].filter(Boolean).join(' · ') || null,
      }
    }
    case 'ITEMS_IMPORTED': {
      const merged = Number(d.merged ?? 0)
      return {
        text: t('{actor} importó {rows} de CSV a {where}', { actor, rows: `${d.rows} ${d.rows === 1 ? t('fila') : t('filas')}`, where }),
        detail: [`${d.created} ${d.created === 1 ? t('item nuevo') : t('items nuevos')}`,
          merged > 0 ? merged === 1 ? t('1 sumado al stock') : t('{n} sumados al stock', { n: merged }) : null].filter(Boolean).join(' · '),
      }
    }
  }
}
