import { lang, t, type Text } from '.'
import en from './en.json'

/**
 * El backend responde en español. Aquí se traducen sus avisos: los fijos, tal cual, y los que llevan datos,
 * con un patrón. Si aparece uno nuevo sin traducir, se muestra en español en vez de esconderlo.
 */
const FIXED: Record<string, string> = {
  'El portal de administración está apagado': 'The admin portal is turned off',
  'Clave incorrecta': 'Wrong key',
  'Sesión no encontrada': 'Session not found',
  'Campaña no encontrada': 'Campaign not found',
  'Campaña o contraseña incorrecta': 'Wrong campaign or password',
  'Este QR ya no es válido; pídele uno nuevo al GM': 'This QR is no longer valid; ask the GM for a new one',
  'Demasiados intentos; espera unos minutos.': 'Too many attempts; wait a few minutes.',
  'Clave de creación incorrecta': 'Wrong creation key',
  'Ya existe una campaña con ese nombre': 'A campaign with that name already exists',
  'Necesitas iniciar sesión': 'You need to sign in',
  'No tienes permiso para esto': "You don't have permission for this",
  'Otro cambio se cruzó con este; vuelve a intentarlo.': 'Another change happened at the same time; please try again.',
  'Datos inválidos': 'Invalid data',
  'El pedido es demasiado grande': 'The request is too large',
  'El cuerpo del pedido no es válido (JSON mal formado o un valor que no corresponde)':
    'The request body is not valid (malformed JSON or an unexpected value)',
  'Pedido rechazado: no viene de esta app': "Request rejected: it doesn't come from this app",
  'El alijo del grupo todavía no está disponible': "The party stash isn't available yet",
  'En esta mesa, las monedas nuevas las da el GM': 'At this table, new coins come from the GM',
  'Solo los personajes tienen QR': 'Only characters have a QR',
  'Solo las tiendas tienen vitrina': 'Only shops have a storefront',
  'Fondos insuficientes': 'Not enough funds',
  'La bolsa no puede guardar tantas monedas': "The purse can't hold that many coins",
  'No se puede convertir a la misma moneda': "You can't convert to the same coin",
  'La cantidad debe ser positiva': 'The amount must be positive',
  'La cantidad mínima es 1': 'The minimum quantity is 1',
  'Las propiedades del item están demasiado anidadas': "The item's properties are nested too deeply",
  'Las propiedades del item son demasiado grandes': "The item's properties are too large",
  'El precio es demasiado grande': 'The price is too large',
  'Esta tienda está cerrada o el QR ya no sirve': 'This shop is closed or the QR no longer works',
  'Esta solicitud ya fue resuelta': 'This request was already settled',
  'Ahora le toca al jugador responder la contraoferta': "It's the player's turn to answer the counteroffer",
  'Ahora le toca al GM responder': "It's the GM's turn to answer",
  'El GM registra las ventas directamente desde la tienda': 'The GM records sales directly from the shop',
  'Este artículo no tiene precio: propón uno con una contraoferta':
    'This item has no price: propose one with a counteroffer',
  'Este artículo no tiene precio: indícalo': 'This item has no price: enter one',
  'El artículo ya no está en la tienda': 'The item is no longer in the shop',
  // Importación CSV. Las columnas y los valores de la plantilla siguen en español.
  'El archivo está vacío: descarga la plantilla y llénala': 'The file is empty: download the template and fill it in',
  'No es una columna de la plantilla': 'Not a column of the template',
  'La columna está repetida': 'The column is repeated',
  'Falta esta columna, que es obligatoria (descarga la plantilla)':
    'This required column is missing (download the template)',
  'Está vacío y es obligatorio': 'Empty, but required',
  'Unas comillas que se abren en esta línea no se cierran nunca': 'Quotes opened on this line are never closed',
  'Hay texto pegado a unas comillas de cierre: si un valor lleva comillas, enciérralo entero entre comillas y duplica las de adentro ("")':
    'There is text right after a closing quote: if a value contains quotes, wrap it all in quotes and double the inner ones ("")',
}

const THINGS: Record<string, string> = {
  Inventario: 'Inventory',
  Artículo: 'Item',
  Tienda: 'Shop',
  Personaje: 'Character',
  Solicitud: 'Request',
}

/** "12 po 5 pp" → "12 gp 5 sp". */
const coins = (text: string) => text.replace(/(\d) (ppt|po|pp|pc)(?![\p{L}\d])/gu, (_, n: string, c: Text) => `${n} ${en[c]}`)
const coinName = (name: string) => (name in en ? t(name as Text) : name)

/** Del más concreto al más general: gana el primero que coincide. */
const PATTERNS: [RegExp, (...groups: string[]) => string][] = [
  [/^(\S+) no encontrado$/, (what) => `${THINGS[what] ?? what} not found`],
  [/^La contraseña es demasiado larga \(máximo (\d+) bytes; .*\)$/,
    (n) => `The password is too long (${n} bytes at most; accented letters take 2)`],
  [/^No tienes suficientes monedas de (\S+): tienes (\d+), necesitas (\d+)$/,
    (coin, have, need) => `You don't have enough ${coinName(coin)} coins: you have ${have}, you need ${need}`],
  [/^Cantidad muy pequeña para convertir a (\S+)$/, (coin) => `Amount too small to convert to ${coinName(coin)}`],
  [/^No te alcanza: cuesta (.+)$/, (price) => `You can't afford it: it costs ${coins(price)}`],
  [/^(.+) no se negocia: se vende a su precio$/, (item) => `${item} isn't negotiable: it sells at its price`],
  [/^(.+) no tiene fondos suficientes \((.+)\)$/, (who, price) => `${who} doesn't have enough funds (${coins(price)})`],
  [/^(.+) no tiene fondos suficientes$/, (who) => `${who} doesn't have enough funds`],
  [/^(.+) ya no tiene ese artículo$/, (who) => `${who} no longer has that item`],
  [/^No caben más de (\d+) unidades de (.+)$/, (n, item) => `No room for more than ${n} units of ${item}`],
  [/^Solo tienes (\d+) de (.+)$/, (n, item) => `You only have ${n} of ${item}`],
  [/^Solo quedan (\d+) de (.+)$/, (n, item) => `Only ${n} of ${item} left`],
  [/^(.+) solo tiene (\d+) de (.+)$/, (who, n, item) => `${who} only has ${n} of ${item}`],
  [/^(.+) está agotado$/, (item) => `${item} is sold out`],
  // Validación de campos: "campo: aviso".
  [/^(\S+: )solo letras \(sin tildes\) y números, sin espacios$/, (f) => `${f}only unaccented letters and numbers, no spaces`],
  [/^(\S+: )solo minúsculas, números y guiones$/, (f) => `${f}only lowercase letters, numbers and hyphens`],
  // Importación CSV.
  [/^Con esta fila (.+) pasaría de (\d+) unidades$/, (item, n) => `With this row, ${item} would go over ${n} units`],
  [/^Hay más de (\d+) filas; divide el archivo$/, (n) => `There are more than ${n} rows; split the file`],
  [/^«(.*)» no existe en el SRD$/, (v) => `"${v}" doesn't exist in the SRD`],
  [/^«(.*)» está en la columna (\S+), que no tiene encabezado: si algún valor lleva «(.)», enciérralo entre comillas$/,
    (v, col, sep) => `"${v}" is in column ${col}, which has no header: if a value contains "${sep}", wrap it in quotes`],
  [/^Tiene (\d+) caracteres; el máximo es (\d+)$/, (n, max) => `It has ${n} characters; the maximum is ${max}`],
  [/^«(.*)» tiene que estar entre (\S+) y (\S+)$/, (v, min, max) => `"${v}" has to be between ${min} and ${max}`],
  [/^«(.*)» no es un número entero$/, (v) => `"${v}" is not a whole number`],
  [/^«(.*)» no es un número \(.*\)$/, (v) => `"${v}" is not a number (no sign, with a decimal comma or point)`],
  [/^«(.*)» es demasiado grande$/, (v) => `"${v}" is too large`],
  [/^«(.*)» no es un valor válido; usa (.+)$/, (v, expected) => `"${v}" is not a valid value; use: ${expected}`],
  [/^El archivo no es un CSV válido: (.*)$/, (why) => `The file is not a valid CSV: ${why}`],
]

export function serverMessage(message: string): string {
  if (lang() === 'es') return message
  if (Object.hasOwn(FIXED, message)) return FIXED[message]
  for (const [pattern, translate] of PATTERNS) {
    const match = message.match(pattern)
    if (match) return translate(...match.slice(1))
  }
  return message
}
