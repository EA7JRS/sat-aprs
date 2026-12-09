// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// Nombres de los símbolos APRS, según la tabla de WB2OSZ (github.com/wb2osz/aprsspec,
// APRS-Symbols.pdf, revisión de diciembre de 2025), traducidos al español. Tabla primaria «/»,
// alternativa «\» y, como tabla, un carácter 0-9 / A-Z: el símbolo de la alternativa con ese
// carácter superpuesto. Los huecos son códigos sin asignar.
// Lo usan el mapa (globo de cada estación) y el analizador de tramas.

const PRIMARIA: Record<string, string> = {
  '!': 'Policía, comisaría', '#': 'Digipeater', '$': 'Teléfono', '%': 'DX cluster', '&': 'Pasarela de HF',
  "'": 'Avioneta', '(': 'Estación terrena móvil de satélite', ')': 'Silla de ruedas', '*': 'Moto de nieve',
  '+': 'Cruz Roja', ',': 'Scouts', '-': 'Casa (QTH, VHF)', '.': 'X', '/': 'Punto rojo',
  '0': 'Círculo 0', '1': 'Círculo 1', '2': 'Círculo 2', '3': 'Círculo 3', '4': 'Círculo 4',
  '5': 'Círculo 5', '6': 'Círculo 6', '7': 'Círculo 7', '8': 'Círculo 8', '9': 'Círculo 9',
  ':': 'Fuego', ';': 'Camping (operación portable)', '<': 'Moto', '=': 'Locomotora', '>': 'Coche',
  '?': 'Servidor de archivos', '@': 'Previsión de huracán', A: 'Puesto de socorro', B: 'BBS o PBBS',
  C: 'Canoa', E: 'Ojo (eventos)', F: 'Vehículo agrícola (tractor)', G: 'Cuadrícula (locator de 6 caracteres)',
  H: 'Hotel', I: 'Estación de red TCP/IP por radio', K: 'Colegio', L: 'Usuario de PC', M: 'MacAPRS',
  N: 'Estación NTS', O: 'Globo', P: 'Policía', R: 'Autocaravana', S: 'Transbordador espacial', T: 'SSTV',
  U: 'Autobús', V: 'TV de aficionado', W: 'Oficina del servicio meteorológico nacional', X: 'Helicóptero',
  Y: 'Velero', Z: 'WinAPRS', '[': 'Persona a pie', '\\': 'Triángulo (radiogoniometría)', ']': 'Correos, buzón',
  '^': 'Avión', '_': 'Estación meteorológica', '`': 'Antena parabólica', a: 'Ambulancia', b: 'Bicicleta',
  c: 'Puesto de mando de incidente', d: 'Parque de bomberos', e: 'Caballo', f: 'Camión de bomberos',
  g: 'Planeador', h: 'Hospital', i: 'IOTA (islas en el aire)', j: 'Todoterreno', k: 'Camión', l: 'Portátil',
  m: 'Repetidor Mic-E', n: 'Nodo', o: 'Centro de operaciones de emergencia', p: 'Rover (perrito)',
  q: 'Cuadrícula (sobre 128 m)', r: 'Repetidor', s: 'Barco a motor', t: 'Área de servicio de camiones',
  u: 'Camión articulado', v: 'Furgoneta', w: 'Estación de agua', x: 'X-APRS (Unix)', y: 'Yagi en el QTH',
};

const ALTERNATIVA: Record<string, string> = {
  '!': 'Emergencia', '#': 'Digipeater', '$': 'Banco o cajero', '%': 'Central eléctrica',
  '&': 'Pasarela (I = iGate, R = solo recepción, T = emite a 1 salto, 2 = a 2 saltos)',
  "'": 'Accidente o incidente', '(': 'Nublado', ')': 'Firenet MEO, observación terrestre MODIS', '*': 'Nieve',
  '+': 'Iglesia', ',': 'Guías scouts', '-': 'Casa (H = HF, O = operador presente)', '.': 'Ambiguo (interrogación)',
  '/': 'Destino de ruta (waypoint)', '0': 'Círculo (E / I / W = EchoLink / IRLP / WIRES)',
  '8': 'Red 802.11 u otro nodo de red', '9': 'Gasolinera', ':': 'Granizo', ';': 'Parque o merendero',
  '<': 'Aviso meteorológico (una bandera)', '=': 'APRStt (tonos DTMF)', '>': 'Coches y vehículos',
  '?': 'Punto de información', '@': 'Huracán o tormenta tropical', A: 'Caja: DTMF, RFID, XO', B: 'Ventisca',
  C: 'Guardacostas', D: 'Llovizna', E: 'Humo (y otros de visibilidad)', F: 'Lluvia helada', G: 'Chubascos de nieve',
  H: 'Neblina', I: 'Chubascos', J: 'Rayos', K: 'Walkie Kenwood', L: 'Faro', M: 'MARS (A = Ejército, N = Armada, F = Aire)',
  N: 'Boya de navegación', O: 'Cohete', P: 'Aparcamiento', Q: 'Terremoto', R: 'Restaurante', S: 'Satélite',
  T: 'Tormenta', U: 'Soleado', V: 'VORTAC (radioayuda)', W: 'Oficina del servicio meteorológico', X: 'Farmacia',
  Y: 'Radios y aparatos', '[': 'Nube de pared', '^': 'Aeronave (con rumbo)', _: 'Estación meteorológica con digipeater',
  '`': 'Lluvia', a: 'ARRL, ARES, Winlink, D-STAR, LoRa…', b: 'Polvo o arena en suspensión',
  c: 'Protección civil (RACES, SATERN…)', d: 'DX spot (por el prefijo)', e: 'Aguanieve', f: 'Nube embudo',
  g: 'Banderas de temporal', h: 'Tienda o feria de radio', i: 'Caja o punto de interés', j: 'Obras',
  k: 'Vehículo especial (SUV, quad, 4×4)', l: 'Símbolos de área (caja, círculo…)', m: 'Señal con valor (3 cifras)',
  n: 'Triángulo', o: 'Círculo pequeño', p: 'Parcialmente nuboso', r: 'Aseos', s: 'Barco (visto desde arriba)',
  t: 'Tornado', u: 'Camión', v: 'Furgoneta', w: 'Inundación (aludes, corrimientos)', x: 'Siniestro u obstáculo',
  y: 'Skywarn', z: 'Refugio', '{': 'Niebla',
};

/** ¿Es un carácter de superpuesto válido? Según la especificación: 0-9 y A-Z. */
export const esSuperpuesto = (c: string): boolean => /^[0-9A-Z]$/.test(c);

/** «/>» → «Coche»; «I&» → «Pasarela (…), con I encima»; '' si no es un símbolo válido. */
export function nombreSimbolo(simbolo: string | null | undefined): string {
  if (!simbolo || simbolo.length < 2) return '';
  const [tabla, codigo] = [simbolo[0], simbolo[1]];
  if (codigo < '!' || codigo > '~') return '';
  if (tabla === '/') return PRIMARIA[codigo] || 'Sin asignar (tabla primaria)';
  if (tabla === '\\') return ALTERNATIVA[codigo] || 'Sin asignar (tabla alternativa)';
  if (!esSuperpuesto(tabla)) return '';
  return `${ALTERNATIVA[codigo] || 'Sin asignar'}, con «${tabla}» encima`;
}
