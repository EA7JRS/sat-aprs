// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// Navegación de la consola: grupos con sus pantallas, como la columna de la WebUI del rotor APRS LoRa+
// (en el escritorio se ven todos los grupos con sus pantallas; en el móvil, el grupo y sus pestañas).
// Es el único sitio donde se decide qué va dónde.

export type Pantalla =
  | 'inicio'
  | 'avisos' | 'propagacion' | 'salud'
  | 'monitor' | 'perfil' | 'weewx-pillar'
  | 'mapa' | 'dgt' | 'portus'
  | 'radio-principal' | 'direwolf-pillar' | 'aprx-pillar' | 'wx3in1' | 'lora-plus' | 'aprs-adaptor' | 'pat-pillar' | 'maritimo'
  | 'sistema' | 'engineering' | 'conectividad' | 'pruebas';

export type IdSeccion = 'inicio' | 'avisos' | 'estacion' | 'mapa' | 'radio' | 'ajustes' | 'sistema';

export interface Seccion {
  id: IdSeccion;
  nombre: string;
  pantallas: Array<{ id: Pantalla; nombre: string }>;
}

export const SECCIONES: Seccion[] = [
  { id: 'inicio', nombre: 'Inicio', pantallas: [{ id: 'inicio', nombre: 'Inicio' }] },
  {
    id: 'avisos', nombre: 'Avisos', pantallas: [
      { id: 'avisos', nombre: 'En vigor' },
      { id: 'salud', nombre: 'Salud' },
    ],
  },
  {
    id: 'mapa', nombre: 'Mapa', pantallas: [
      { id: 'mapa', nombre: 'Mapa' },
      { id: 'dgt', nombre: 'Tráfico' },
      { id: 'portus', nombre: 'Boyas' },
    ],
  },
  {
    id: 'radio', nombre: 'Radio', pantallas: [
      { id: 'radio-principal', nombre: 'Principal' },
      { id: 'aprs-adaptor', nombre: 'Tramas APRS' },
      { id: 'propagacion', nombre: 'HF y propagación' },
      { id: 'maritimo', nombre: 'NAVTEX e Inmarsat' },
      { id: 'pat-pillar', nombre: 'Winlink' },
    ],
  },
  {
    id: 'estacion', nombre: 'Estación', pantallas: [
      { id: 'monitor', nombre: 'Estación y meteo' },
      { id: 'direwolf-pillar', nombre: 'Direwolf' },
      { id: 'aprx-pillar', nombre: 'aprx' },
      { id: 'weewx-pillar', nombre: 'WeeWX' },
      { id: 'wx3in1', nombre: 'WX3in1' },
      { id: 'lora-plus', nombre: 'APRS LoRa+' },
    ],
  },
  {
    id: 'ajustes', nombre: 'Ajustes', pantallas: [
      { id: 'perfil', nombre: 'Estación APRS' },
      { id: 'conectividad', nombre: 'Conectividad' },
      { id: 'engineering', nombre: 'Configuración' },
    ],
  },
  {
    id: 'sistema', nombre: 'Sistema', pantallas: [
      { id: 'sistema', nombre: 'Equipo' },
      { id: 'pruebas', nombre: 'Pruebas y simulación' },
    ],
  },
];

export function seccionDe(pantalla: Pantalla): Seccion {
  return SECCIONES.find((s) => s.pantallas.some((p) => p.id === pantalla)) ?? SECCIONES[0];
}
