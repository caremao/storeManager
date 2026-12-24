import { useRef, useState } from 'react'
import { Download, FileUp } from 'lucide-react'
import { BASE_PATH, errorMessage } from '../../api/client'
import { useImportItems } from '../../api/hooks'
import type { CsvPosition, ImportResult } from '../../api/types'
import { serverMessage } from '../../i18n/server'
import { readCsv } from '../../lib/csv'
import { ErrorBox, SuccessBox } from '../ui/Feedback'
import { Modal } from '../ui/Modal'
import { Money } from '../ui/Money'
import { primaryButton, secondaryButton, smallButton } from '../ui/styles'
import { t } from '../../i18n'

/** El mismo tope que el servidor (app.max-request-bytes). */
const MAX_BYTES = 1024 * 1024

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** La línea del archivo y, si una celda con saltos de línea las separa, la fila de Excel. */
function Where({ line, row }: CsvPosition) {
  if (!line) return <>—</>
  return (
    <>
      {line}
      {row > 0 && row !== line && <span className="block text-xs text-gray-500">{t('fila {row} en Excel', { row })}</span>}
    </>
  )
}

/**
 * "Descargar plantilla" e "Importar CSV" para el encabezado de items del GM. Al elegir el archivo
 * se hace el barrido de validación (dry run): o la lista de errores con su línea y columna, o la
 * confirmación de que todo está bien con la vista previa, y recién ahí se puede importar.
 */
export function CsvImport({ inventoryId }: { inventoryId: string }) {
  const fileInput = useRef<HTMLInputElement>(null)
  const importer = useImportItems(inventoryId)
  const [file, setFile] = useState<{ name: string; csv: string } | null>(null)
  const [preview, setPreview] = useState<ImportResult | null>(null)
  const [done, setDone] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const close = () => {
    setFile(null)
    setPreview(null)
    setDone(null)
    setError(null)
    importer.reset()
  }

  const pick = async (picked: File | undefined) => {
    if (!picked) return
    close()
    // Se envía en UTF-8, y un CSV de Excel en Windows-1252 crece un poco al convertirlo.
    const csv = picked.size > MAX_BYTES ? null : await readCsv(picked)
    if (csv === null || new Blob([csv]).size > MAX_BYTES) {
      setFile({ name: picked.name, csv: '' })
      setError(t('El archivo pasa de 1 MB: divídelo en partes.'))
      return
    }
    setFile({ name: picked.name, csv })
    try {
      setPreview(await importer.mutateAsync({ csv, dryRun: true }))
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const confirm = async () => {
    if (!file) return
    setError(null)
    try {
      const result = await importer.mutateAsync({ csv: file.csv, dryRun: false })
      // Si alguien cambió el stock entre la vista previa y la confirmación, vuelven los errores.
      if (result.errors.length > 0) setPreview(result)
      else setDone(result.imported)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const chooseAnother = () => {
    if (fileInput.current) fileInput.current.value = ''
    fileInput.current?.click()
  }

  const errors = preview?.errors ?? []
  const rows = preview?.rows ?? []
  const merging = rows.filter((r) => r.merges).length
  // Sin nada que importar, lo que sigue es corregir el archivo y elegirlo de nuevo.
  const blocked = errors.length > 0 || (preview !== null && rows.length === 0) || (preview === null && error !== null)

  return (
    <div className="flex flex-wrap gap-2">
      <a href={`${BASE_PATH}/api/inventories/${inventoryId}/items/template.csv`} download
        className={`${secondaryButton} ${smallButton}`}>
        <Download className="w-4 h-4" /> {t('Descargar plantilla')}
      </a>
      <button type="button" onClick={chooseAnother} className={`${secondaryButton} ${smallButton}`}>
        <FileUp className="w-4 h-4" /> {t('Importar CSV')}
      </button>
      <input ref={fileInput} type="file" accept=".csv,text/csv" className="hidden" aria-label={t('Archivo CSV')}
        onChange={(e) => pick(e.target.files?.[0])} />

      {file && (
        <Modal
          title={t('Importar {name}', { name: file.name })}
          onClose={close}
          footer={
            done !== null ? (
              <button type="button" onClick={close} className={primaryButton}>{t('Cerrar')}</button>
            ) : blocked ? (
              <>
                <button type="button" onClick={close} className={secondaryButton}>{t('Cerrar')}</button>
                <button type="button" onClick={chooseAnother} className={primaryButton}>{t('Elegir otro archivo')}</button>
              </>
            ) : (
              <>
                <button type="button" onClick={chooseAnother} className={secondaryButton}>{t('Elegir otro archivo')}</button>
                <button type="button" onClick={confirm} disabled={!preview || importer.isPending}
                  className={primaryButton}>
                  {!preview ? t('Revisando…') : importer.isPending ? t('Importando…') : t('Importar {rows}', { rows: plural(rows.length, t('fila'), t('filas')) })}
                </button>
              </>
            )
          }
        >
          {error && <ErrorBox>{error}</ErrorBox>}
          {done !== null && <SuccessBox>{t('Listo: se importaron {rows}.', { rows: plural(done, t('fila'), t('filas')) })}</SuccessBox>}
          {!preview && !error && <p className="text-gray-400">{t('Revisando el archivo…')}</p>}

          {done === null && errors.length > 0 && (
            <div className="space-y-2">
              <ErrorBox>
                {errors.length === 1 ? t('La revisión encontró un error.') : t('La revisión encontró {n} errores.', { n: errors.length })}{' '}
                {t('Corrige el archivo y vuelve a elegirlo: no se importa nada mientras haya errores.')}
              </ErrorBox>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-400 border-b border-gray-700">
                    <th className="py-1 pr-2 font-normal">{t('Línea')}</th>
                    <th className="py-1 pr-2 font-normal">{t('Columna')}</th>
                    <th className="py-1 font-normal">Error</th>
                  </tr>
                </thead>
                <tbody>
                  {errors.map((e, i) => (
                    <tr key={i} className="border-b border-gray-700/50 align-top">
                      <td className="py-1 pr-2 text-gray-300 whitespace-nowrap"><Where {...e} /></td>
                      <td className="py-1 pr-2 text-gray-300 break-words">{e.column ?? '—'}</td>
                      <td className="py-1 text-red-300">{serverMessage(e.message)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {done === null && preview && errors.length === 0 && rows.length === 0 && (
            <p className="text-gray-400">{t('El archivo no trae filas con datos.')}</p>
          )}

          {done === null && errors.length === 0 && rows.length > 0 && (
            <div className="space-y-2">
              <SuccessBox>
                {t('Todo está OK: {rows}, sin errores.', { rows: plural(rows.length, t('fila revisada'), t('filas revisadas')) })}
                {merging > 0 && ' '}
                {merging > 0 && (merging === 1
                  ? t('Una se suma al stock de un item que ya existe.')
                  : t('{n} se suman al stock de un item que ya existe.', { n: merging }))}
              </SuccessBox>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-400 border-b border-gray-700">
                    <th className="py-1 pr-2 font-normal">{t('Línea')}</th>
                    <th className="py-1 pr-2 font-normal">{t('Nombre')}</th>
                    <th className="py-1 pr-2 font-normal text-right">{t('Cant.')}</th>
                    <th className="py-1 font-normal text-right">{t('Valor')}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.line} className="border-b border-gray-700/50 align-top">
                      <td className="py-1 pr-2 text-gray-400 whitespace-nowrap"><Where {...r} /></td>
                      <td className="py-1 pr-2 text-gray-100">
                        {r.name}
                        {r.merges && <span className="ml-2 text-xs text-indigo-300">{t('suma al stock')}</span>}
                        {r.category && !r.merges && <span className="block text-xs text-gray-400">{r.category}</span>}
                      </td>
                      <td className="py-1 pr-2 text-right text-gray-200">{r.quantity}</td>
                      <td className="py-1 text-right"><Money cp={r.valueCp} denomination={r.denomination} empty="—" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}
