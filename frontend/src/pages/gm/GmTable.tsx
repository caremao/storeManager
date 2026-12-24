import { Printer } from 'lucide-react'
import { useInventories } from '../../api/hooks'
import type { Inventory } from '../../api/types'
import { CopyUrlButton } from '../../components/ui/CopyUrlButton'
import { EmptyState, Spinner } from '../../components/ui/Feedback'
import { QrImage } from '../../components/ui/QrImage'
import { secondaryButton, smallButton } from '../../components/ui/styles'
import { t } from '../../i18n'

interface QrCardProps {
  url: string | null
  title: string
  subtitle?: string | null
  /** Solo en pantalla: es un estado que cambia, y en una hoja impresa quedaría viejo. */
  status?: string
}

/** En papel es una tarjeta blanca con borde punteado, para recortarla; a este tamaño caben 9 por hoja. */
function QrCard({ url, title, subtitle, status }: QrCardProps) {
  return (
    <div className="flex flex-col items-center gap-3 p-6 rounded-xl bg-gray-800 border border-gray-700 break-inside-avoid
      print:gap-2 print:p-[4mm] print:rounded-none print:bg-white print:border-dashed print:border-gray-400
      print:[&_img]:w-[48mm]">
      {url && <QrImage value={url} size={240} alt={t('QR de {name}', { name: title })} />}
      <p className="text-xl font-semibold text-center text-gray-100 print:text-base print:text-black">{title}</p>
      {subtitle && <p className="text-center text-gray-400 -mt-2 print:text-gray-700">{subtitle}</p>}
      {status && <p className="no-print text-gray-400 -mt-2">{status}</p>}
      {url && <div className="no-print"><CopyUrlButton url={url} /></div>}
    </div>
  )
}

const grid = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 print:grid-cols-3 print:gap-[4mm]'

/**
 * Los QR de los personajes y de las vitrinas de las tiendas, para mostrar en la mesa o imprimir.
 * El botón y Ctrl+P sacan la misma hoja: los estilos `print:` y `.print-sheet` (index.css).
 */
export function GmTable() {
  const { data: characters = [], isLoading } = useInventories('CHARACTER')
  const { data: shops = [], isLoading: loadingShops } = useInventories('SHOP')
  if (isLoading || loadingShops) return <Spinner />
  if (characters.length === 0 && shops.length === 0) {
    return <EmptyState title={t('Todavía no hay personajes ni tiendas')}>{t('Créalos desde el panel y sus QR aparecen aquí.')}</EmptyState>
  }
  const shopNote = (shop: Inventory) => (shop.visibleToPlayers ? t('Vitrina') : t('Vitrina · cerrada'))
  return (
    <div className="print-sheet space-y-6 print:px-px">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">{t('Mesa')}</h1>
          <p className="text-gray-400">{t('Cada jugador escanea el QR de su personaje una vez; su teléfono queda con la sesión.')}</p>
        </div>
        <button type="button" onClick={() => window.print()} title={t('También con Ctrl+P. Para un PDF, elige «Guardar como PDF» como impresora.')}
          className={`${secondaryButton} ${smallButton}`}>
          <Printer className="w-4 h-4" /> {t('Imprimir')}
        </button>
      </div>
      {characters.length > 0 && (
        <div className={grid}>
          {characters.map((c) => <QrCard key={c.id} url={c.joinUrl} title={c.name} subtitle={c.playerName} />)}
        </div>
      )}
      {shops.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-100 break-after-avoid print:text-black">{t('Tiendas')}</h2>
            <p className="no-print text-gray-400">
              {t('Un jugador de la campaña que lo escanea va directo al mostrador. Cualquier otro ve la vitrina: lo que hay a la venta, sin sesión. Lo oculto no aparece.')}
            </p>
          </div>
          <div className={grid}>
            {shops.map((s) => <QrCard key={s.id} url={s.storefrontUrl} title={s.name} status={shopNote(s)} />)}
          </div>
        </section>
      )}
    </div>
  )
}
