import { ArrowLeftRight, Minus, Plus } from 'lucide-react'
import type { Purse } from '../../api/types'
import { COIN } from '../../lib/coins'
import { Money } from '../ui/Money'
import { card, dangerSolidButton, secondaryButton, smallButton, successButton } from '../ui/styles'
import { lang, t } from '../../i18n'

interface PurseWidgetProps {
  title: string
  purse: Purse | null | undefined
  unlimited?: boolean
  onAdd?: () => void
  onSpend?: () => void
  onConvert?: () => void
}

const COINS = [
  { key: 'platinum', denomination: 'PLATINUM', className: 'bg-slate-700/50 text-slate-300' },
  { key: 'gold', denomination: 'GOLD', className: 'bg-yellow-900/30 text-yellow-400' },
  { key: 'silver', denomination: 'SILVER', className: 'bg-gray-700/50 text-gray-300' },
  { key: 'copper', denomination: 'COPPER', className: 'bg-amber-900/30 text-amber-400' },
] as const

/** Bolsa o caja (adaptado del TreasuryWidget del proyecto original). */
export function PurseWidget({ title, purse, unlimited, onAdd, onSpend, onConvert }: PurseWidgetProps) {
  return (
    <div className={`${card} p-4 sm:p-6`}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-semibold text-gray-100">{title}</h2>
        {!unlimited && (onAdd || onSpend || onConvert) && (
          <div className="flex flex-wrap gap-2">
            {onAdd && (
              <button type="button" onClick={onAdd} className={`${successButton} ${smallButton}`}>
                <Plus className="w-4 h-4" />
                {t('Sumar')}
              </button>
            )}
            {onSpend && (
              <button type="button" onClick={onSpend} className={`${dangerSolidButton} ${smallButton}`}>
                <Minus className="w-4 h-4" />
                {t('Gastar')}
              </button>
            )}
            {onConvert && (
              <button type="button" onClick={onConvert} className={`${secondaryButton} ${smallButton}`}>
                <ArrowLeftRight className="w-4 h-4" />
                {t('Convertir')}
              </button>
            )}
          </div>
        )}
      </div>
      {unlimited ? (
        <p className="text-gray-400">{t('Fondos ilimitados: la tienda siempre puede pagar.')}</p>
      ) : (
        <>
          <div className="grid grid-cols-4 gap-2 sm:gap-4 mb-3">
            {COINS.map((coin) => (
              <div key={coin.key} className={`rounded-lg p-3 text-center ${coin.className}`}>
                <p className="text-2xl font-bold">{(purse?.[coin.key] ?? 0).toLocaleString(lang())}</p>
                <p className="text-xs font-medium opacity-80">{COIN[coin.denomination].abbr.toUpperCase()}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-gray-400 text-sm">
            {t('Total:')} <Money cp={purse?.totalCp ?? 0} size="sm" />
          </p>
        </>
      )}
    </div>
  )
}
