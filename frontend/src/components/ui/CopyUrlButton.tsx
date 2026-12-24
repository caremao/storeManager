import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { secondaryButton, smallButton } from './styles'
import { t } from '../../i18n'

/** Copia la URL al portapapeles y lo confirma un momento en el propio botón. */
export function CopyUrlButton({ url }: { url: string }) {
  // Guarda qué URL se copió: si el QR cambia, la confirmación no vale para la nueva.
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(null), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(url)
    } catch {
      // Sin HTTPS no hay portapapeles, y el navegador puede negar el permiso: se muestra para copiarla a mano.
      window.prompt(t('No se pudo copiar sola. Copia la URL desde aquí:'), url)
    }
  }

  const done = copied === url
  return (
    <button type="button" onClick={handleCopy} className={`${secondaryButton} ${smallButton}`}>
      {done ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
      {/* Los dos textos ocupan la misma celda: el botón no cambia de ancho al confirmar. */}
      <span aria-live="polite" className="grid">
        <span className={`col-start-1 row-start-1 ${done ? 'invisible' : ''}`}>{t('Copiar URL')}</span>
        <span className={`col-start-1 row-start-1 ${done ? '' : 'invisible'}`}>{t('Copiada')}</span>
      </span>
    </button>
  )
}
