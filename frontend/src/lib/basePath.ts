/** Ruta de `<base>` sin la barra final: vacía si la app está en la raíz. */
export function basePath(baseUri: string): string {
  return new URL(baseUri).pathname.replace(/\/$/, '')
}
