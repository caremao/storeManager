import { createElement, Fragment, useSyncExternalStore, type ReactNode } from 'react'
import en from './en.json'

/**
 * Dos idiomas sin librerías: el texto en español es la clave y `en.json` trae su traducción. Las claves
 * están tipadas, así que `t()` con un texto que no está en `en.json` no compila.
 */
export type Lang = 'es' | 'en'
export type Text = keyof typeof en

/** Con prefijo: en yaper.org hay otras herramientas en el mismo origen y cada una tiene su propio idioma. */
const STORAGE_KEY = 'tienda.idioma'
const listeners = new Set<() => void>()
let current: Lang = read()

function read(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'es'
  } catch {
    return 'es' // sin almacenamiento (o en los tests)
  }
}

export const lang = (): Lang => current

export function setLang(next: Lang) {
  current = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Sin almacenamiento: el idioma dura hasta recargar.
  }
  listeners.forEach((notify) => notify())
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
  }
}

export const useLang = (): Lang => useSyncExternalStore(subscribe, lang)

/** El texto en el idioma elegido; `{nombre}` se cambia por su valor. */
export function t(text: Text, values: Record<string, string | number> = {}): string {
  const template: string = current === 'en' ? en[text] : text
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole))
}

/** Como `t`, para frases con elementos en medio (un monto, un nombre en negrita). */
export function tx(text: Text, nodes: Record<string, ReactNode>): ReactNode {
  const template: string = current === 'en' ? en[text] : text
  // split con un grupo deja los nombres en las posiciones impares.
  const parts = template.split(/\{(\w+)\}/).map((part, i) => (i % 2 ? nodes[part] : part))
  return createElement(Fragment, null, ...parts)
}

/** Etiquetas fijas de un módulo: se traducen al leerlas, no al cargar el archivo. */
export function labels<K extends string>(source: Record<K, Text>): Record<K, string> {
  const result = {} as Record<K, string>
  for (const key of Object.keys(source) as K[]) {
    Object.defineProperty(result, key, { enumerable: true, get: () => t(source[key]) })
  }
  return result
}
