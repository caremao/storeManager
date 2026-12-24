import axios, { AxiosError } from 'axios'
import { lang, t } from '../i18n'
import { serverMessage } from '../i18n/server'
import { basePath } from '../lib/basePath'

/** Ruta bajo la que está la app: vacía en la raíz, o p. ej. `/tienda`. */
export const BASE_PATH = basePath(document.baseURI)

// Mismo origen: en dev las reenvía Vite y en producción la SPA y la API comparten origen.
// La sesión viaja en una cookie HttpOnly, así que aquí no hay credenciales.
export const api = axios.create({
  baseURL: BASE_PATH,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

// Los avisos de validación de Java salen en el idioma del pedido.
api.interceptors.request.use((config) => {
  config.headers.set('Accept-Language', lang())
  return config
})

/** Mensaje para mostrar: el `detail` del ProblemDetail del backend (en español), en el idioma elegido. */
export function errorMessage(error: unknown, fallback = t('Algo salió mal; vuelve a intentarlo.')): string {
  if (error instanceof AxiosError) {
    const detail = (error.response?.data as { detail?: string } | undefined)?.detail
    if (detail) return serverMessage(detail)
    if (!error.response) return t('No hay conexión con el servidor')
  }
  return fallback
}

export function isStatus(error: unknown, status: number): boolean {
  return error instanceof AxiosError && error.response?.status === status
}
