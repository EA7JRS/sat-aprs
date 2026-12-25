# Manual de uso de S.A.T.-APRS+

© 2026 Manuel - EA7JRS · versión de la consola: **v1.59.0**

Las normas y reglamentos que contempla la consola están en [NORMAS.md](NORMAS.md). Este manual explica qué hace cada pantalla de la consola, cómo se usa y qué hace falta tener en marcha en el equipo para que muestre datos. La instalación está en el [README](../README.md#️-guía-de-instalación-desde-cero) y el funcionamiento interno en [ARQUITECTURA.md](ARQUITECTURA.md).

## Índice

1. [Antes de empezar](#1-antes-de-empezar)
2. [Puesta en marcha paso a paso](#2-puesta-en-marcha-paso-a-paso)
3. [Inicio](#3-inicio)
4. [Avisos](#4-avisos)
5. [Estación](#5-estación)
6. [Mapa](#6-mapa)
7. [Radio](#7-radio)
8. [Sistema](#8-sistema)
9. [Consola de comandos: referencia](#9-consola-de-comandos-referencia)
10. [Casos de uso](#10-casos-de-uso)
11. [Solución de problemas](#11-solución-de-problemas)
12. [Servicios, puertos y archivos](#12-servicios-puertos-y-archivos)

---

## 1. Antes de empezar

### Una estación real

Lo que emite S.A.T.-APRS+ sale al aire y a la red APRS-IS mundial **con su indicativo**. La consola nunca transmite datos simulados o de prueba, pero lo real sí: un aviso, un mensaje, una baliza o el PTT del equipo. Por eso:

- **La emisión viene apagada.** Se activa en el archivo `.env` con `SAT_APRS_TX=on` y reiniciando el servicio. Mientras esté apagada, la consola funciona igual pero avisa de que «no sale al aire».
- **Sin un indicativo válido no se emite nada**, y sin el passcode correcto no se envía nada a APRS-IS.
- **Lo que transmite por radio pide confirmación**: el PTT del equipo (que además se suelta solo a los 3 minutos), la emergencia remota (EAI) y las sesiones de Winlink por radio.

### Administrador y visitantes

Cualquiera que abra la consola puede **ver** el estado de la estación. Para **cambiar** algo (ajustes, archivos `.conf`, mover el rotor, emitir, leer el correo) hace falta ser administrador:

- Con el botón **«Acceder»** y el token de `SAT_ADMIN_TOKEN` (en `.env`). El token se pide una vez por navegador.
- O, en la propia pantalla de la estación, con `SAT_TRUST_LOCALHOST=on`.

Sin ningún administrador configurado, la consola funciona en **modo demostración**: se puede tocar todo, pero no se guarda nada en disco.

Los mensajes APRS, el correo de Winlink y los detalles de las estaciones del grupo solo se muestran al administrador; a los visitantes, solo las cuentas.

### Moverse por la consola

- **Columna de la izquierda**, como la de la WebUI del rotor APRS LoRa+: cada grupo con su nombre y todas sus pantallas debajo. En el móvil, una fila con los grupos y las pantallas en pestañas.
  - **Inicio**.
  - **Avisos**: En vigor, Salud.
  - **Mapa**: Mapa, Tráfico, Boyas.
  - **Radio**: Principal, Tramas APRS, HF y propagación, NAVTEX e Inmarsat, Winlink.
  - **Estación**: Estación y meteo, Direwolf, aprx, WeeWX, WX3in1, APRS LoRa+.
  - **Ajustes**: Estación APRS (identidad, posición y baliza), Conectividad (todo lo que va por TCP / UDP) y Configuración (avisos, claves de servicios, sonido y archivos). Cada dato se cambia en un solo sitio.
  - **Sistema**: Equipo (estado y actualización), Pruebas y simulación.
- **Barra de estado** (arriba): indicativo y las alertas de la estación, como «Emisión desactivada», «APRS-IS sin sesión», «RF sin Direwolf», «Posición fija» u «Hora sin sincronizar». Cada una indica dónde se arregla.
- **Botones de la barra**, en el mismo orden que en Navtex, Wefax y el rotor: estación, pantalla completa, configuración (con un punto ámbar si hay una versión nueva) y **Aspecto**.
- **Aspecto**: Automático (sigue la salida y la puesta del sol, o un horario), Claro, Oscuro o **Nocturno**, con la paleta táctica en ámbar, rojo, verde o azul nocturno para operar de noche sin perder la visión nocturna; aparte, Emergencia. El modo «Sistema» ya no existe: quien lo tenía pasa a Automático.
- Todas las horas de radio van en **UTC**.

---

## 2. Puesta en marcha paso a paso

| Paso | Dónde | Qué |
| :--- | :--- | :--- |
| 1 | `.env` | `SAT_ADMIN_TOKEN` (o `SAT_TRUST_LOCALHOST=on`). Deje `SAT_APRS_TX=off` hasta el paso 8. |
| 2 | Ajustes → Estación APRS | Indicativo y SSID, passcode de APRS-IS, posición (GPS, coordenadas o locator), símbolo, PHG, comentario y ruta. |
| 3 | Ajustes → Configuración | Claves de API opcionales (AEMET, OpenWeatherMap…). Sin ellas la meteorología sale de Open-Meteo. |
| 4 | Avisos → En vigor | Abra un aviso y ajuste las **reglas** de su tipo: radio en km, nivel mínimo y cada cuánto se repite. |
| 5 | Equipo (fuera de la consola) | gpsd con el GPS, ntpsec, Direwolf con `KISSPORT 8001` y `LOGDIR /var/log/direwolf`, aprx con `rflog`. Compruebe en Estación → Direwolf y Estación → aprx que se ven en marcha. |
| 6 | Radio → Principal | Conecte lo que tenga: equipo (rigctld), rotor (rotctld o la caja APRS LoRa+ Rotor), cluster DX, cuenta de DAPNET, satélites favoritos y grupo ARTS. |
| 7 | Inicio | Revise que las fuentes responden y que la posición y la hora son las reales. |
| 8 | `.env` | Con todo comprobado, `SAT_APRS_TX=on` y reinicie el servicio (`sudo systemctl restart sat-aprs`). |

> Si ya emite la baliza con aprx o Direwolf con el mismo indicativo, deje apagada la baliza de la consola para no duplicarla.

---

## 3. Inicio

La portada responde de un vistazo a cuatro preguntas:

- **¿Pasa algo en mi zona?** Los avisos activos que cumplen sus reglas. «Ver todos» lleva a Avisos.
- **¿Cómo está la estación?** Posición (de gpsd o fija), hora (ntpsec), baliza y meteorología actual.
- **¿Qué se ha emitido?** Las últimas tramas que han salido.
- **¿Responden las fuentes?** El estado de cada fuente oficial: si contestó, cuándo, y el error si falló.

---

## 4. Avisos

### En vigor

Todos los avisos que ha recibido la cadena, separados en dos grupos:

- **Se difunden**: cumplen las reglas (dentro del radio, nivel suficiente, vigentes). Para cada uno se ve la trama del **objeto APRS** (en el lugar del suceso) y la del **boletín**, cuándo se emitió y cuándo se repetirá.
- **Fuera de tus reglas**: se muestran pero no se emiten, con el motivo (fuera del radio, gravedad inferior a la mínima, aviso caducado, aún no está próximo…).

Al abrir un aviso:

- **Reglas** del tipo de aviso, editables por el administrador. Valores de serie:

  | Tipo | Radio | Umbral | Otros |
  | :--- | :--- | :--- | :--- |
  | Meteorológicos (AEMET) | 25 km | nivel amarillo | se anuncia con 12 h de antelación; se repite cada 60 min |
  | Sismos (IGN) | 200 km | magnitud 4 | se repite cada 30 min |
  | Focos de calor (FIRMS) | 50 km | nivel naranja | — |
  | Clima espacial (NOAA) | — | escala R, S o G 2 | — |
  | Calidad del aire (CAMS) | — | nivel naranja | — |
  | Umbrales de la estación | en la estación | viento 20 kn, calor 35 °C, frío 5 °C, lluvia 10 mm/h | un aviso por tipo y día; se activa en Ajustes → Configuración → Claves API |
  | Pronóstico (WeatherAPI) | en la estación | sus avisos oficiales; viento 25 kn, helada 0 °C, lluvia 20 mm al día | hasta 3 días; necesita la clave de WeatherAPI |
  | MeteoAlarm | las zonas que se siguen | nivel amarillo | se repite cada 60 min; con AEMET activado no repite las zonas de España |
  | Ciclones tropicales (NHC) | 1000 km | nivel amarillo (depresión), naranja (tormenta), rojo (huracán) | se repite cada 3 h |
  | Radiactividad (EURDEP) | 100 km | 0,3 µSv/h (amarillo; ×3 naranja; ×10 rojo) | medidas de las últimas 12 h, sin validar |

  | Tsunamis (tsunami.gov) | 3000 km | nivel amarillo (vigilancia); aviso naranja, alerta rojo | mensajes de las últimas 24 h del PTWC y el NTWC; la categoría es la del centro de alerta |
  | NWS de EE. UU. | en la estación | nivel naranja | tornados, tormentas severas, huracanes…; solo cubre EE. UU. |
  | Sismos de fuera de España (EMSC) | por magnitud y distancia | nivel amarillo | M3,5 o más a menos de 15°, últimas 24 h; no repite los del IGN |
  | Peligro de incendio (EFFIS) | en la estación | nivel naranja (muy alto); alto amarillo, extremo rojo | índice FWI oficial de hoy y de los dos días siguientes |
  | Áreas quemadas (EFFIS) | 100 km | amarillo; naranja desde 500 ha, rojo desde 5000 ha | perímetros cartografiados en los últimos 10 días |
  | NASA EONET | 300 km | todo entra en amarillo | inundaciones, tormentas severas, volcanes, deslizamientos e incendios abiertos |

  MeteoAlarm, ciclones, radiactividad, EMSC, EFFIS, NWS y EONET vienen apagadas y se encienden en **Ajustes → Configuración → Claves API & Puertos → Más fuentes de avisos**:
  - **MeteoAlarm** (EUMETNET): avisos oficiales de los servicios meteorológicos europeos, sin clave. Su feed no trae el contorno de las zonas, así que se indica qué zonas sigue la estación: por su código EMMA_ID (`PT014`) o por una parte del nombre (`Algarve`). La pantalla muestra las zonas que han tenido aviso, para elegirlas con un toque. Útil cerca de la frontera (Portugal, Francia, Andorra) o si AEMET está apagado.
  - **Ciclones tropicales** del Centro Nacional de Huracanes de EE. UU. (`CurrentStorms.json`): clase, intensidad, presión y posición del último aviso; el objeto APRS va en el centro del ciclón.
  - **EMSC** (Centro Sismológico Euro-Mediterráneo, CC BY 4.0): sismos de Portugal, Marruecos, Argelia, Italia o el Atlántico, que el IGN no da. El nivel es el de la app Android, por magnitud y distancia: amarillo M4 a menos de 100 km, M5 a menos de 600 o M6 a menos de 2000; naranja M5 a menos de 300, M6 a menos de 1000 o M7,5 a menos de 3000; rojo M6 a menos de 300 o M7 a menos de 1000. Un sismo que ya figura en la lista del IGN (menos de 60 km, 90 s y 0,6 de magnitud de diferencia) no se repite.
  - **EFFIS** (Sistema Europeo de Información sobre Incendios Forestales, Copernicus; datos CC BY 4.0): el **peligro de incendio** es el índice FWI oficial en el punto de la estación, con las clases de EFFIS (muy bajo, bajo, moderado, alto, muy alto, extremo); la pantalla muestra el valor de los tres días. Es la capa de peligro de incendios del mapa de la Red de Alerta Nacional de Protección Civil, tomada de la fuente europea. Si EFFIS no tiene datos de un día, se dice «sin datos»: no se toma por «sin peligro». Las **áreas quemadas** son los perímetros que EFFIS cartografía por satélite, con sus hectáreas; el objeto APRS va en el centro del perímetro.
  - **NWS** y **NASA EONET** son las fuentes de tornados y de sucesos naturales de la app Android APRS LoRa+, con el mismo lector. El NWS da los avisos en vigor para el punto de la estación y solo cubre Estados Unidos: en España la fuente responde «fuera de cobertura» y no hay avisos. EONET es mundial pero no da gravedad.
  - **Radiactividad ambiental**: la última tasa de dosis gamma de las sondas de EURDEP (entre ellas, las de la REA del CSN), de los datos abiertos que publica la BfS alemana. La tabla de la pantalla da las cinco sondas más cercanas; la más cercana alimenta también la regla «Radiación» de las notificaciones. Son medidas sin validar: revise las condiciones de uso de EURDEP antes de difundir más allá de la estación.

- **«Emitir ahora»** pone el aviso en la cola de emisión sin esperar a la repetición. Con la emisión apagada se registra, pero no sale.

Los sismos tienen además su tabla con fecha, magnitud, profundidad, lugar y distancia.

### Salud

Temperaturas y salud, solo con datos reales: los avisos de temperatura en vigor de la cadena de Avisos, las máximas y mínimas previstas en la posición de la estación (Open-Meteo) y el acceso a los dos paneles oficiales, el **índice Kairós** del Instituto de Salud Carlos III (riesgo de mortalidad atribuible a temperaturas extremas, tres niveles, a seis días) y **Meteosalud** del Ministerio de Sanidad. Ninguno de los dos publica sus datos en un formato legible por la consola, así que sus niveles no se muestran ni se difunden. Es de consulta; no emite nada.

---

## 5. Estación

### Estación y meteo

La observación actual (temperatura, viento, humedad, presión y lluvia). La consola indica la **fuente**: OpenWeatherMap o AEMET (observaciones, con clave) u Open-Meteo (modelo, sin clave). Si ninguna responde, lo dice y no muestra nada; nunca hay datos inventados. Debajo, los **medidores de calidad del aire** más cercanos (Sensor.Community).

### Perfil

El perfil APRS de la estación:

| Campo | Notas |
| :--- | :--- |
| Titular, indicativo y SSID | La consola valida el indicativo. |
| Passcode de APRS-IS | Avisa si no corresponde al indicativo. |
| Ruta | Debajo del campo sale lo que pide: los saltos, o por qué no funciona (`RELAY`, `WIDE` o `TRACE` del paradigma antiguo, `WIDE2` sin saltos, `WIDE1-2`, elementos de APRS-IS). En ámbar, lo que carga la red: `WIDE3-3` o más de 3 saltos. Es la misma regla que en la app, el iGate y `wx3cfg`. |
| Posición | Del GPS (gpsd) o fija: por coordenadas, por locator Maidenhead o con el botón flotante «Posición fija desde este dispositivo». Con el GPS en fijo, manda el GPS. |
| Símbolo, PHG y comentario | Lo que verán las demás estaciones. |
| Ruta | De serie `WIDE1-1,WIDE2-1`. |
| Baliza de posición | Apagada de serie, con su intervalo. En el perfil técnico, más abajo: SmartBeaconing, rutas y Mic-E. |
| Parte meteorológico por APRS | De dónde salen los datos: estación propia (base de datos de WeeWX o `wxnow.txt`) o Internet. |

### WeeWX

Lo que da WeeWX de verdad, leído de su configuración (`weewx.conf`) y de su base de datos (SQLite, en solo lectura con `sqlite3`):

- **Estado**: el servicio, si la base de datos se lee y cuándo fue la última lectura, y si el parte meteorológico por APRS está activo y con qué datos.
- **Lectura actual**: temperatura, humedad, presión con su tendencia de 3 h, viento y dirección, y lluvia de la última hora. Debajo de cada valor, los extremos de las últimas 24 h.
- **Gráficas de 24 h**: temperatura, presión, humedad y viento medio, con medias por hora. Al pasar el dedo o el ratón se lee cada hora.
- **Configuración**: tipo de estación, ubicación, intervalo de archivo y base de datos. Desde aquí se puede «Leer de nuevo», «Ver registro» y «Reiniciar servicio».

La base de datos que se lee es la de Ajustes → Estación APRS → «Parte meteorológico por APRS» (de serie `/var/lib/weewx/weewx.sdb`), o si no la de `weewx.conf`. Hace falta la orden `sqlite3` (`sudo apt install sqlite3`) y que el usuario de la consola pueda leer el archivo. Si no se puede, la pantalla dice por qué y no muestra gráficas.

---

## 6. Mapa

### Mapa

Un mapa base (OpenStreetMap) con capas que se encienden y apagan; la elección se recuerda en el navegador:

| Capa | Qué muestra | De dónde |
| :--- | :--- | :--- |
| Estación | Su posición | gpsd o la posición fija |
| Avisos | Sismos y zonas de aviso de AEMET; los que se difunden, resaltados | La cadena de avisos |
| APRS | Estaciones oídas por radio y por APRS-IS, cada una con su símbolo APRS (el juego de aprs.fi) y un aro que dice por dónde llegó: verde por radio, violeta por APRS-IS; redondo la estación, cuadrado el objeto o ítem. El globo da el nombre del símbolo (tabla de WB2OSZ) | Direwolf (KISS) y APRS-IS |
| AIS | Barcos con el color de su tipo: carga seca, petroleros y tanques, pasaje, pesca, servicio, recreo, offshore, militar y sin tipo. Cada tipo se enciende y se apaga aparte | AIS-catcher o rtl_ais por UDP 10110 (o un servidor TCP) |
| ADS-B | Aeronaves | readsb o dump1090, puerto SBS 30003 |
| Tráfico | Incidencias de la DGT | DGT (DATEX II) |

**Nada de lo que aparece en el mapa se retransmite.** Sin Internet se siguen viendo las capas, pero no el fondo.

### Tráfico

Las incidencias de la DGT en lista, con filtros por tipo, nivel (verde, amarillo, rojo, negro), distancia y rumbo desde la estación.

### Boyas

Las boyas y estaciones costeras más cercanas de la NOAA (NDBC), con su distancia: ola, viento, presión, temperatura del aire y del agua, y la hora de la observación.

---

## 7. Radio

### 7.1 Principal

La estación de radio en una pantalla. Cada panel dice qué le falta si no está configurado; los ajustes los cambia el administrador desde el propio panel.

#### Equipo (CAT)

Con **Hamlib** (`rigctld`, de serie en `127.0.0.1:4532`) maneja cualquier equipo que Hamlib soporte. Si su equipo necesita un Hamlib más reciente que el de Debian, el README explica cómo compilar el de GitHub en `/usr/local` (Instalación → «Hamlib más reciente desde GitHub»).

- Muestra la frecuencia, el modo, el VFO y el **S-meter** con la escala de colores IARU de los demás equipos APRS LoRa+.
- Permite sintonizar, cambiar de modo y de VFO, y emitir con el **PTT**. El PTT pide confirmación y se suelta solo a los 3 minutos.

Para arrancar `rigctld` con su equipo, por ejemplo un IC-7300 por USB:
```
rigctld -m 3073 -r /dev/ttyUSB0 -s 115200 -t 4532
```
(`rigctl -l` lista los modelos.)

#### Rotor

Dos formas de conectarlo:

- **rotctld** de Hamlib (de serie en el puerto 4533).
- La **caja APRS LoRa+ Rotor** por TCP 4534, con su PIN.

La **esfera** muestra el acimut, el objetivo, la proa (si la estación se mueve) y la elevación. Hay botones para ir a un acimut, parar y aparcar.

Con la **caja APRS LoRa+ Rotor** (5.5.1 o posterior), debajo de la esfera aparecen, cuando la caja los da, estos indicadores: el **driver / antena** que mueve la caja —«Motores paso a paso», «Hamlib (rotctld)» (así entra la antena **Sea Tel**, por un `rotctld` local) o «rotctld remoto»; el nombre que usted ponga a la caja sale aparte, junto al destino—, **GPS fijo (parado) / en vivo** —la caja tiene GPS propio (gpsd o un u-blox local) y, con el equipo parado, congela la posición para que el apuntado no baile con el baile del fix— y **Actitud** —escora / cabeceo / giro del mástil cuando la caja compensa la plataforma móvil o el mástil girado por el viento—. Son solo informativos; esa lógica (apuntado, nivelación, antena) corre en el firmware del rotor y se maneja desde su propia WebUI.

Si la caja maneja además una radio o un receptor SDR (su CAT; caja 5.5.5), el bloque **Radio de la caja** enseña el equipo, la frecuencia y el modo. Con SDRconnect dice si el receptor está en marcha, la relación señal / ruido y, parado, qué programa puede tener el SDRplay; y deja elegir la **toma de antena** y el **paso de ganancia de RF** (solo el administrador). Escuchar, el descodificador y las balizas se usan en la página de la propia caja.

**Seguimiento**: el rotor sigue a un objetivo y se resitúa cada vez que cambia 2° o más. Objetivos posibles:
- una estación APRS;
- un barco (AIS), por MMSI o nombre;
- una aeronave (ADS-B);
- la última estación oída por radio;
- un punto;
- el Sol o la Luna;
- un satélite.

Si el objetivo deja de oírse, su posición se **estima** por su último rumbo y velocidad durante 5 minutos como máximo. Se marca con `~`.

**Estación en movimiento** (SUV, velero): active «el rotor va en un vehículo o barco». La posición sale del GPS y el acimut verdadero se convierte en ángulo respecto a la proa con el rumbo del GPS. El rumbo solo se toma en marcha (3 km/h o más); parado se conserva el último, y hasta tener uno el seguimiento espera.

#### Satélites

- **Actualizar TLE** descarga los elementos orbitales y los transmisores, igual que el resto del ecosistema APRS LoRa+ (CelesTrak + SatNOGS).
- **Favoritos** (de serie la ISS): dónde están ahora, su próximo paso (sale → máximo → se pone) y si es visible.
- Para cada transmisor: subida, bajada y modo. Desde ahí se puede **Sintonizar**, **Seguir con el rotor** o **Seguir Doppler**:
  - El equipo se resintoniza solo durante el paso: bajada a f·(1 − v/c) y, si tiene subida distinta y el equipo acepta split, subida a f·(1 + v/c).
  - Solo se reenvía la frecuencia cuando el cambio pasa de 1 kHz en FM o de 50 Hz en los demás modos.
  - Termina al ponerse el satélite o si usted mueve el dial.

#### Cluster DX

Cliente telnet de un nodo DX (DXSpider, AR-Cluster…; de serie el puerto 7300).

- Cada spot llega con **país, rumbo y distancia** (tabla `cty.dat`) y su banda.
- Al tocar la frecuencia de un spot se puede sintonizar el equipo y girar el rotor, según se elija.
- Las órdenes del nodo se escriben en la línea del panel, por ejemplo `sh/dx 10 on 20m`.

#### Grupo de estaciones (ARTS)

Vigila hasta **5 indicativos**, como el tracker APRS LoRa+. Con SSID solo vale ese; sin SSID, cualquiera.

- **En alcance**: se ha oído **por radio** dentro del plazo (10 min de serie) y, si hay distancia máxima, más cerca. Lo oído solo por APRS-IS se anota aparte: no es estar en alcance.
- **Sondeo** opcional (60 a 3600 s): envía «ping» a quien lleva ese tiempo sin oírse; los trackers APRS LoRa+ responden «pong».
- El **radar** sitúa a cada miembro por rumbo y distancia.
- **Emergencia remota (EAI)**: activa la emergencia en un tracker del grupo que la tenga habilitada con un código de 4 a 10 letras o cifras. Se envía el mensaje `EAI <código>` y el tracker contesta `EAI ON …`; para pararla, `EAI STOP <código>`. Pide confirmación.

#### Mensajería

- **APRS**: mensajes con acuse (67 caracteres). Se reintentan a los 30, 60, 120 y 240 s si no llega el acuse. Se responde desde el propio mensaje, y también se pueden enviar boletines `BLNn`.
- **DAPNET** (buscapersonas): con su cuenta de hampager.de, mensajes de 80 caracteres al grupo de transmisores (de serie `ea-all`), normales o de emergencia.

#### Consola de comandos

Todo lo anterior también se puede escribir como «módulo orden argumentos». Tiene historial con ↑ ↓, botones de módulo y la referencia de órdenes, que al tocarlas se copian en la línea. Vea la [referencia completa](#9-consola-de-comandos-referencia).

### 7.2 Direwolf

Lo que da Direwolf de verdad:
- **Estado** del servicio, de la conexión KISS (puerto 8001) y del canal.
- **Tráfico** por minuto de la última hora, recibidas y emitidas.
- **Tramas en directo**, explicadas en castellano («posición de EA7XXX-9 a 12 km», «mensaje para…»), con el digipeater por el que llegaron.
- **Nivel de audio** de cada estación recibida, para ajustar el volumen de la radio. Lo ideal es entre 30 y 70; fuera de ese margen se marca.
- La **configuración** leída de `direwolf.conf`, «Ver registro», «Reiniciar servicio» y **«Emitir baliza de prueba»**, que sí sale al aire si la emisión está activada.

El nivel de audio y los bits corregidos salen del registro CSV de Direwolf: hace falta `LOGDIR /var/log/direwolf` en `direwolf.conf`. Sin él, la pantalla explica cómo activarlo.

### 7.3 HF y propagación

- **Bandas ahora**: qué bandas abren para enlace local y regional (NVIS, 0-400 km) y para larga distancia (3000 km).
- **Ionosfera medida**: la ionosonda más cercana, con foF2, MUF y su antigüedad.
- **Sol y campo magnético**: índices SFI, Kp y escalas de la NOAA.
- **KiwiSDR: onda corta por la red**. Un KiwiSDR es un receptor de 0 a 30 MHz que se usa por la red (el suyo o el de otra persona). Escriba su nombre o dirección, el puerto (8073) y la contraseña si la pide; solo el administrador puede cambiarlo. Con él la consola hace dos cosas, cada una en un canal del KiwiSDR y de continuo:
  - **APRS de onda corta** (300 baudios): el sonido del KiwiSDR va a un segundo Direwolf que solo escucha (no tiene PTT ni salida de sonido) y sus tramas entran en Tramas y Estaciones como las de radio. No se contestan ni se repiten. De serie, 10 147,6 kHz en banda lateral superior (30 m); en 20 m, 14 105 kHz en la inferior. Hace falta `direwolf` instalado, el mismo de VHF.
  - **Balizas NCDXF / IARU**: dieciocho balizas emiten por turno, diez segundos cada una, en 14 100, 18 110, 21 150, 24 930 y 28 200 kHz. La consola mide el nivel en la ranura de cada una y cuánto sobresale del ruido de la banda; una vuelta a las cinco bandas tarda 15 minutos. La baliza se reconoce por la hora, no por su indicativo: otra señal en la frecuencia cuenta como si fuera ella, y el reloj del equipo debe ir en hora. Es lo que llega ahora al KiwiSDR; VOACAP da la mediana del mes.
  - Lo que se mide es lo que llega **donde está el KiwiSDR**, no a la consola: el panel enseña la posición que declara. Con un KiwiSDR público, pida permiso a su dueño: los públicos limitan el tiempo de cada visitante. Si está lleno o corta, se reintenta al minuto. Un KiwiSDR no recibe el APRS de VHF ni las balizas de 433 MHz.
- **Circuito de onda corta (VOACAP)**: predicción de una estación (posición o localizador) hasta aquí, en una frecuencia o en todas las bandas de HF: porcentaje de días del mes en que llega ahora, horas buenas y las 24 horas. Con VOACAP instalado en este equipo (`sudo sh tools/instalar-voacap.sh`; opcional, necesita Internet solo al instalar) lo calcula la propia consola, hasta su posición. Sin él, se lo pide a Wefax (EA7JRS/Wefax) si su dirección está en *Marítimo > NAVTEX*, y entonces va hasta el receptor de Wefax. Es la mediana del mes: no ve la tormenta ni el apagón de hoy. El número de manchas solares lo toma solo: la media de los cerca de 30 días de índices solares de la NOAA que la consola ya descarga. Se puede fijar otro a mano en *Marítimo > NAVTEX*. Debajo, las últimas cartas de radiofacsímil recibidas, con enlace.
- **Detalle**: viento solar y previsión a 3 días. Si falta alguna fuente, se dice cuál y no se rellena con cifras supuestas.

### 7.4 aprx

Lo que da aprx de verdad, a partir de `aprx.conf` y de su **registro de radio** (`rflog`):

- Estado del servicio, de la **pasarela a APRS-IS** (si pasa tramas o las pierde por falta de conexión), del digipeater y de las interfaces.
- Cifras de la última hora: recibidas, pasadas a APRS-IS, descartadas (duplicadas o no válidas) y repetidas.
- Tráfico por minuto y cifras por interfaz.
- Registro en directo con el resultado de cada trama: a APRS-IS, sin APRS-IS, rechazada, repetida, baliza o de APRS-IS.

Sin `rflog /var/log/aprx/aprx-rf.log` dentro de `<logging>`, la pantalla lo explica y no muestra cifras. aprx se instala desde el fork [EA7JRS/aprx](https://github.com/EA7JRS/aprx) con `sudo sh tools/instalar-aprx.sh`.

### 7.5 WX3in1

El **Microsat WX3in1 Plus 2.0** de la estación (firmware v1.13), si lo hay. Se ajusta en la propia pantalla (Ajustes, administrador): dirección del equipo, usuario y contraseña de telnet, mensajes de depuración que se le piden y los datos de su servidor APRS-IS simple.

- **Sesión telnet** que se mantiene abierta: `print version`, `print stats`, `print voltage` y `print rfheard` cada minuto (30 a 600 s), y los mensajes de depuración que se elijan (`debug rf on`, `debug digi on`, `debug aprsis on`...). Si alguien entra a mano por telnet a la vez, el equipo puede cerrar una de las dos sesiones.
- Cifras: recibidas y repetidas por minuto (se cuentan los mensajes «(RF)» y «(DIGI)» del equipo desde que se abrió la sesión), eficiencia de decodificación si `print stats` la da y tensión de alimentación. Estaciones oídas, estadísticas del equipo y registro filtrable. El administrador puede ver las respuestas del equipo tal cual: el formato de `print stats` y `print rfheard` no está documentado y la consola lo enseña sin interpretar lo que no reconoce.
- **Configuración (wx3cfg)**: se carga el `.cfg` guardado con el Configurador oficial («Save to file»). La consola lo comprueba con `tools/wx3cfg.py` (del repositorio [EA7JRS/wx3in1](https://github.com/EA7JRS/wx3in1); necesita `python3`) con las mismas reglas que el Configurador v1.13 y buenas prácticas APRS (desde la 1.2.0, también las rutas de balizas, meteorología, telemetría y APRS-IS → RF, y los filtros de APRS-IS sin límite de distancia), y da una copia corregida para cargarla en el equipo por USB. Calculadora de passcode APRS-IS. La configuración del equipo no se puede cambiar desde la consola.
- **Reparto de funciones**: qué hacen Direwolf, aprx y el WX3in1 (digipetidor, iGate, APRS-IS a radio, balizas, parte meteorológico, avisos), según `direwolf.conf`, `aprx.conf` y el `.cfg`, y dónde se pisan si trabajan en la misma frecuencia. Con dos digipetidores, «Digi solo en el WX3in1» comenta las líneas `DIGIPEAT` de `direwolf.conf` (copia en `direwolf.conf.antes-wx3in1`) y reinicia Direwolf; «Digi solo en Direwolf» descarga el `.cfg` del equipo sin digipetidor.
- **Vía de emisión de respaldo** (desactivada de serie): si Direwolf no acepta un aviso **urgente** (servicio parado o sin conexión KISS), sale por el servidor APRS-IS simple del WX3in1 y su emisora. Si Direwolf lo acepta pero su radio falla, la consola no lo puede saber. Con la emisión desactivada (`SAT_APRS_TX`) no sale nada. «Probar con un paquete» emite un estado de prueba.
- **Estadísticas por HTTP** (*Statistics upload* del equipo): en su Configurador, servidor = la dirección de la consola, puerto = el de la consola (3000) y ruta `wx3in1/estadisticas`. Solo se aceptan del propio equipo (o de la red local si su dirección es un nombre). Se guardan tal cual las 20 últimas.

### 7.6 APRS LoRa+

Los trackers **APRS LoRa+** de la estación (hasta 4), enlazados por su TNC KISS sobre WiFi. En la WebUI del tracker hay que activar «KISS over WiFi» (Connectivity) y escribir la WiFi (Administration › Firmware update); conviene limitar «Allowed addresses» a la dirección de la consola, porque KISS no pide contraseña. Después, en Ajustes (administrador), se escribe la dirección de cada tracker, separadas por comas (`192.168.1.60, aprs-lora-plus.local`; con `:puerto` si no es el 8001).

- **Enlace KISS** que se mantiene abierto (reintenta cada 20 s). Lo que el tracker oye por LoRa entra en Tramas, Estaciones, el mapa y la mensajería como cualquier trama de radio. El tracker admite 3 clientes KISS a la vez.
- **Estado**: indicativo, versión, modo, frecuencia y parámetros LoRa, batería, SmartBeacon, digipetidor y ruta, leídos de `http://<tracker>/api/status`. Lo da el firmware posterior a la 5.4.7; con uno anterior la tarjeta lo dice y solo hay enlace KISS.
- **Comprobación**: errores y avisos de la configuración del tracker que se ven desde fuera (NOCALL, canal fuera del plan de la IARU, ruta que no funciona o de más de dos saltos, digipetidor en una estación móvil, dos enlaces KISS). La comprobación completa y las correcciones están en la WebUI del tracker (Config check).
- Cifras de la última hora: oídas por LoRa, emitidas por los trackers, pasadas a APRS-IS y **ocupación del canal**, estimada con el tiempo en el aire de cada trama oída (a SF12 y 125 kHz, una trama de 60 bytes ocupa unos 2,6 s).
- **Reparto de funciones** con una columna para LoRa. Los trackers trabajan en otra banda (433,775 MHz), así que su digipetidor no choca con los de VHF; se avisa de la misma baliza desde la consola y el tracker y de dos trackers con el mismo indicativo.
- **Avisos urgentes por LoRa** (desactivado de serie): «Si no sale por VHF, emitir por LoRa» o «Emitir siempre por las dos bandas». Salen por el primer tracker enlazado en modo APRS LoRa, con la ruta de Ajustes (`WIDE1-1`). Con la emisión desactivada (`SAT_APRS_TX`) no sale nada.
- **Pasar a APRS-IS lo que oyen los trackers** (desactivado de serie): iGate de solo recepción por el servidor APRS-IS de la estación.

### 7.7 Tramas APRS

Todo lo que entra y sale, en una lista:

- **Estado**: radio (KISS de Direwolf), APRS-IS y emisión. Cifras de la última hora por radio, por APRS-IS y emitidas.
- **En directo**: las últimas tramas, filtradas por vía (radio, APRS-IS, emitidas), por tipo y por indicativo o texto.
  - Cada trama se explica en castellano: posición a tantos km y rumbo, mensaje para…, boletín, objeto, Mic-E, meteorología, telemetría, estado…
  - Las emitidas dicen por dónde salieron o **por qué no salieron** (emisión desactivada, sin indicativo válido…).
  - Aquí están las 500 últimas, también tras un reinicio.
- **Historial**: todas las tramas guardadas en disco (7 días, ajustable), con búsqueda por indicativo o texto, por días y por vía. Muestra las 300 más recientes que cumplen el filtro; el administrador las exporta a CSV (hasta 5000).
- **Analizador**: al tocar una trama, o al pegar una a mano, la descompone en sus campos (origen, ruta, por dónde llegó, posición, rumbo y velocidad, PHG, altitud, texto y número de mensaje, telemetría…) y avisa de lo que no cumple: un indicativo no válido, una ruta mala, un texto de más de 67 caracteres… **Solo analiza: no emite nada.**

Los mensajes se envían desde Radio → Principal → Mensajería. Cuando llega un mensaje para la estación, sale un aviso en pantalla; su botón «Responder» lo envía de verdad por la mensajería, con acuse y reintentos.

### 7.8 Winlink

El correo por radio que lleva **Pat**, a través de su API HTTP (`pat http`, de serie en `http://127.0.0.1:8080`):

- **Estado**: servicio, si Pat contesta (con su indicativo y locator), si hay enlace y con quién, y las cuentas del buzón.
- **Buzón**: entrada, salida y enviados. Al abrir un mensaje se marca como leído en Pat. Desde ahí se puede **Responder** (con cita) o **Redactar** uno nuevo. Lo redactado queda en la **bandeja de salida**: no se transmite hasta la próxima sesión.
- **Sesión**: con los **alias de conexión** de Pat o una URL (`ax25:///EA7XXX-10`, `varafm:///…`, `ardop:///…`, `telnet`).
  - Pide confirmación y avisa si va a transmitir por radio.
  - Al terminar muestra cuántos mensajes llegaron o por qué falló.
  - La sesión se puede cortar.
- **Pasarelas RMS** por modo y banda, con distancia, rumbo, frecuencia y predicción, de la lista que Pat descarga de winlink.org.
- **Ajustes**: la dirección de la API de Pat y el nombre de su servicio. El paquete de Debian lo instala como `pat@<usuario>`; si no coincide, la pantalla dice «Fuera de systemd».

El indicativo, la contraseña de Winlink y los alias se configuran en Pat (su `config.json` o su propia web).

### 7.9 NAVTEX e Inmarsat

Radioavisos náuticos recibidos con un SDR propio. Los dos receptores vienen apagados y se encienden en esta misma pantalla (con la sesión de administrador).

**NAVTEX** (518 y 490 kHz a la vez, o 4209,5 kHz en onda corta). El receptor es el programa [Navtex](https://github.com/EA7JRS/Navtex) (GPL-3.0-or-later), con un SDRplay o un RTL-SDR. Puede estar en este mismo equipo o en otro de la red; la consola habla con él por su API.

*En este equipo:*

1. `sudo sh tools/instalar-navtex.sh`. Descarga y compila Navtex en `/usr/local/src/Navtex`, instala sus servicios (`navtex-web` y dos receptores), elige un puerto libre para su interfaz (8081 en adelante; solo para este equipo, salvo con `--red`) y enciende NAVTEX en la consola con esa dirección. Si estaba la cadena antigua (`sat-navtex`), la retira. Repetirlo actualiza Navtex.
2. Para un SDRplay hace falta la API del fabricante ([sdrplay.com/api](https://www.sdrplay.com/api/)) instalada antes; sin ella, Navtex se compila solo con RTL-SDR.
3. En **Receptores**, elija equipo y banda de cada receptor.

*En otro equipo de la red* (por ejemplo, un NUC dedicado a SDR):

1. En ese equipo, instale Navtex y sus servicios como dice su README (`sudo sh tools/instalar-servicios.sh`) y abra el puerto de su interfaz (8080) a la red local.
2. En esta pantalla, en **Entradas**, encienda NAVTEX y escriba su dirección, por ejemplo `http://sdr.local:8080`.

Qué versión de Navtex hace falta para cada cosa:

| En la consola | Navtex |
| :--- | :--- |
| Mensajes, estado y ajustes de los receptores, estaciones, posición compartida | 1.1.0 |
| Exportar, repeticiones, calidad de la recepción y turno; conservación y salida `NRX` | 1.2.0 |
| Alarma de búsqueda y salvamento; forma de la sentencia `NRX` | 1.3.0 |
| Conservar siempre | 1.5.0 |
| Gestión de alertas del puente (`ALF`, `ALC`, `HBT`, `ACN`) | 1.7.0 |
| KiwiSDR como receptor | 1.8.0 |
| Muestreo del RTL-SDR (1 008 000 muestras/s con filtro, o las 252 000 de antes) | 1.10.0 |
| Ganancia de RF y de FI del SDRplay; aviso de qué programa puede tener el equipo | 1.11.0 |

Con un Navtex más antiguo lo demás sigue funcionando. La versión instalada sale en la tarjeta de estado de NAVTEX. La interfaz propia de Navtex está en español e inglés; la consola, de momento, solo en español.

La pantalla tiene cuatro vistas:

- **NAVTEX**: los mensajes recibidos, por tema. Los de los temas A, B, D y L de las estaciones que se siguen pasan a Avisos. Al abrir uno se ve cuántos caracteres llegaron mal y si llegó fuera del turno de su letra, y se puede **borrar**. Debajo de la lista: **guardar todos** en un archivo de texto o CSV, y **borrar todos**.
- **Estaciones**: las próximas emisiones de las estaciones que se siguen y la tabla de estaciones de cada frecuencia, ordenada por distancia a la posición de la consola, con el alcance que declara cada una y su próxima hora. Con «Se sigue / No» se elige de qué letras pasan los avisos; «Seguir solo las que quedan en alcance» lo hace de una vez. La letra vale para las tres frecuencias y para todas las estaciones que la comparten. Los datos son la Tabla 4 de la UIT (2017) y, para 4209,5 kHz, la lista de Wikipedia: tómelos como referencia, no como horario oficial.
- **Receptores**: estado y ajustes de los dos receptores de Navtex (equipo —SDRplay, RTL-SDR o un KiwiSDR de la red, con su dirección, puerto y contraseña—, banda, horario de onda corta, toma de antena, número de serie, muestreo y muestreo directo del RTL-SDR, ganancia, ganancia de RF y de FI del SDRplay, corrección y alimentación de la antena), y debajo la conservación de los mensajes y la salida NMEA 0183 del receptor (destino UDP, puerto TCP y forma de la sentencia `NRX`). Cada cambio se guarda al momento y el receptor lo aplica solo en unos segundos. Solo con la sesión de administrador.
- **Inmarsat-C**: ver más abajo.

**Qué pasa con los mensajes.**

- *Se guardan* en dos sitios: en el receptor (72 horas desde la última vez que se oyen, ampliable hasta un año en Receptores) y en la consola (los últimos 300).
- *Repeticiones.* Una estación repite cada cuatro horas lo que sigue en vigor. El receptor no lo guarda otra vez (como manda la norma: OMI MSC.508(105)), pero avisa de que lo ha vuelto a oír, y la consola mantiene vigente el aviso mientras siga oyéndose.
- *Calidad.* Una recepción se da por buena con menos de un 4 % de caracteres erróneos. Si llega una copia mejor, sustituye a la peor.
- *Conservar siempre* marca un mensaje para que no se borre al cumplir el plazo, ni en la consola ni en el receptor (OMI MSC.508(105), 6.1.2). Hasta 50. Solo con la sesión de administrador.
- *Borrar.* Los mensajes no se pueden borrar a mano, ni en la consola ni en el receptor (OMI MSC.508(105), 6.1.1): salen solos al cumplir su plazo. Hasta la v1.50.0 había botones para ello.
- *Gestión de alertas del puente.* En Receptores, la salida NMEA 0183 del receptor puede sacar además la alerta de salvamento con las sentencias `ALF`, `ALC` y `HBT` y aceptar `ACN` (Navtex 1.7.0; apagada de serie).
- *Alarma de búsqueda y salvamento.* Un mensaje del tema D da en el receptor una alarma que solo se apaga a mano (OMI MSC.508(105); IEC 61097-6). La pantalla la enseña arriba, en rojo, con el botón «Reconocer la alarma» (administrador). Aparte, el mensaje salta como aviso rojo en Avisos, como antes.
- *NMEA 0183.* El receptor puede mandar cada mensaje nuevo, entero, en sentencias `NRX` por UDP o por un servidor TCP (Receptores → Conservación y salida NMEA 0183), en la forma de Furuno (la de la app y el plotter APRS LoRa+) o en la de la norma IEC 61097-6, y la alarma en la sentencia `ALR`.
- *NMEA 2000.* No existe un mensaje de NMEA 2000 para NAVTEX. Hay dos salidas, las dos con el PGN 129802 (mensaje de seguridad AIS, que los plotters muestran): los **avisos** que saltan (título corto; opción «Avisos de emergencia» de Conectividad → NMEA 2000) y, si se pide, el **texto entero** de cada mensaje nuevo de las estaciones que se siguen, por partes numeradas (`NAVTEX GA12 2/7 …`), una cada dos segundos (opción «NAVTEX: texto entero», apagada de serie: en algunos plotters cada parte abre una ventana). Va solo por el bus: no se emite nada por radio, así que no interviene en el reparto de tiempos (TDMA) del AIS.

**Posición.** Si el receptor tiene su propio GPS, usa esa. Si no, la consola le da la de la estación (se puede quitar en Entradas, «Dar al receptor la posición…»).

**Mapa.** La capa «Estaciones NAVTEX» (apagada de serie) pinta las estaciones activas: rombo relleno si queda en alcance, hueco si no. Los avisos NAVTEX que traen posición salen en la capa de Avisos.

> **Si venía de la v1.46 o anterior con el descodificador en el propio equipo** (`tools/navtex`, servicio `sat-navtex`, archivo `/var/lib/sat-aprs/navtex.txt`): esa cadena se ha retirado. Ejecute `sudo sh tools/instalar-navtex.sh`, que la desinstala y deja Navtex en su lugar. Hasta entonces, NAVTEX dirá «falta la dirección del receptor».

La consola le pregunta cada minuto por los mensajes nuevos. El estado dice si contesta, con qué equipo recibe y si le están llegando muestras.

La consola lee el archivo según crece y separa los mensajes `ZCZC B1B2B3B4 … NNNN`: estación, tema y número, el grupo fecha-hora y la primera posición que aparezca en el texto. Si llega otra cabecera sin el `NNNN`, o pasan 15 minutos, el mensaje queda como «cortado». Los temas **A, B, D y L** (los que un receptor no puede rechazar) pasan a Avisos: D (salvamento) rojo, B (meteorológico) naranja, A y L (navegantes) amarillo; de serie se difunden desde naranja. Con posición, el objeto APRS va allí y cuenta el radio (400 km); sin posición, solo boletín.

**Inmarsat-C EGC** (SafetyNET, banda L):

- El descodificador es [InmarScope](https://github.com/SarahRoseLives/InmarScope) (GPL-3.0; RTL-SDR, SDRplay, Airspy…; necesita una antena de banda L hacia el satélite). En su salida de mensajes, active el envío por **UDP** a `127.0.0.1:5556` con formato **JSON** (5556 es su puerto de serie).
- La consola junta los trozos de un mismo mensaje y da su prioridad: **Socorro** rojo, **Urgencia** naranja, **Seguridad** amarillo y **Rutina** solo se muestra. Con posición en el texto, el objeto va allí y cuenta el radio (500 km).

Los mensajes de los dos receptores se guardan en el historial y valen 12 horas desde la última vez que se reciben. Radio, nivel mínimo y repetición se cambian desde el aviso, en Avisos.

---

## 8. Sistema

### Equipo

- **Estado del NUC**: CPU, temperatura, memoria y servicios de systemd.
- **GPS y hora**: fijo, satélites y dispositivo según gpsd, y el estado de ntpsec.
- **Enlaces de la estación**: cada enlace real de la consola con su estado, con qué está conectado y qué ha pasado por él:
  - APRS-IS y Direwolf (KISS);
  - gpsd;
  - AIS y ADS-B;
  - equipo (rigctld), rotor y cluster DX;
  - Pat y NMEA 2000.
- **Historial en disco** (`sat_historial.db`): cuántas tramas y entradas del registro guarda, desde cuándo y cuánto ocupa. El administrador cambia los días que se conservan (tramas 7 y registro 30, de serie) y exporta las dos cosas a CSV. Lo más antiguo se borra cada 6 horas.
- **Perfiles del operador, avisos sonoros y diario de systemd.**

### Configuración

Pestañas:

| Pestaña | Qué se ajusta |
| :--- | :--- |
| General & Identidad | Indicativo, passcode, posición de respaldo, radio de cobertura sísmica, servidor APRS-IS y modo eco |
| Direwolf TNC Módems | Tarjeta de sonido, módem, PTT, gpsd y puerto KISS; genera `direwolf.conf` sin `CBEACON` y con `LOGDIR` |
| WeeWX Weather Engine | Controlador, base de datos e intervalos de WeeWX |
| Claves API & Puertos | Claves de OpenWeatherMap, AEMET, IQAir y WeatherAPI; umbrales meteorológicos; más fuentes de avisos (MeteoAlarm, NHC, EURDEP) |
| Alertas e Inundación | Alarmas sonoras, tonos y silencio programado de guardia; color, sonido y zoom del aviso en pantalla para las tramas con `!EMERGENCY!`, `!PRIORITY!` o `!SPECIAL!` |
| Archivos .conf Debian | Ver, validar y editar `direwolf.conf`, `aprx.conf`, `weewx.conf`, el `config.json` de Pat y `axports` |
| Estación APRS | El mismo perfil que Ajustes → Estación APRS |

Las claves y contraseñas guardadas se muestran como `********` y no salen nunca de la consola.

### Conectividad

**Salida NMEA 2000** por SocketCAN (adaptador CAN a 250 kbit/s, interfaz `can0` de serie). El NUC reclama una dirección en el bus y envía los datos **propios** de la estación a un plotter (Garmin GPSMAP y otros):

| Dato | PGN |
| :--- | :--- |
| Posición, rumbo y velocidad del GPS | 129025, 129026 |
| Hora | 126992 |
| Viento, presión y temperatura | 130306, 130314, 130316 |
| Navegación, si hay objetivo o ruta | 129283, 129284 |
| Avisos de emergencia, como mensaje de seguridad AIS | 129802 |
| NAVTEX: texto entero de cada mensaje, por partes (apagado de serie) | 129802 |

Lo recibido por radio (AIS, ADS-B, APRS) **no** se reenvía al bus. Para levantar la interfaz:
```
sudo ip link set can0 up type can bitrate 250000
```

### Pruebas y simulación

Para ensayar sin emitir: el terminal de tramas, con su inyector de un sismo, una alerta de clima espacial o una trama APRS de prueba. Todo lo que entra por aquí se ve en pantalla pero **nunca se transmite**; en el registro aparece como `[NO EMITIDO: datos simulados o de prueba]`.

---

## 9. Consola de comandos: referencia

Formato: `módulo orden argumentos`. `help` lista los módulos y `help <módulo>` sus órdenes. Solo para el administrador; lo que mueve o emite respeta la política de emisión, y las órdenes marcadas con ⚠ piden confirmación.

Las frecuencias se escriben así: con decimales son MHz (`14.205`), un número menor de 1 000 000 son kHz (`14205`, `145825`) y uno mayor son Hz (`14205000`).

| Orden | Qué hace |
| :--- | :--- |
| **`cat`** · equipo por CAT (rigctld) | |
| `cat get` | Frecuencia, modo, VFO, PTT y S-meter |
| `cat f <frecuencia>` | Sintoniza |
| `cat m <modo>` | USB, LSB, CW, CWR, AM, FM, RTTY, PKTUSB… |
| `cat vfo a\|b` | Cambia de VFO |
| `cat ptt on\|off` | ⚠ Emite o suelta (se suelta solo a los 3 min) |
| **`rot`** · rotor | |
| `rot get` | Acimut, elevación, objetivo y seguimiento |
| `rot pos <az> [el]` | Va a ese acimut verdadero y elevación |
| `rot stop` · `rot park` | Para · aparca (también deja de seguir) |
| `rot follow aprs\|barco\|avion <id>` | Sigue a una estación, un barco (MMSI o nombre) o una aeronave |
| `rot follow sat <NORAD\|nombre>` | Sigue a un satélite |
| `rot follow sol\|luna\|ultima` | Sol, Luna o la última estación oída por radio |
| `rot unfollow` | Deja de seguir |
| **`dx`** · cluster DX | |
| `dx spots [n]` | Últimos spots con país, rumbo y distancia |
| `dx go <n>` | Sintoniza el equipo y gira el rotor al spot n |
| `dx <orden del nodo>` | Pasa la orden al nodo: `dx sh/dx 10 on 20m`, `dx sh/wwv`, `dx dx 14205 EA7XYZ 59` |
| **`aprs`** | |
| `aprs msg <indicativo> <texto>` | Mensaje con acuse (67 caracteres) |
| `aprs bln <n> <texto>` | Boletín BLNn |
| `aprs beacon` | Emite ahora la baliza de la estación |
| `aprs heard [n]` | Últimas estaciones oídas por radio |
| **`dapnet`** | |
| `dapnet send <ind[,ind]> <texto>` | Mensaje (80 caracteres) al grupo de transmisores |
| `dapnet emerg <ind[,ind]> <texto>` | Igual, con prioridad de emergencia |
| **`sat`** · satélites | |
| `sat list` | Favoritos: dónde están y su próximo paso |
| `sat next <NORAD\|nombre>` | Próximo paso |
| `sat tx <NORAD\|nombre>` | Sus transmisores, numerados |
| `sat doppler <NORAD\|nombre> [n]` | El equipo sigue el Doppler del transmisor n durante el paso |
| `sat doppler stop` | Deja de corregir |
| **`arts`** · grupo de estaciones | |
| `arts list` | Estado de cada miembro |
| `arts poll` | «ping» a todo el grupo |
| `arts add\|del <indicativo>` | Añade o quita un miembro (hasta 5) |
| `arts on\|off` | Enciende o apaga la vigilancia |
| **`eai`** · emergencia remota | |
| `eai <indicativo> <código>` | ⚠ Activa la emergencia en un tracker del grupo |
| `eai <indicativo> <código> stop` | La para |
| **`n2k`** · NMEA 2000 | |
| `n2k estado` | Bus, interfaz y dirección |
| `n2k on\|off` | Enciende o apaga la salida al bus |

Ejemplos:
```
sat doppler ISS 1
rot follow sat ISS
dx sh/dx 20 on 40m
dx go 3
aprs msg EA7XYZ-9 QRV en 145.500, 73
arts add EA7KZ-9
eai EA7KZ-9 MONTE24
```

---

## 10. Casos de uso

### Estación fija de alerta temprana para su comarca

1. Perfil con su indicativo, passcode y la posición de la estación.
2. En Avisos, abra un aviso de cada tipo y ajuste sus **reglas** a su comarca (por ejemplo 40 km para meteorología y 150 km para sismos) y el umbral.
3. Compruebe en Inicio que IGN y AEMET responden y, con `SAT_APRS_TX=on`, deje la estación en marcha.
4. Cuando entre un aviso dentro de sus reglas, la estación emite el objeto en el lugar y el boletín, y los repite mientras siga vigente. En Avisos se ve qué se emitió y cuándo se repetirá.

### Estación móvil en el SUV o el velero

- gpsd con el GPS del vehículo: la posición, el radio de avisos y la baliza acompañan a la estación.
- En Rotor, active **el rotor va en un vehículo o barco**: los ángulos se calculan respecto a la proa con el rumbo del GPS.
- En el velero, la salida **NMEA 2000** lleva al plotter la posición, el viento, la presión y los avisos de emergencia.

### Un paso de la ISS por el repetidor

1. Satélites → **Actualizar TLE**; la ISS ya es favorito.
2. Antes del paso, en su transmisor de FM: **Seguir con el rotor** y **Seguir Doppler**.
3. El equipo corrige la bajada (y la subida, si admite split) y el rotor la sigue. Al ponerse, todo termina solo.

Desde la consola: `rot follow sat ISS` y `sat doppler ISS 1`.

### Salida de montaña con un grupo de trackers

1. Grupo de estaciones: añada a los trackers del grupo (hasta 5), con plazo de 10 min y una distancia máxima.
2. Active el **sondeo** (por ejemplo cada 300 s): quien no se oiga recibe un «ping».
3. El radar muestra dónde está cada uno y quién está **fuera** de alcance.
4. Si alguien no responde y lo necesita, **Activar emergencia** con el código EAI que tenga configurado su tracker.

### Un parte por Winlink, por VHF

1. Radio → Winlink → **Redactar**: destinatario (indicativo o correo), asunto y texto. Queda en Salida.
2. **Pasarelas RMS** → modo Packet, banda 2 m: elija la más cercana.
3. Conecte con el alias de Pat de esa pasarela, o escriba `ax25:///EA7XXX-10`, y confirme.
4. Al terminar se ve cuántos mensajes llegaron; lo enviado pasa a Enviados.

### Trabajar un spot del cluster

En Cluster DX, toque la frecuencia del spot: el equipo sintoniza y el rotor gira hacia el país. Desde la consola: `dx spots`, y luego `dx go <n>`.

---

## 11. Solución de problemas

| Síntoma | Causa probable | Qué hacer |
| :--- | :--- | :--- |
| «Emisión desactivada» en la barra | `SAT_APRS_TX` no está en `on` | Edite `.env` y reinicie `sat-aprs` |
| «APRS-IS sin sesión» | Sin Internet, servidor caído o passcode incorrecto | Ajustes → Estación APRS indica si el passcode corresponde al indicativo |
| «RF sin Direwolf» | Direwolf parado o sin `KISSPORT 8001` | Estación → Direwolf: estado, «Ver registro» |
| Direwolf sin nivel de audio | Falta `LOGDIR` o la consola no puede leer la carpeta | `LOGDIR /var/log/direwolf` y permisos de lectura |
| aprx sin cifras | Falta `rflog` en `aprx.conf` | Añádalo dentro de `<logging>` y reinicie aprx |
| aprx no arranca tras instalarlo | `STARTAPRX="no"` en `/etc/default/aprx` | `sudo sh tools/instalar-aprx.sh` lo deja en `"yes"` |
| WX3in1: «usuario o contraseña de telnet no aceptados» | Usuario o contraseña distintos de los del `.cfg` del equipo | Radio → WX3in1 → Ajustes |
| WX3in1: «Sin .cfg» en el reparto | No se ha cargado su configuración | Guárdela con el Configurador («Save to file») y cárguela en «Comprobar un .cfg» |
| APRS LoRa+: «Sin conexión» | El tracker no está en la WiFi, «KISS over WiFi» apagado o la consola no está en sus «Allowed addresses» | WebUI del tracker → Connectivity; Radio → APRS LoRa+ → Ajustes |
| APRS LoRa+: «no da su estado por HTTP» | Firmware 5.4.7 o anterior | Actualice el tracker; las tramas se reciben igual |
| WX3in1: «python3 no está instalado» | Falta Python 3 para `tools/wx3cfg.py` | `sudo apt install python3` |
| Winlink: «Pat no contesta» | `pat http` parado o en otra dirección | `sudo systemctl enable --now pat@<usuario>`; revise `http_addr` |
| Winlink: «Fuera de systemd» | El servicio se llama `pat@<usuario>` | Radio → Winlink → Ajustes → servicio |
| Equipo o rotor «sin enlace» | `rigctld` o `rotctld` parados, o puerto distinto | Arránquelos y revise host y puerto en su panel |
| El Doppler se para solo | Se movió el dial del equipo, o se puso el satélite | Vuelva a pulsar «Seguir Doppler» |
| «Posición fija» | gpsd sin fijo o sin GPS | `cgps` para comprobar el GPS |
| WeeWX sin gráficas | Falta `sqlite3`, la ruta de la base de datos no es la buena o no se puede leer | Estación → WeeWX dice el motivo; `sudo apt install sqlite3` y revise la ruta en Ajustes → Estación APRS |
| «Hora sin sincronizar» | ntpsec sin fuente válida | `ntpq -p` |
| No se guardan los cambios | No es administrador, o no hay ninguno configurado (modo demostración) | «Acceder» con el token, o configure `SAT_ADMIN_TOKEN` |
| No sé dónde va el token | El acceso de administrador está en la barra superior | «Entrar como administrador» y pegue el valor de `SAT_ADMIN_TOKEN` de `/opt/sat-aprs/.env` |
| El actualizador dice «el puerto 3000 lo ocupa otro proceso» | Queda en marcha un servicio de la versión antigua (`sat-aprs-web`, pm2…) | `sudo sh tools/instalar.sh` retira los antiguos; o `sudo systemctl disable --now <nombre>` y `sudo sh tools/actualizar.sh --aqui` |
| Al instalar sale «AVISO: está en una sesión de root» | Se lanzó `tools/instalar.sh` desde una sesión de root (`su -`, `sudo -i`) | Funciona, pero lo previsto es su usuario normal con `sudo`: `sudo sh tools/instalar.sh` |
| «sudo: a password is required» al guardar un `.conf` o reiniciar un servicio | Falta el permiso del usuario de servicio | `sudo sh tools/instalar.sh` instala `/etc/sudoers.d/sat-aprs` |
| APRS-IS «desconectado» con un servidor local (aprsc) | El servidor local está parado | `systemctl status aprsc`; la consola dice el motivo y reintenta cada minuto como mucho |
| WeeWX: «en modo simulador» | `station_type = Simulator` en `weewx.conf` | Sus valores son inventados y la consola no los usa. Con una estación real: `weectl station reconfigure` |
| Tras actualizar, la consola no arranca | Fallo de arranque de la versión nueva | El actualizador enseña el registro y la orden exacta para volver a la versión anterior; la configuración está en `copias/<fecha>/` |

El diario de cada servicio se ve desde su pantalla («Ver registro») o con `journalctl -u <servicio>`.

---

## 12. Servicios, puertos y archivos

**Mantenimiento por SSH** (detalle en el README, «Procedimiento de Actualización»):

| Para | Orden |
| :--- | :--- |
| Ver si hay versión nueva | `sudo sh /opt/sat-aprs/tools/actualizar.sh --comprobar` |
| Actualizar | `sudo sh /opt/sat-aprs/tools/actualizar.sh` |
| Actualizar desde la consola | Sistema → Equipo → **Actualización** (administrador): buscar, avisar, y modo manual o automático con franja horaria |
| Montar la consola o migrar desde una carpeta antigua | `sudo sh tools/instalar.sh [--desde /opt/sat-aprs.antiguo]` |
| Registro en vivo | `journalctl -u sat-aprs -f` |
| Reiniciar | `sudo systemctl restart sat-aprs` |


| Servicio | Para qué | Enlace con la consola |
| :--- | :--- | :--- |
| `sat-aprs` | La consola y el servicio | HTTP 3000 (con nginx delante: 8081, solo red local) |
| aprsc | Servidor APRS-IS | Estado HTTP 14501 (con nginx: 80); clientes 14580, feed completo 10152, subida de posiciones 8080 |
| gpsd | Posición GPS | TCP 2947 |
| ntpsec | Hora | `ntpq` |
| Direwolf | Módem/TNC | KISS TCP 8001; registro CSV en `/var/log/direwolf` |
| aprx | iGate y digipeater | `/etc/aprx.conf` y `rflog` |
| Trackers APRS LoRa+ | Red APRS LoRa de 433,775 MHz | KISS por TCP 8001 y HTTP 80 (`/api/status`) de cada tracker |
| Microsat WX3in1 Plus 2.0 | Digipetidor, iGate y TNC hardware | Telnet 23; su servidor APRS-IS simple (14580) para el respaldo; recibe en HTTP `/wx3in1/estadisticas` |
| rigctld (Hamlib) | Equipo por CAT | TCP 4532 |
| rotctld (Hamlib) | Rotor | TCP 4533 |
| Caja APRS LoRa+ Rotor | Rotor | TCP 4534 (JSON, con PIN) |
| Nodo DX | Cluster | Telnet (7300 de serie) |
| DAPNET | Buscapersonas | `hampager.de` (HTTPS) |
| Pat | Winlink | HTTP 8080 (`pat http`); con aprsc en el mismo equipo, otro puerto (8080 es de aprsc) |
| AIS-catcher / rtl_ais | AIS | UDP 10110 (o TCP) |
| readsb / dump1090 | ADS-B | SBS TCP 30003 |
| `navtex-receiver`, `navtex-web` (EA7JRS/Navtex, en este u otro equipo) | NAVTEX en 518 y 490 kHz, o 4209,5 kHz | HTTP `8081` en este equipo (`tools/instalar-navtex.sh`) u `8080` en otro: `/api/messages`, `/api/status`, `/api/settings`, `/api/gps`, `/estaciones.json` |
| InmarScope | Inmarsat-C EGC | UDP 5556 (JSON) |
| WeeWX | Estación meteorológica | Parte por `wxnow.txt` o su base de datos |
| SocketCAN | NMEA 2000 | `can0`, 250 kbit/s |

### Servidor aprsc a Internet y lo demás en la red local (nginx)

Cuando el equipo hace además de servidor APRS-IS público (aprsc), a Internet solo sale aprsc. La consola, Direwolf, AIS-catcher, AIS Dispatcher, Pat, Navtex y Wefax se quedan en la red local: la consola puede emitir por radio y Navtex y Wefax no tienen contraseña. nginx pone cada programa en su puerto:

| Puerto | Qué | Desde dónde |
| :--- | :--- | :--- |
| 80 | Página de estado de aprsc (por nginx) | Internet |
| 14501 | Página de estado de aprsc (aprs2.net la consulta aquí) | Internet |
| 14580, 10152 | aprsc: clientes con filtro y feed completo | Internet |
| 8080 TCP y UDP | aprsc: subida de posiciones por HTTP (no se puede usar para otra cosa) | Internet |
| 8081 | Consola S.A.T.-APRS+ (por nginx) | Solo red local |
| 8082, 8083 | AIS Dispatcher (los suyos, se cambian en el propio programa) | Solo red local |
| 8084 | Navtex de este equipo (`WEB_PORT` en `/etc/default/navtex`) | Solo red local |
| 8085 | Wefax del equipo del SDR, `sdr.local:8082` (por nginx) | Solo red local |
| 8086 | AIS-catcher control, `127.0.0.1:8110` (por nginx) | Solo red local |
| 8087 | APRS LoRa+ Rotor de este equipo (`net.webPort` en `/etc/aprs-lora-plus-rotor/config.json`; su 8080 de serie es de aprsc) | Solo red local |
| 8088 | Pat (Winlink), `http_addr` de su `config.json` | Solo el propio equipo |
| 3000 | Consola, directa | Solo el propio equipo (`HOST=127.0.0.1` en `.env`) |

En el router se reenvían al equipo **solo** 80, 14501, 14580, 10152 y 8080 (TCP y UDP). Lo que pasa por nginx en los puertos de la red local rechaza cualquier dirección que no sea privada.

Archivos en `tools/nginx/`: `sat-aprs.conf` (aprsc, consola y AIS-catcher; sustituye al sitio de ejemplo de Debian), `sat-aprs-sdr.conf` (Wefax del otro equipo) y `sat-aprs-red-local.conf` (las redes privadas que se admiten). Las órdenes, una a una:

```bash
sudo cp /opt/sat-aprs/tools/nginx/sat-aprs-red-local.conf /etc/nginx/snippets/
sudo cp /opt/sat-aprs/tools/nginx/sat-aprs.conf /etc/nginx/sites-available/sat-aprs
sudo ln -sf /etc/nginx/sites-available/sat-aprs /etc/nginx/sites-enabled/sat-aprs
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

Wefax del otro equipo, cuando el 8085 esté libre (Navtex de este equipo ya en el 8084): ponga antes en el archivo la IP fija del equipo del SDR en lugar de `sdr.local` (Debian no traduce los nombres `.local`, y si nginx no encuentra el equipo al arrancar no arranca entero, tampoco la página de aprsc; la IP se ve con `avahi-resolve -4 -n sdr.local`, del paquete `avahi-utils`):

```bash
sudo cp /opt/sat-aprs/tools/nginx/sat-aprs-sdr.conf /etc/nginx/sites-available/sat-aprs-sdr
sudo ln -sf /etc/nginx/sites-available/sat-aprs-sdr /etc/nginx/sites-enabled/sat-aprs-sdr
sudo nginx -t
sudo systemctl reload nginx
```

Y para que la consola deje de escuchar en la red por el 3000 (solo si `.env` no tiene ya una línea `HOST=`):

```bash
grep -c '^HOST=' /opt/sat-aprs/.env
echo 'HOST=127.0.0.1' | sudo tee -a /opt/sat-aprs/.env
sudo systemctl restart sat-aprs
```

Con el cortafuegos `ufw` activo, la red local necesita además su regla para 8081 a 8088 (una por red privada), e Internet las de aprsc:

```bash
sudo ufw allow from 192.168.0.0/16 to any port 8081:8088 proto tcp comment 'Programas de la estacion'
sudo ufw allow from 10.0.0.0/8 to any port 8081:8088 proto tcp comment 'Programas de la estacion'
sudo ufw allow from 172.16.0.0/12 to any port 8081:8088 proto tcp comment 'Programas de la estacion'
sudo ufw allow from fe80::/10 to any port 8081:8088 proto tcp comment 'Programas de la estacion'
sudo ufw allow 80,14501/tcp comment 'aprsc: pagina de estado publica'
sudo ufw allow 14580/tcp comment 'aprsc: clientes APRS-IS'
sudo ufw allow 10152/tcp comment 'aprsc: feed completo'
sudo ufw allow 8080 comment 'aprsc: subida de posiciones'
```

A partir de ahí la consola se abre en `http://aprs.local:8081/` y pide el token de administrador (lo que llega por nginx no cuenta como local; no ponga `SAT_TRUST_LOCALHOST=on`). Si se instala Navtex en este mismo equipo con `tools/instalar-navtex.sh`, que usa el 8081, hay que pasarlo al 8084; y en Radio → Winlink, la dirección de Pat pasa a `http://127.0.0.1:8088`.

Archivos de la consola, en su carpeta de instalación:

| Archivo | Qué guarda |
| :--- | :--- |
| `.env` | Emisión, token de administrador, red |
| `sat_config.json` | Ajustes de la consola (los guarda la propia consola) |
| `sat_perfil.json` | Perfil del operador, estaciones y presets |
| `sat_avisos.json` | Avisos ya emitidos y cuándo se repiten |
| `copias/<fecha>/` | Copias de la configuración y del historial que hace `tools/actualizar.sh` antes de cada actualización (las diez últimas) |
| `sat_historial.db` (y `-wal`, `-shm`) | Historial en SQLite: tramas, registro de la consola y mensajería, que sobreviven a un reinicio |
| `config.ini` | Del agente antiguo, ya retirado: se importa una vez si no hay `sat_config.json` |

Ninguno de ellos está en git: las actualizaciones no los tocan.
