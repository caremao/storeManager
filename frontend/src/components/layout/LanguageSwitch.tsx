import type { ReactNode } from 'react'
import { setLang, useLang, type Lang } from '../../i18n'

// Dibujadas: Windows no muestra los emojis de banderas.
const Colombia = (
  <>
    <path fill="#fcd116" d="M0 0h38v26H0z" />
    <path fill="#003893" d="M0 13h38v13H0z" />
    <path fill="#ce1126" d="M0 19.5h38V26H0z" />
  </>
)
const Usa = (
  <>
    <path fill="#fff" d="M0 0h38v26H0z" />
    <path stroke="#b22234" strokeWidth="2" d="M0 1h38M0 5h38M0 9h38M0 13h38M0 17h38M0 21h38M0 25h38" />
    <path fill="#3c3b6e" d="M0 0h17v14H0z" />
    <path stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="0 3.25"
      d="M2 2.2h14M3.6 5.4h11M2 8.6h14M3.6 11.8h11" />
  </>
)

const OPTIONS: { lang: Lang; name: string; flag: ReactNode }[] = [
  { lang: 'es', name: 'Español', flag: Colombia },
  { lang: 'en', name: 'English', flag: Usa },
]

/** Español o inglés. Cada idioma se nombra en el suyo; en el teléfono queda solo la bandera. */
export function LanguageSwitch() {
  const current = useLang()
  return (
    <div role="group" aria-label="Idioma / Language" className="flex gap-1">
      {OPTIONS.map(({ lang, name, flag }) => (
        <button key={lang} type="button" lang={lang} title={name} aria-label={name} aria-pressed={current === lang}
          onClick={() => setLang(lang)}
          className={`flex items-center gap-1.5 px-2 py-1.5 rounded-md text-sm transition-colors ${
            current === lang ? 'bg-gray-700 text-gray-100' : 'text-gray-400 opacity-60 hover:opacity-100'
          }`}>
          <svg viewBox="0 0 38 26" className="w-6 h-auto rounded-sm" aria-hidden="true">{flag}</svg>
          <span className="hidden sm:inline">{name}</span>
        </button>
      ))}
    </div>
  )
}
