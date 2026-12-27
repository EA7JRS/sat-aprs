<p align="center"><a href="https://ea7jrs.github.io/APRS-LoRa-Plus/"><img src="assets/aprs-lora-plus-banner.jpg" alt="APRS LoRa+ · Tracker · APRS · Map · Alerts" width="100%"></a></p>

# S.A.T.-APRS+
### Servicio de Alerta Temprana por APRS 

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescript.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Licencia GPL v3](https://img.shields.io/badge/Licencia-GPL_v3-blue?style=for-the-badge)](LICENSE)
[![Donar con PayPal](https://img.shields.io/badge/Donar-PayPal-00457C?style=for-the-badge&logo=paypal&logoColor=white)](https://paypal.me/ea7jrs)

**S.A.T.-APRS+** (Servicio de Alerta Temprana por APRS) convierte un PC pequeño con Debian (un Intel NUC, por ejemplo) en una **estación APRS de emergencias desatendida, 24/7**, para radioaficionados y grupos de voluntariado de emergencias.

- Vigila **fuentes oficiales** (IGN, AEMET, NOAA, NASA FIRMS, Copernicus CAMS y, si se encienden, MeteoAlarm, los ciclones del NHC y la radiactividad de EURDEP…) y, cuando algo ocurre dentro del radio que elijas alrededor de la estación (fija o móvil), emite un **objeto APRS** en el lugar del suceso y un **boletín de emergencia**, por radio y por APRS-IS.
- Funciona como **estación APRS y meteorológica**: baliza de posición, parte meteorológico, mensajería con acuse, grupo de estaciones (ARTS) y emergencia remota (EAI).
- Es la **consola de la estación de radio**: equipo por CAT, rotor, cluster DX, satélites con Doppler, Direwolf, aprx y Winlink (Pat), y la salida NMEA 2000 hacia un plotter.

Todo con datos reales. Lo que se usa para ensayar (sucesos de prueba) se ve en pantalla pero **nunca sale al aire**.

S.A.T.-APRS+ forma parte del ecosistema [APRS LoRa+](https://ea7jrs.github.io/APRS-LoRa-Plus/) (tracker, app Android, Display, Rotor, plotter, pasarela NMEA 2000) y comparte con él fórmulas, órdenes y formatos.

📘 **[Manual de uso](docs/MANUAL.md)** · 🏗️ [Arquitectura](docs/ARQUITECTURA.md) · ⚖️ [Normas y reglamentos](docs/NORMAS.md) · 📝 [Cambios por versión](CHANGELOG.md) · 🏷️ [Notas de la v1.59.0](docs/releases/v1.59.0.md)

> El autor no se hace responsable de un uso o una configuración incorrectos por parte del operador. Lo que emite la estación sale con **su** indicativo: lea [Seguridad de emisión](#-seguridad-de-emisión-léalo-antes-de-transmitir) antes de activar la transmisión.

---

## 📌 Qué hace hoy (v1.59.0)

El 20-11-2026 se hizo la primera prueba en el equipo real (Intel NUC, Debian 13), con Internet y sin radio, GPS ni SDR conectados. La columna «Estado» distingue lo comprobado allí de lo que aún espera al hardware.

La consola se maneja desde una columna como la de la WebUI del rotor APRS LoRa+, con sus grupos y todas sus pantallas a la vista: **Inicio, Avisos, Mapa, Radio, Estación, Ajustes y Sistema**; color automático, claro, oscuro o nocturno (ámbar, rojo, verde o azul nocturno), y se usa también desde el móvil.

| Función | Estado |
| :--- | :--- |
| Emisión APRS real por APRS-IS y por RF (KISS/AX.25), con cola única y política de emisión | Operativo |
| Sismos del IGN (respaldo USGS y ShakeNet de Raspberry Shake): objeto y boletín según distancia y magnitud | Operativo; IGN comprobado en la estación de pruebas (20-11-2026) |
| Avisos meteorológicos oficiales de AEMET (Meteoalerta, por zonas): objeto y boletín | Operativo desde la v1.9.0; comprobado contra el servicio real en la estación de pruebas (20-11-2026) |
| Clima espacial (NOAA), focos de calor por satélite (NASA FIRMS) y calidad del aire (CAMS): avisos por APRS | Operativo desde la v1.15.0; comprobado contra el servicio real en la estación de pruebas (20-11-2026) |
| Perfil de la estación APRS y baliza de posición | Operativo |
| Posición por gpsd y estado real de ntpsec | Operativo |
| Parte meteorológico por APRS con datos de WeeWX, wxnow.txt, OpenWeatherMap o AEMET | Operativo desde la v1.14.0 |
| Meteorología de la consola: OpenWeatherMap, AEMET u Open-Meteo (sin clave), nunca simulada | Operativo desde la v1.21.0; pendiente de validar en la estación |
| Medidores de calidad del aire más cercanos (Sensor.Community) | Operativo desde la v1.20.0; comprobado contra el servicio real en la estación de pruebas (20-11-2026) |
| Boyas y estaciones costeras más cercanas (NOAA NDBC) | Operativo desde la v1.21.0; pendiente de validar en la estación |
| Mapa con capas: estación, avisos, APRS (radio y APRS-IS), AIS, ADS-B y tráfico de la DGT | Operativo desde la v1.12.0 |
| Mapa: cada estación APRS con su símbolo y su nombre (tabla de WB2OSZ); barcos AIS por tipo, con su color y su interruptor | Operativo desde la v1.59.0; sin probar con tráfico real |
| Decodificador APRS como el de la app Android y el DM-32: Mic-E con estado y emergencia, `!DAO!`, telemetría base-91, altitud, GPS en crudo con velocidad, rumbo y altitud; vectores comunes de `aprs-core` | Operativo desde la v1.59.0; comprobado con los casos comunes de `aprs-core`, sin tramas reales del aire |
| Actualización desde la consola (Sistema → Equipo), con aviso y modo automático con franja horaria | Operativo desde la v1.59.0; sin probar una actualización entera en el equipo |
| aprsc a Internet y lo demás en la red local, con nginx (`tools/nginx/`) | Desde la v1.59.0; puesto en marcha a mano en el equipo de pruebas (12-12-2026) |
| Circuito de onda corta con VOACAP: motor propio en este equipo (opcional, `tools/instalar-voacap.sh`) o pedido a [Wefax](https://github.com/EA7JRS/Wefax); y últimas cartas de radiofacsímil de Wefax | Nuevo en la v1.52.0; el motor, probado contra VOACAP real; **la pantalla y la ruta, sin probar con la consola en marcha** |
| **KiwiSDR** (receptor de onda corta por la red): APRS de onda corta a 300 baudios, con un Direwolf que solo escucha, y propagación medida con las balizas NCDXF / IARU. Solo recibe; no sirve para VHF ni 433 MHz | Operativo desde la v1.53.0; probado contra un KiwiSDR de pega, **sin probar con uno de verdad** |
| **HackRF One** (opcional): segundo receptor de APRS en FM de VHF o UHF (144,800, 432,500, la ISS), con un Direwolf que solo escucha. Solo recibe; no descodifica LoRa. Necesita el paquete `hackrf`. **Sin probar con un HackRF de verdad.** | Radio > Propagación |
| HF y propagación: bandas para NVIS y larga distancia, ionosonda más cercana, índices solares | Operativo desde la v1.16.0; ionosondas (GIRO) e índices comprobados en la estación de pruebas (20-11-2026) |
| Radio · Principal: cluster DX (país, rumbo y distancia), mensajería APRS con acuse y DAPNET | Operativo desde la v1.22.0; pendiente de validar en la estación |
| Radio · Principal: equipo por CAT (`rigctld`) y rotor (`rotctld` o la caja APRS LoRa+ Rotor) | Operativo desde la v1.23.0; pendiente de validar en la estación |
| Rotor: seguimiento de estaciones APRS, barcos, aeronaves, Sol y Luna; estación fija o en movimiento | Operativo desde la v1.24.0; pendiente de validar en la estación |
| Rotor (caja APRS LoRa+ Rotor): identidad y estado de la caja en la consola — driver/antena (motores paso a paso, Hamlib/`rotctld` para la antena **Sea Tel**), GPS propio (fijo/en vivo), compensación de actitud y fallo; y la radio de la caja (equipo, frecuencia y modo; con SDRconnect, toma de antena y ganancia de RF) | Operativo desde la v1.57.0 (la radio, desde la v1.58.0); pendiente de validar en la estación |
| Satélites: TLE, próximos pasos, transmisores, Doppler continuo en el equipo (con split) y seguimiento con el rotor | Operativo desde la v1.25.0; TLE de CelesTrak comprobados en la estación de pruebas (20-11-2026); Doppler y rotor, sin probar con equipo |
| Grupo de estaciones (ARTS) con sondeo y emergencia remota (EAI), como en el tracker APRS LoRa+ | Operativo desde la v1.28.0; pendiente de validar en la estación |
| Consola de comandos de Radio (`cat`, `rot`, `dx`, `aprs`, `dapnet`, `sat`, `arts`, `eai`, `n2k`) | Operativo desde la v1.29.0; pendiente de validar en la estación |
| Estación · Direwolf: estado, tramas explicadas, nivel de audio por estación, configuración y prueba de emisión | Operativo desde la v1.27.0; pendiente de validar en la estación |
| Estación · aprx: pasarela a APRS-IS, digipeater e interfaces, desde `aprx.conf` y su registro de radio | Operativo desde la v1.31.0; pendiente de validar en la estación |
| Radio · Winlink: buzón, redacción, sesiones y pasarelas RMS a través de la API HTTP de Pat | Operativo desde la v1.32.0; enlazado con Pat 1.0.0 en la estación de pruebas (20-11-2026); sin sesión por radio todavía |
| Conectividad · salida NMEA 2000 (SocketCAN): posición, hora, meteorología y avisos al bus, para un plotter | Operativo desde la v1.26.0; sin probar con un bus NMEA 2000 real |
| aprx desde el fork [EA7JRS/aprx](https://github.com/EA7JRS/aprx), que compila en Debian 13 (`tools/instalar-aprx.sh`) | Operativo desde la v1.32.1 |
| Radio · Tramas APRS: todo lo que entra (radio y APRS-IS) y sale, explicado, y analizador de tramas | Operativo desde la v1.33.0 |
| Radio · APRS LoRa+: los trackers [APRS LoRa+](https://github.com/EA7JRS/APRS-LoRa-Plus) por KISS sobre WiFi (lo que oyen por LoRa, su estado y comprobación, ocupación del canal), reparto con el resto de la estación y avisos urgentes también por LoRa | Operativo desde la v1.55.0; probado contra un tracker de pega, **sin probar con un tracker de verdad** |
| Radio · WX3in1: el Microsat WX3in1 Plus 2.0 por telnet (estado, cifras, estaciones oídas, registro), su `.cfg` comprobado con [wx3cfg](https://github.com/EA7JRS/wx3in1), reparto de funciones con Direwolf y aprx, vía de emisión de respaldo y recepción de su *Statistics upload* | Operativo desde la v1.54.0; probado contra un WX3in1 de pega, **sin probar con el equipo de verdad** |
| Estación · WeeWX: lectura actual y 24 h desde la base de datos de WeeWX | Operativo desde la v1.33.0; pendiente de validar con una estación real (un WeeWX en modo `Simulator` no cuenta como estación, v1.44.7) |
| Sistema · Equipo: enlaces reales de la estación (APRS-IS, KISS, gpsd, AIS, ADS-B, CAT, rotor, cluster, Pat, NMEA 2000) | Operativo desde la v1.33.0 |
| Ayuda de la consola: los grupos de pantallas, con acceso a cada pantalla y enlace al manual | Operativo desde la v1.34.0 |
| Avisos por umbrales de la estación y por el pronóstico de WeatherAPI, en la cadena de avisos (antes en el agente Python, ya retirado) | Operativo desde la v1.36.0; pendiente de validar en la estación |
| Radio · NAVTEX e Inmarsat: NAVTEX con el receptor [Navtex](https://github.com/EA7JRS/Navtex) (SDRplay, RTL-SDR o KiwiSDR; 518 y 490 kHz a la vez, o 4209,5 kHz), en este equipo (`tools/instalar-navtex.sh`) o en otro de la red, con sus dos receptores, sus ajustes y las estaciones por distancia en la consola y en el mapa (v1.47.0); conservar y guardar mensajes (no se pueden borrar a mano: OMI MSC.508(105), 6.1.1), alarma de búsqueda y salvamento, salida `NRX` de NMEA 0183 y texto entero al bus NMEA 2000 (v1.48.0 a v1.50.0); e Inmarsat-C EGC desde InmarScope por UDP; sus avisos, por APRS | Operativo desde la v1.39.0; la cadena NAVTEX probada con una grabación real, sin probar aún con el SDR en la estación |
| Avisos de MeteoAlarm (por zonas), ciclones tropicales (NHC) y radiactividad ambiental (EURDEP), sin clave | Operativo desde la v1.38.0; NHC comprobado en la estación de pruebas (20-11-2026); MeteoAlarm (faltan zonas) y EURDEP, sin probar aún contra la fuente real |
| Tsunamis de tsunami.gov (PTWC y NTWC), avisos del NWS de EE. UU. (tornados, tormentas severas…) y sucesos de NASA EONET: las fuentes de la app Android APRS LoRa+ | Operativo desde la v1.40.0; tsunami.gov y EONET comprobados en la estación de pruebas (20-11-2026); el NWS solo cubre EE. UU. y no se ha podido probar desde España |
| Sismos de fuera de España (EMSC), con el nivel por magnitud y distancia de la app Android | Operativo desde la v1.42.0; comprobado contra el servicio real en la estación de pruebas (20-11-2026) |
| Peligro de incendio (índice FWI) y áreas quemadas de EFFIS (Copernicus) | Operativo desde la v1.41.0; comprobado contra EFFIS en la estación de pruebas (20-11-2026): FWI del punto y áreas quemadas |
| Tornados en España, Protección Civil | Sin fuente pública: no se conoce un feed de avisos de tornado para Europa ni de Protección Civil (ES-Alert llega por difusión celular a los móviles) |

---

## 🧭 La consola, sección a sección

El detalle de cada pantalla, con ejemplos de uso, está en el **[manual](docs/MANUAL.md)**.

| Sección | Pantallas | Para qué |
| :--- | :--- | :--- |
| **Inicio** | Inicio | Avisos activos en tu zona, estado de la estación (posición, hora, baliza, meteo), últimas emisiones y si las fuentes responden. |
| **Avisos** | En vigor · Salud | Todos los avisos de la cadena, los que se difunden y los que no (y por qué), con sus tramas APRS; temperaturas y salud, con acceso a Kairós (ISCIII) y Meteosalud (Sanidad). |
| **Estación** | Estación y meteo · Perfil · WeeWX | Meteorología actual y calidad del aire cercana; perfil APRS de la estación (indicativo, posición, símbolo, baliza); WeeWX con sus últimas 24 h. |
| **Mapa** | Mapa · Tráfico · Boyas | Capas con todo lo que llega con coordenadas (solo se ve, no se retransmite); incidencias de la DGT; boyas cercanas. |
| **Radio** | Principal · Direwolf · HF y propagación · aprx · WX3in1 · APRS LoRa+ · Tramas APRS · Winlink | La estación de radio: equipo, rotor, satélites, cluster, grupo ARTS, mensajes y consola de comandos; los servicios de radio del equipo. |
| **Sistema** | Equipo · Configuración · Conectividad · Pruebas y simulación | Estado del equipo, ajustes y archivos `.conf`, salida NMEA 2000 y herramientas de ensayo (nada de ellas se emite). |

---

## 🛠️ Especificaciones Técnicas y Parámetros de los modos 

| Parámetro | AFSK 300 bps (HF) | AFSK 1200 bps (VHF) | GMSK 9600 bps (UHF) | LoRa ~300 bps (UHF) |
| :--- | :--- | :--- | :--- | :--- |
| **Estándar Frecuencia** | `10.1473 MHz USB` | `144.800 MHz FM-N` | `432.500 MHz FM-W` | `433.775 MHz` |
| **Estándar Módem** | Bell 103 (SSB) | Bell 202 (FM) | GMSK (Direct Varactor) | LoRa CSS (SX127x / SX126x) |
| **Tonos (Mark/Space)**| 2020 Hz / 2220 Hz | 1200 Hz / 2200 Hz | Banda Base Directa | Sin tonos: SF12, CR 4/5 |
| **Ancho de Banda** | 500 Hz | 12.5 kHz | 25.0 kHz | 125 kHz |
| **Sincronización** | PLL Phase Lock | PLL Phase Lock | Bit Sync Recovery | Preámbulo de 8 símbolos, sync word `0x12` |

> **LoRa**: parámetros habituales de APRS sobre LoRa en Europa, los mismos del ecosistema [APRS LoRa+](https://github.com/EA7JRS/APRS-LoRa-Plus). La estación no lleva radio LoRa propia: el enlace se hace a través de un tracker o gateway APRS LoRa+.

---

## 🚀 Arquitectura de Desarrollo

Un único servicio en **Node.js y TypeScript** (consola, fuentes y emisión) que habla por TCP/UDP con los programas nativos del equipo: Direwolf, aprx, gpsd, ntpsec, Hamlib, Pat, AIS-catcher, WeeWX…

| Carpeta | Contenido |
| :--- | :--- |
| `server/aprs.ts` | Protocolo APRS / AX.25 / KISS y política de emisión |
| `server/aprsIs.ts`, `server/aprsPosicion.ts`, `server/estaciones.ts` | Sesión con APRS-IS, lectura de posiciones recibidas y estaciones oídas |
| `server/core/` | Cadena de avisos: evento común, reglas de difusión, formato APRS por tipo de emergencia y cola de emisión |
| `server/fuentes/` | Fuentes oficiales: sismos (IGN), avisos (AEMET y MeteoAlarm), clima espacial (NOAA), focos de calor (FIRMS), calidad del aire (CAMS), ciclones (NHC) y radiactividad (EURDEP) |
| `server/estacion/` | Baliza de posición y parte meteorológico de la estación |
| `server/radio/` | Radio: mensajería APRS, DAPNET, cluster DX y tabla DXCC, Hamlib (equipo y rotor) y caja APRS LoRa+ Rotor, seguimiento, satélites y Doppler, grupo ARTS/EAI, consola de comandos, Direwolf, aprx, el WX3in1 y Pat (Winlink) |
| `server/conectividad/` | Salida NMEA 2000 por SocketCAN |
| `server/formulas/` | Fórmulas comunes con el plotter APRS LoRa+ |
| `server/ais.ts`, `server/adsb.ts`, `server/enlaceTcp.ts` | Entradas AIS y ADS-B para el mapa |
| `server/propagacion.ts`, `server/sistema/` | HF y propagación; estado del equipo (ntpsec) |
| `server.ts` | Servidor Express; contiene aún el resto de la lógica, que se va pasando a las carpetas anteriores |
| `src/` | Consola web: React 19, Vite y Tailwind CSS (`src/pages/` una pantalla por archivo, `src/navigation.ts` las secciones) |
| `tools/` | `instalar.sh` (monta la consola y retira restos antiguos), `actualizar.sh` (actualiza con una orden), `instalar-aprx.sh` (aprx desde el fork), `instalar-navtex.sh` (instala el receptor Navtex y lo enlaza), `wx3cfg.py` (comprueba y corrige la configuración del WX3in1, de [EA7JRS/wx3in1](https://github.com/EA7JRS/wx3in1)) y `canboat/` (comprobación de los PGN de NMEA 2000) |
| `tests/` | Pruebas de protocolo, emisión, avisos, fórmulas y radio |

## 📡 Seguridad de emisión (léalo antes de transmitir)

S.A.T.-APRS+ es una estación real: lo que emite llega a la red APRS-IS mundial y al aire con su indicativo. Por eso el sistema aplica estas reglas y **no hay forma de saltárselas desde la interfaz**:

1. **Nada simulado sale al aire.** Lo que se inyecta desde «Pruebas y simulación» (un sismo o un aviso de prueba) se muestra en pantalla pero nunca se transmite. En el registro aparecen marcados como `[NO EMITIDO: datos simulados o de prueba]`.
2. **Sin indicativo válido no se transmite.** Con el indicativo de plantilla (`N0CALL`) o uno mal formado, el sistema no emite ni por Internet ni por radio.
3. **APRS-IS exige su passcode.** Si el passcode no corresponde al indicativo, no se inyecta nada en APRS-IS (la RF no lo necesita).
4. **La consola web no transmite por defecto.** Hay que activarla expresamente con `SAT_APRS_TX=on` en `.env`. Con la emisión activada, solo un administrador verificado puede modificar la estación o provocar transmisiones.
5. **Un solo transmisor.** Todo lo que se emite sale de la consola, por una única cola con su política de emisión. Si aprx o Direwolf emiten ya la baliza con el mismo indicativo, deje apagada la de la consola.
6. **Confirmación antes de transmitir.** El PTT del equipo (que se suelta solo a los 3 minutos), la emergencia remota EAI y las sesiones de Winlink por radio piden confirmación, también desde la consola de comandos.

Las tramas se emiten con el destino experimental `APZSAT`, la ruta `TCPIP*` hacia APRS-IS y la ruta de radio configurada (por defecto `WIDE1-1,WIDE2-1`) como tramas AX.25 reales por KISS.

---

## 💾 Instalación y Actualización en Debian 13 (Trixie)

> **Con qué usuario.** Las órdenes se dan con **su usuario normal**, con `sudo` delante las que lo llevan; no desde una sesión de root (`su -`, `sudo -i`). `tools/instalar.sh` avisa si se lanza así.

Este sistema está diseñado para operar de manera autónoma las 24/7 en servidores o dispositivos integrados que ejecuten **Debian 13 (Trixie)** o **Raspberry Pi OS (Trixie)**.

### 📋 Requisitos del Sistema
* **Sistema Operativo:** Debian 13.x o Raspberry Pi OS (Trixie) de 64 bits.
* **Memoria RAM:** Mínimo 4 GB (se recomiendan 8 GB o más).
* **Conectividad:** Conexión a Internet para la descarga de boletines oficiales (IGN, AEMET/MeteoAlarm, NOAA) y el enlace con APRS-IS.
* **Receptor GPS (recomendado):** posición y hora para gpsd y ntpsec.
* **Hardware de radio (opcional):** interfaz de audio para Direwolf (tarjeta de sonido USB, Digirig, EasyDigi…), equipo con CAT para Hamlib, rotor con `rotctld` o la caja APRS LoRa+ Rotor, receptores RTL-SDR para AIS y ADS-B, adaptador CAN para NMEA 2000.

---

## 🛠️ Guía de Instalación desde Cero

Un solo servicio en Node.js: la consola web, en el puerto `3000`, y todo el trabajo de la estación (fuentes, cadena de avisos, emisión y radio). Se apoya en los programas nativos de Debian (Direwolf, aprx, gpsd, Hamlib, Pat, WeeWX…), a los que se conecta por TCP/UDP. El antiguo agente en Python (`aprs_sat.py`) se retiró en la v1.36.0: lo que hacía está en el servicio.

### 📦 Fase 0: Preparación del Sistema Operativo

```bash
# 0.1- Actualizar el sistema
sudo apt update && sudo apt full-upgrade -y

# 0.2- Utilidades esenciales
sudo apt install -y git build-essential net-tools sqlite3

# 0.3- Sincronización horaria de precisión y posicionamiento (receptor GPS)
sudo apt install -y gpsd gpsd-clients pps-tools ntpsec

# 0.4- Ecosistema de radioafición y redes AX.25
#      (aprx no se instala de Debian: va desde el fork EA7JRS/aprx, en el paso 1.2)
sudo apt install -y ax25-tools direwolf

# 0.5- Opcionales, según el equipo de la estación:
#      Hamlib (equipo por CAT y rotor: rigctld, rotctld)
sudo apt install -y libhamlib-utils
#      NMEA 2000 por SocketCAN
sudo apt install -y can-utils
#      Pat (Winlink): paquete .deb de https://github.com/la5nta/pat/releases ;
#      luego, como su usuario:  sudo systemctl enable --now pat@<usuario>
#      WeeWX (estación meteorológica): https://www.weewx.com/docs/5.3/quickstarts/debian/
#      AIS-catcher (AIS): https://www.aiscatcher.org/quickstart
```

<details>
<summary><b>Hamlib más reciente desde GitHub (opcional)</b></summary>

El `libhamlib-utils` de Debian basta para casi todo. Si su equipo o su rotor necesitan un modelo o una corrección que solo está en una versión posterior, se compila el de GitHub y se instala en `/usr/local`, sin quitar el de Debian. Con su usuario normal:

```bash
sudo apt install git build-essential autoconf automake libtool pkg-config libusb-1.0-0-dev libreadline-dev
sudo mkdir -p /opt/hamlib-src && sudo chown "$USER" /opt/hamlib-src
git clone https://github.com/Hamlib/Hamlib.git /opt/hamlib-src
cd /opt/hamlib-src
git tag | sort -V | tail -3        # opcional: git checkout <la etiqueta más alta> para la última publicada; sin esto, la de desarrollo
./bootstrap && ./configure --prefix=/usr/local
make -j4
sudo make install && sudo ldconfig
which rigctld rotctld; rigctld --version
```

`which` debe dar `/usr/local/bin/…`. Reinicie después los `rigctld` / `rotctld` que tenga en marcha (y la caja APRS LoRa+ Rotor si está en el mismo equipo: `sudo systemctl restart aprs-lora-plus-rotor`) y compruebe que el número de modelo sigue siendo el mismo (`rigctl -l`, `rotctl -l`). La consola habla con ellos por TCP (4532 / 4533), así que no hay que tocar nada en ella.

- **Actualizarlo:** `cd /opt/hamlib-src && git pull && make -j4 && sudo make install && sudo ldconfig`.
- **Volver al de Debian:** `cd /opt/hamlib-src && sudo make uninstall && sudo ldconfig`.
- WSJT-X, fldigi o JS8Call de los repositorios siguen con el Hamlib de Debian; no se rompen.

</details>

---

### 🖥️ Fase 1: Despliegue de la Consola Web (Node.js)

```bash
# 1.1- Descargar el repositorio
sudo git clone https://github.com/EA7JRS/sat-aprs.git /opt/sat-aprs
cd /opt/sat-aprs

# 1.2- aprx desde el fork EA7JRS/aprx: compila en Debian 13, sustituye al de
#      Debian (respeta /etc/aprx.conf), queda retenido en apt y arrancado
sudo sh tools/instalar-aprx.sh

# 1.3- Instalar Node.js 22 (22.13 o posterior: el historial usa node:sqlite)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# 1.4- Instalar dependencias
npm ci

# 1.5- Variables de entorno
cp .env.example .env
nano .env        # SAT_ADMIN_TOKEN, SAT_APRS_TX...

# 1.6- Compilar y arrancar
npm run build
npm run start
```

Variables principales de `.env` (todas documentadas en `.env.example`):

| Variable | Para qué sirve |
| :--- | :--- |
| `SAT_APRS_TX` | `on` permite que la consola transmita. Por defecto `off`. |
| `SAT_ADMIN_TOKEN` | Token local de administrador (mín. 16 caracteres; `openssl rand -hex 32`). |
| `SAT_TRUST_LOCALHOST` | `on` trata como administrador al navegador del propio equipo, sin token. |
| `HOST` / `PORT` | Interfaz y puerto de escucha (`HOST=127.0.0.1` tras un proxy con TLS). |

> **Sin cuentas ni nube.** La consola no depende de ningún servicio externo de autenticación o base de datos: el administrador se identifica con el token local (botón «Acceder» de la consola), que funciona también sin Internet. El perfil del operador, sus estaciones y presets se guardan en la propia estación (`sat_perfil.json`) y se ven igual desde cualquier navegador; los sonidos, en cada navegador. Sin un administrador configurado, los cambios de configuración quedan solo en memoria; el historial de tramas y del registro sí se guarda (`sat_historial.db`).

#### 1.7- Perfil de la estación

En la consola, **Ajustes → Estación APRS**: titular, indicativo y SSID, passcode de APRS-IS (la consola indica si corresponde al indicativo), posición fija por coordenadas o locator (o tomada del GPS), símbolo, PHG, comentario y ruta. La **baliza de posición** viene apagada: actívela solo si aprx o Direwolf no emiten ya la suya con el mismo indicativo.

---

### ⚙️ Fase 2: Servicio del sistema

> **Atajo:** `sudo sh tools/instalar.sh` hace las fases 1.3 a 2.1 de una vez (Node.js, `.env`, usuario de servicio, unidad de systemd, compilación y arranque). Lo que sigue es el mismo proceso a mano.

> **Desde el agente antiguo (`aprs_sat.py`):** si aún no hay `sat_config.json`, la consola importa una vez su `config.ini` (indicativo, passcode, servidor, posición de respaldo, claves y umbrales). Después, todo se ajusta en la consola. Desactive el servicio antiguo: `sudo systemctl disable --now sat-aprs-agent.service`.

#### 2.1- Unidad de systemd

Sustituya `/opt/sat-aprs` y el usuario si procede:

```bash
sudo nano /etc/systemd/system/sat-aprs.service
```
```ini
[Unit]
Description=S.A.T.-APRS+ Consola Web
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=satapr
WorkingDirectory=/opt/sat-aprs
ExecStart=/usr/bin/npm run start
Restart=always
RestartSec=10
SyslogIdentifier=sat-aprs

[Install]
WantedBy=multi-user.target
```

```bash
# Usuario de servicio sin privilegios, dueño de la instalación
sudo useradd --system --home /opt/sat-aprs --shell /usr/sbin/nologin satapr
sudo chown -R satapr: /opt/sat-aprs

sudo systemctl daemon-reload
sudo systemctl enable --now sat-aprs.service
sudo systemctl status gpsd ntpsec aprx direwolf sat-aprs.service
```

> Se recomienda no ejecutar los servicios como `root`. Para que la consola lea y edite los archivos de `/etc` (Direwolf, aprx, WeeWX) y reinicie esos servicios, `tools/instalar.sh` instala `/etc/sudoers.d/sat-aprs` desde `tools/sudoers-sat-aprs`: solo esas órdenes, con sus rutas exactas.

---

## 🔄 Procedimiento de Actualización

**Desde la consola** (Sistema → Equipo → tarjeta **Actualización**, con sesión de administrador), como en Navtex, Wefax, el rotor y el iGate APRS LoRa+:

- *Buscar actualización* mira en GitHub y no cambia nada; *Actualizar ahora* descarga, compila y reinicia la consola (la página se recarga sola).
- *Avisar cuando haya una versión nueva* (encendido de serie): la consola mira a los dos minutos de arrancar y cada seis horas, y pone un punto ámbar en la rueda de la cabecera.
- *Modo* **Manual** (de serie) o **Automática**, con franja horaria (de serie de 03:00 a 05:00, hora local; puede cruzar la medianoche; con las dos horas iguales no instala). En automático instala dentro de la franja, con el reloj en hora, sin archivos del código tocados a mano y una sola vez por versión. Mientras se reinicia, la consola no contesta ni emite: elija la franja con eso en cuenta.
- No usa privilegios: el usuario de servicio, dueño de la carpeta, ejecuta `sh tools/actualizar.sh --sin-reiniciar` (copia de seguridad, traer, compilar y vuelta atrás si la compilación falla) y al acabar el proceso termina para que systemd (`Restart=always`) lo arranque con la versión nueva. No hace la comprobación de arranque del actualizador con `sudo`. Fuera de systemd compila y pide reiniciar a mano.
- Ajustes en `sat_actualizacion.json`; el detalle de la última actualización, en `sat_actualizacion.log`.

**Desde el terminal:**

Con una orden, también por SSH:

```bash
ssh usuario@nuc
cd /opt/sat-aprs
sudo sh tools/actualizar.sh --comprobar   # dice si hay versión nueva y qué trae; no toca nada
sudo sh tools/actualizar.sh               # actualiza
```

`tools/actualizar.sh` hace copia de la configuración y del historial en `copias/<fecha>/` (guarda las diez últimas), trae la versión nueva, instala dependencias y compila **con la consola todavía en marcha**, reinicia el servicio y comprueba que responde. Si la compilación falla, vuelve a la versión anterior y la consola no se detiene. `--forzar` recompila y reinicia aunque no haya cambios; `--aqui` hace lo mismo sin traer nada.

Órdenes útiles por SSH:

| Para | Orden |
| :--- | :--- |
| Ver si está en marcha | `systemctl status sat-aprs` |
| Registro en vivo | `journalctl -u sat-aprs -f` |
| Últimas 100 líneas | `journalctl -u sat-aprs -n 100 --no-pager` |
| Reiniciar / parar / arrancar | `sudo systemctl restart sat-aprs` (`stop`, `start`) |
| Versión instalada | `grep '"version"' /opt/sat-aprs/package.json` |
| Encender o apagar la emisión | `sudo nano /opt/sat-aprs/.env` (`SAT_APRS_TX=on` u `off`) y `sudo systemctl restart sat-aprs` |
| Estado de todos los servicios | `systemctl status gpsd ntpsec direwolf aprx sat-aprs --no-pager` |
| Abrir la consola desde su equipo sin exponerla | `ssh -L 3000:127.0.0.1:3000 usuario@nuc` y luego `http://127.0.0.1:3000` |
| Volver a una copia | `sudo systemctl stop sat-aprs`, copiar los archivos de `copias/<fecha>/` y `sudo systemctl start sat-aprs` |

### Desde una instalación antigua: retirar los restos y montar la nueva

Lo más limpio es apartar la carpeta antigua, clonar de nuevo y traer solo la configuración:

```bash
sudo systemctl stop sat-aprs.service sat-aprs-agent.service 2>/dev/null
sudo mv /opt/sat-aprs /opt/sat-aprs.antiguo
sudo git clone https://github.com/EA7JRS/sat-aprs.git /opt/sat-aprs
cd /opt/sat-aprs
sudo sh tools/instalar.sh --desde /opt/sat-aprs.antiguo
```

`tools/instalar.sh` retira el servicio del agente Python antiguo, copia de la carpeta antigua `.env`, `sat_config.json`, los avisos emitidos, el perfil y el historial (y `config.ini` solo si no hay `sat_config.json`, para importarlo una vez), instala Node.js 22 si hace falta, crea el usuario `satapr` y la unidad de systemd, compila, arranca y comprueba. No borra la carpeta antigua: cuando todo funcione, `sudo rm -rf /opt/sat-aprs.antiguo`. No toca Direwolf, aprx, gpsd ni sus archivos de `/etc`. Se puede repetir: solo hace lo que falta.

> **aprx del fork:** para traer la última versión de [EA7JRS/aprx](https://github.com/EA7JRS/aprx), vuelva a ejecutar `sudo sh tools/instalar-aprx.sh`.

> **Clones anteriores al 14-11-2026:** ese día se reescribió el historial del repositorio y la actualización no puede avanzar. Use el procedimiento «Desde una instalación antigua» de arriba.

> **Al actualizar desde una versión anterior a la 1.36.0:** el agente Python se ha retirado. Pare y desactive su servicio (`sudo systemctl disable --now sat-aprs-agent.service`) y borre su unidad (`sudo rm /etc/systemd/system/sat-aprs-agent.service`). Si aún no tenía `sat_config.json`, la consola importa su `config.ini` la primera vez.

> **Al actualizar desde una versión anterior a la 1.5.0:** `config.ini` y `sat_config.json` han dejado de estar versionados en git, y git los borrará al traer esta versión. Haga la copia de seguridad de arriba y restáurela después. A partir de entonces las actualizaciones ya no tocan su configuración.

---

## 🧪 Pruebas

```bash
npm run lint       # comprobación de tipos (TypeScript)
npm test           # protocolo APRS, emisión, autenticación, avisos, baliza, NTP, fórmulas, radio
                   # (mensajería, Hamlib, satélites, Doppler, ARTS, consola, Direwolf, aprx, Pat),
                   # fuentes de avisos (MeteoAlarm, NHC, EURDEP, tsunami.gov, NWS, EONET, EFFIS, EMSC),
                   # NAVTEX, Inmarsat-C e historial
tools/canboat/run.sh   # PGN de NMEA 2000 contrastados con CANboat
```

---

## 🛠️ Archivos de Configuración de los Servicios de Radio
La consola genera y valida, en **Ajustes → Configuración → «Archivos .conf Debian»**, las plantillas de los servicios nativos de Debian (`/etc` o `/etc/ax25/`):
* **`direwolf.conf`:** módem de software AFSK 1200 baudios / GMSK 9600 baudios, con `KISSPORT 8001` para la consola. Con `LOGDIR /var/log/direwolf` (carpeta legible por la consola), la pantalla **Estación → Direwolf** muestra el nivel de audio y los bits corregidos de cada trama. Sin `CBEACON`: la baliza la emite la consola, con su política de emisión.
* **`aprx.conf`:** digipeater / I-Gate APRS. Con `rflog /var/log/aprx/aprx-rf.log` dentro de `<logging>`, la pantalla **Estación → aprx** muestra el tráfico.
* **`weewx.conf`:** telemetría meteorológica.
* **`pat` (`config.json`) y `axports`:** puertos de radio para Winlink / AX.25. La pantalla **Radio → Winlink** habla con Pat por su API HTTP (`http_addr`, de serie `localhost:8080`; con aprsc en el mismo equipo, otro puerto, porque aprsc usa el 8080).
* **nginx (`tools/nginx/sat-aprs.conf`):** con aprsc como servidor APRS-IS público en el mismo equipo, solo aprsc sale a Internet (estado en el puerto 80 y en el 14501, clientes en 14580 y 10152, subida de posiciones en 8080) y, solo para la red local, la consola en el 8081, AIS Dispatcher en 8082 y 8083, Navtex en el 8084, Wefax y el rotor del equipo del SDR en el 8085 y el 8087, AIS-catcher control en el 8086 y Pat en el 8088. Órdenes y puertos del router en el manual, apartado 12.

---

## ⚖️ Normas y reglamentos

El detalle, con lo que se aplica de cada norma y lo que no, está en **[docs/NORMAS.md](docs/NORMAS.md)**.

| Ámbito | Norma o especificación |
| :--- | :--- |
| Emisión de radioaficionado | Reglamento de Radiocomunicaciones de la UIT (artículo 25); en España, Orden IET/1311/2013 |
| APRS, APRS-IS y radiopaquete | APRS Protocol Reference 1.0.1, APRS-IS, AX.25 2.2 y KISS |
| NAVTEX | UIT-R M.540-2, OMI MSC.508(105), Manual NAVTEX de 2023, IEC 61097-6 y ETSI EN 300 065, a través del receptor [Navtex](https://github.com/EA7JRS/Navtex) |
| AIS, NMEA 0183 y NMEA 2000 | UIT-R M.1371, IEC 61162-1, IEC 61162-3, ISO 11783-3 y 11783-5; los PGN, contrastados con CANboat |
| Avisos oficiales | OASIS Common Alerting Protocol 1.2 (AEMET) |
| Normas europeas de ETSI | EN 301 783 (emisoras de radioaficionado) y TS 102 900 (EU-Alert / ES-Alert): ninguna se aplica a la consola; el porqué, en [docs/NORMAS.md](docs/NORMAS.md#normas-europeas-de-etsi) |

- **Identificación obligatoria**: todas las tramas llevan el indicativo de la estación, y el sistema se niega a transmitir si no es un indicativo válido.
- **Sin cifrado**: las transmisiones van en claro, legibles por cualquier estación.
- **Nada simulado sale al aire**, y la emisión viene apagada hasta que el titular la activa.

La consola no es un equipo homologado ni un servicio oficial de alertas, y su salida NMEA 2000 no está certificada por la NMEA. La autorización de radioaficionado y las condiciones de la licencia son responsabilidad del titular de la estación.

---

## ☕ Apoya el proyecto
S.A.T.-APRS+ es un proyecto personal de EA7JRS. Si te resulta útil, puedes invitarme a un café:

[![Donar con PayPal](https://img.shields.io/badge/Donar-PayPal.me%2Fea7jrs-00457C?style=for-the-badge&logo=paypal&logoColor=white)](https://paypal.me/ea7jrs)

---

## 📄 Licencia

[GNU General Public License v3.0 o posterior](LICENSE), como el resto del ecosistema APRS LoRa+. © 2026 Manuel - EA7JRS

**Símbolos APRS del mapa**: el juego de aprs.fi ([hessu/aprs-symbols](https://github.com/hessu/aprs-symbols)), de Heikki Hannikainen OH7LZB, basado en los de WA8LMF, G4IDE y KH4G (el mismo que usa la app Android APRS LoRa+). La licencia cambia según el símbolo; está detallada en [`public/aprs-symbols/COPYRIGHT.md`](public/aprs-symbols/COPYRIGHT.md). Algunos son logotipos de marcas (Apple, Microsoft, Kenwood) cuyo uso depende de sus dueños.

## Referencia de formatos NMEA 2000: CANboat

Los PGN que emite la salida NMEA 2000 se contrastan con la base de datos de **[CANboat](https://canboat.github.io/canboat/)** (Apache-2.0), release fijada **v9.2.0**: `tools/canboat/run.sh` baja `canboat.json` y decodifica con él las tramas de `server/conectividad/nmea2000.ts` (129025, 129026, 126992, 130306, 130314, 130316, 129283, 129284, 129802). La CI lo ejecuta en cada subida.
