// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
/**
 * TYPES FOR S.A.T.-APRS+ NUC EMER CONSOLE
 * Civil Protection Emergency & Radiocommunication Console
 * Expanded with: AIS (aiscatcher) & Pat (AX.25 Winlink)
 */

export interface GPSDStatus {
  lat: number;
  lon: number;
  alt: number;
  mode: number; // 0=No/unknown, 1=No fix, 2=2D, 3=3D
  speedKmh: number;
  satellitesUsed: number;
  satellitesVisible: number;
  time: string;
  isFallback: boolean;
  device: string;
}

export interface NTPSECStatus {
  stratum: number;
  offsetMs: number;
  delayMs: number;
  jitterMs: number;
  peer: string;
  status: 'synchronized' | 'unsynchronized' | 'hold';
}

export interface ForecastDay {
  date: string;
  tempMin: number;
  tempMax: number;
  humidityPct: number;
  windSpeedKts: number;
  windDirDeg: number;
  description: string;
  icon: string;
  pop: number; // Probability of precipitation (0.0 to 1.0)
}

export interface WeatherTelemetry {
  tempC: number;
  humidityPct: number;
  windSpeedKts: number;
  windDirDeg: number;
  gustKts: number;
  pressureHpa: number;
  rain1hIn: number;
  rain24hIn: number;
  time: string;
  rawAprsWx: string;
  forecast?: ForecastDay[];
}

export interface EarthquakeEvent {
  id: string;
  time: string;
  latitude: number;
  longitude: number;
  depthKm: number;
  magnitud: number;
  magType: string;
  localizacion: string; // IGN spanish localization
  distanciaKm: number; // calculated using Haversine
  enRango: boolean; // within configured filter radius (e.g., 200 km)
  aprsPacket?: string; // Formatted APRS Object
}

export interface NoaaSpaceAlert {
  id: string;
  issueTime: string;
  scaleType: 'G' | 'R' | 'S'; // G=Geomagnetic, R=Radio Blackout, S=Solar Radiation
  nivel: number; // 0 to 5
  descripcion: string;
  frecuenciasAfectadas: string;
  aprsPacket: string; // Formatted APRS Bulletin
}

// NEW: AIS Vessel Report (from aiscatcher / Comar SLR200G)
export interface AISVessel {
  mmsi: number;
  shipName: string;
  type: string; // Cargo, Passenger, High Speed, Tanker, Fishing, etc.
  latitude: number;
  longitude: number;
  speedKnots: number;
  headingDeg: number;
  destination: string;
  status: string; // Underway, Anchored, Moored, etc.
  lastReport: string;
  distanciaKm: number;
  enRango: boolean;
  aprsPacket?: string; // Formatted APRS marine report (Symbol: /s or ship)
}

// NEW: Intel NUC 5i3 Broadwell Debian 13 status diagnostics
export interface NucDiagnostics {
  cpuUsagePct: number;
  cpuTempC: number;
  ramUsagePct: number;
  ramUsedGb: number;
  ramTotalGb: number;
  uptime: string;
  loadAverage: string;
  debianVersion: string;
  services: {
    aprsc: 'active' | 'inactive' | 'failed';
    aprx: 'active' | 'inactive' | 'failed';
    direwolf: 'active' | 'inactive' | 'failed';
    gpsd: 'active' | 'inactive' | 'failed';
    ntpsec: 'active' | 'inactive' | 'failed';
    aiscatcher: 'active' | 'inactive' | 'failed';
    pat: 'active' | 'inactive' | 'failed';
    weewx: 'active' | 'inactive' | 'failed';
  };
}

export interface TelemetryConfig {
  callsign: string;
  aprsPasscode: string;
  fallbackLat: number;
  fallbackLon: number;
  owmApiKey: string;
  filterRadiusKm: number;
  serverIp: string;
  aprscPort: number;
  kissTcpPort: number;
  frequencyLocalMhz: number;
  // Expanded configs
  aisCatcherPort: number;
  aisShareRawAprs: boolean;
  winlinkSsid: string;
  aemetApiKey?: string;
  iqAirApiKey?: string;
  minMagnitudBaliza?: number;
  minMagnitudAlertaVisual?: number;
  autoGenerarBoletinEmergencia?: boolean;
  enableForecastBulletin?: boolean;
  pollIntervalAemet?: number;
  pollIntervalJrc?: number;
  pollIntervalIgn?: number;
  pollIntervalIca?: number;
  enableAprsIca?: boolean;
  enableAprsIcaFilterRegular?: boolean;
  icaTemplateBuena?: string;
  icaTemplateRegular?: string;
  icaTemplateDesfavorable?: string;
  icaTemplateMuyDesfavorable?: string;
  icaTemplateExtremadamente?: string;
  criticalEmail?: string;
  aemetAlertsSubscriptionEnabled?: boolean;
  ignSeismoEnabled?: boolean;
  ignSeismoInterval?: number;
  tsunamiMonitorEnabled?: boolean;
  systemPower?: boolean;
  weatherApiKey?: string;
  thresholdWindKts?: number;
  thresholdTempMinC?: number;
  thresholdRainMm?: number;
  forecastDays?: number;
  /** Avisos por umbrales de la estación y por el pronóstico de WeatherAPI. */
  avisosUmbralesLocales?: boolean;
  avisosPronostico?: boolean;
  /** Días que guarda el historial (SQLite): tramas y registro. */
  historialDiasTramas?: number;
  historialDiasRegistro?: number;
  localThresholdWindKts?: number;
  localThresholdTempMaxC?: number;
  localThresholdTempMinC?: number;
  localThresholdRainMm?: number;
  terminalLogsRetention?: number;
  // Advanced APRS station configuration options
  aprsSsid?: number;
  aprsSymbolTable?: string;
  aprsSymbolCode?: string;
  aprsPath?: string;
  aprsPhgPower?: number;
  aprsPhgHeight?: number;
  aprsPhgGain?: number;
  aprsPhgDirectivity?: number;
  aprsBeaconInterval?: number;
  /** Avisos de AEMET: distancia máxima (km) del borde de la zona a la estación. 0 = solo zonas que la contienen. */
  meteoRadioKm?: number;
  /** Nivel mínimo de los avisos de AEMET que se anuncian. */
  meteoGravedadMinima?: 'amarillo' | 'naranja' | 'rojo';
  /** Horas de antelación con las que se anuncia un aviso previsto. */
  meteoAntelacionH?: number;
  /** Minutos entre repeticiones de un aviso vigente. */
  meteoRepetirMin?: number;
  /** Mantener una sesión con APRS-IS para recibir las estaciones cercanas. */
  aprsIsRxEnabled?: boolean;
  /** Entrada AIS para el mapa: sentencias NMEA por UDP y, opcionalmente, un servidor TCP. */
  aisEnabled?: boolean;
  aisUdpPort?: number;
  aisTcpHost?: string;
  aisTcpPort?: number;
  /** Entrada ADS-B para el mapa: puerto SBS (30003) de readsb o dump1090. */
  adsbEnabled?: boolean;
  adsbHost?: string;
  clusterEnabled?: boolean;
  clusterHost?: string;
  clusterPort?: number;
  dapnetUser?: string;
  dapnetPassword?: string;
  dapnetGroup?: string;
  catEnabled?: boolean;
  catHost?: string;
  catPort?: number;
  rotorMode?: 'off' | 'rotctld' | 'caja';
  rotorHost?: string;
  rotorPort?: number;
  rotorPin?: string;
  rotorMovil?: boolean;
  patUrl?: string;
  patServicio?: string;
  satFavoritos?: string;
  grupoActivo?: boolean;
  grupoIndicativos?: string;
  grupoMinutos?: number;
  grupoMaxKm?: number;
  grupoSondeoS?: number;
  adsbPort?: number;
  /** Parte meteorológico de la estación por APRS. */
  wxBeaconEnabled?: boolean;
  wxBeaconInterval?: number;
  /** De dónde salen los datos del parte. */
  wxFuente?: 'auto' | 'propia' | 'internet';
  /** Base de datos de WeeWX y, opcionalmente, archivo wxnow.txt de la estación propia. */
  wxWeewxDb?: string;
  wxWxnowPath?: string;
  /** Clima espacial (NOAA): nivel mínimo (1-5) de las escalas R, S y G que se anuncia. */
  climaEspacialEnabled?: boolean;
  climaEspacialNivelMin?: number;
  /** Focos de calor por satélite (NASA FIRMS): radio y nivel mínimo. */
  fuegoEnabled?: boolean;
  fuegoRadioKm?: number;
  fuegoGravedadMinima?: 'info' | 'amarillo' | 'naranja' | 'rojo';
  /** Calidad del aire en la estación (CAMS): nivel mínimo. */
  aireEnabled?: boolean;
  aireGravedadMinima?: 'amarillo' | 'naranja' | 'rojo';
  /** MeteoAlarm: países (nombre del feed: portugal, france…) y zonas seguidas (EMMA_ID o nombre). */
  meteoalarmEnabled?: boolean;
  meteoalarmPaises?: string;
  meteoalarmZonas?: string;
  meteoalarmGravedadMinima?: 'info' | 'amarillo' | 'naranja' | 'rojo';
  meteoalarmRepetirMin?: number;
  /** Tráfico DGT: emitir accidentes cercanos como objetos APRS (REMER); radio, repetición y boletín opcional. */
  dgtEmitEnabled?: boolean;
  dgtEmitSoloAccidentes?: boolean;
  dgtEmitRadioKm?: number;
  dgtEmitRepetirMin?: number;
  dgtEmitBoletin?: boolean;
  /** Ciclones tropicales del NHC: radio y nivel mínimo. */
  ciclonesEnabled?: boolean;
  ciclonesRadioKm?: number;
  ciclonesGravedadMinima?: 'info' | 'amarillo' | 'naranja' | 'rojo';
  /** Radiactividad ambiental (EURDEP): países (ES, PT…), radio y umbral en µSv/h. */
  radiacionEnabled?: boolean;
  radiacionPaises?: string;
  radiacionRadioKm?: number;
  radiacionUmbral?: number;
  /** Tsunamis (tsunami.gov): radio y nivel mínimo. */
  tsunamiRadioKm?: number;
  tsunamiGravedadMinima?: 'info' | 'amarillo' | 'naranja' | 'rojo';
  /** Avisos del NWS de EE. UU. para el punto de la estación (tornados, tormentas severas…). */
  nwsEnabled?: boolean;
  nwsGravedadMinima?: 'info' | 'amarillo' | 'naranja' | 'rojo';
  /** Sucesos naturales de NASA EONET: categorías (floods, severeStorms, volcanoes, wildfires, landslides) y radio. */
  eonetEnabled?: boolean;
  eonetCategorias?: string;
  eonetRadioKm?: number;
  /** Sismos de fuera de España (EMSC): nivel por magnitud y distancia. */
  emscEnabled?: boolean;
  emscGravedadMinima?: 'info' | 'amarillo' | 'naranja' | 'rojo';
  /** EFFIS (Copernicus): peligro de incendio en la estación y áreas quemadas cerca. */
  effisPeligroEnabled?: boolean;
  effisPeligroGravedadMinima?: 'info' | 'amarillo' | 'naranja' | 'rojo';
  effisAreasEnabled?: boolean;
  effisAreasRadioKm?: number;
  effisAreasDias?: number;
  /** NAVTEX por SDR: dirección del receptor Navtex, estaciones (letra B1) que se siguen, radio y nivel. */
  navtexEnabled?: boolean;
  navtexPosicion?: boolean;
  navtexUrl?: string;
  wefaxUrl?: string;
  /** KiwiSDR de la red: APRS de onda corta y balizas NCDXF / IARU. Se ajusta en su panel (POST /api/kiwi/config). */
  kiwiEquipo?: string;
  kiwiPuerto?: number;
  kiwiClave?: string;
  kiwiAprs?: boolean;
  kiwiAprsKhz?: number;
  kiwiAprsBanda?: string;
  kiwiIbp?: boolean;
  /** Microsat WX3in1 Plus 2.0 de la estación. Se ajusta en su panel (POST /api/radio/wx3in1/config). */
  wx3in1Equipo?: string;
  wx3in1Telnet?: number;
  wx3in1Usuario?: string;
  wx3in1Clave?: string;
  /** Mensajes de depuración que se piden por telnet, separados por comas (rf, digi, aprsis, ntp, dns...). */
  wx3in1Depuracion?: string;
  wx3in1Intervalo?: number;
  wx3in1IsPuerto?: number;
  wx3in1IsUsuario?: string;
  wx3in1IsClave?: string;
  /** Avisos urgentes por el servidor APRS-IS simple del WX3in1 cuando Direwolf no acepta la trama. */
  wx3in1Respaldo?: boolean;
  /** Trackers APRS LoRa+ por KISS sobre WiFi. Se ajusta en su panel (POST /api/radio/lora/config). */
  loraEquipos?: string;
  loraIntervalo?: number;
  loraRuta?: string;
  /** Pasar a APRS-IS lo que oyen los trackers. */
  loraIgate?: boolean;
  /** Avisos urgentes por LoRa cuando no salen por VHF / siempre por las dos bandas. */
  loraRespaldo?: boolean;
  loraSiempre?: boolean;
  kiwiCw?: boolean;
  kiwiCwKhz?: string;
  hackrfAprs?: boolean;
  hackrfMhz?: number;
  hackrfLna?: number;
  hackrfVga?: number;
  hackrfAmp?: boolean;
  hackrfSerie?: string;
  voacapManchas?: string;
  navtexEstaciones?: string;
  navtexRadioKm?: number;
  navtexGravedadMinima?: 'info' | 'amarillo' | 'naranja' | 'rojo';
  /** Inmarsat-C EGC: InmarScope manda los mensajes por UDP a esta dirección y puerto. */
  egcEnabled?: boolean;
  egcEscucha?: string;
  egcPuerto?: number;
  egcRadioKm?: number;
  egcGravedadMinima?: 'info' | 'amarillo' | 'naranja' | 'rojo';
  /** La consola emite la baliza de posición de la estación. */
  aprsBeaconEnabled?: boolean;
  /** Titular de la estación (dato del perfil, no se emite). */
  operatorName?: string;
  /** Localidad / QTH (dato del perfil, no se emite). */
  stationQth?: string;
  aprsSmartBeaconing?: boolean;
  aprsSmartLowInterval?: number;
  aprsSmartHighInterval?: number;
  aprsSmartTurnAngle?: number;
  aprsSmartSlope?: number;
  aprsStatusComment?: string;
  aprsMiceMsgCode?: number;
  aprsMiceOffset?: boolean;
  aprsFilterQuery?: string;
}

export interface IQAirStatus {
  aqi: number;
  mainPollutant: string;
  city: string;
  state: string;
  country: string;
  tempC?: number;
  humidityPct?: number;
  pressureHpa?: number;
  windSpeedMs?: number;
  windDirDeg?: number;
  lastUpdated?: string;
  pm2_5?: number;
  pm10?: number;
  co?: number;
  no2?: number;
  o3?: number;
  so2?: number;
  rawAprsAqi?: string;
}

export interface RarRanStatus {
  stationId: string;
  name: string;
  latitude: number;
  longitude: number;
  valueUsVh: number; // Radiation gamma dose rate in uSv/h
  status: 'NORMAL' | 'ALERT' | 'HEAVY';
  distanciaKm: number;
  rawAprsRar?: string;
}

export interface TsunamiAlert {
  id: string;
  title: string;
  magnitude: number;
  location: string;
  coordinates?: [number, number];
  depthKm?: number;
  time: string;
  severity: 'GREEN' | 'ADVISORY' | 'WATCH' | 'WARNING';
  distanceKm?: number;
  source: string;
  active: boolean;
  maxWaveHeightMeter?: number;
  etaSpain?: string;
  link?: string;
}

export interface AprsPacketLog {
  id: string;
  timestamp: string;
  type: 'TX' | 'RX' | 'SYS' | 'AIS' | 'WINLINK'; 
  source: string;
  destination: string;
  path: string;
  payload: string;
  success: boolean;
  remarks: string;
}

export interface TrafficDataPoint {
  minuteOffset: number; // e.g. -59 to 0
  label: string; // e.g. "14:02"
  txCount: number;
  rxCount: number;
}

export interface CsnReaStation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  baseVal: number;
  provincia?: string;
  tipo?: string;
}

export interface DgtIncident {
  id: string;
  tipo: string;
  carretera: string;
  provincia: string;
  poblacion: string;
  fecha: string;
  descripcion: string;
  nivel: 'VERDE' | 'AMARILLO' | 'ROJO' | 'NEGRO';
  latitud: number;
  longitud: number;
  distanciaKm?: number;
  causa?: string;
  sentido?: string;
}


export interface ERDDAPDataset {
  id: string;
  name: string;
  serverUrl: string;
  variables: string[];
  lastUpdate: string;
}

export interface ERDDAPBuoy {
  id: string;
  name: string;
  datasetId: string;
  lat: number;
  lon: number;
  waveHeightM: number;
  wavePeriodSec: number;
  waterTempC: number;
  windSpeedKts: number;
  windDirDeg: number;
  pressureHpa: number;
  region: 'Cantábrico' | 'Atlántico' | 'Estrecho' | 'Mediterráneo' | 'Canarias' | 'Atlántico Norte' | 'Pacífico';
  statusDescription: string;
  lastUpdatedTime?: string;
}

export interface OceanStation {
  id: string;
  name: string;
  type: 'Boya' | 'Mareógrafo' | 'Met' | 'Radar';
  region: 'Cantábrico' | 'Atlántico' | 'Estrecho' | 'Mediterráneo' | 'Canarias';
  lat: number;
  lon: number;
  waveHeightM: number;      // Hm0 peak wave height
  wavePeriodSec: number;     // wave period peak
  waterTempC: number;        // water temperature
  seaLevelM: number;         // tide height
  windSpeedKts: number;      // wind speed inside port or ocean
  windDirDeg: number;        // wind direction
  pressureHpa?: number;      // barometric pressure if applicable
  provider: string;          // Puertos del Estado Source system
  status: 'Nominal' | 'Precaución' | 'Temporal';
  statusDescription: string;
}

export interface AemetWeatherAlert {
  id: string;
  province: string;
  region: string;
  headline: string;
  description: string;
  severity: 'GREEN' | 'YELLOW' | 'ORANGE' | 'RED';
  parameter: 'viento' | 'lluvia' | 'tormentas' | 'temperatura' | 'otros';
  value: string;
  onset: string;
  expires: string;
  lat?: number;
  lon?: number;
  distanceKm?: number;
}

export interface PropagationData {
  lastUpdated: string;
  success: boolean;
  gfz: {
    fecha_utc: string;
    Hp30: number;
    Hp60: number;
    ap30: number;
    ap60: number;
    real: boolean;
  };
  noaa: {
    dia1: string;
    dia2: string;
    dia3: string;
    geom: Array<{ dateStr: string; kp: number; desc: string }>;
    rad: Array<{ dateStr: string; level: number; desc: string }>;
    blackout: Array<{ dateStr: string; level: number; desc: string }>;
    real: boolean;
    ssn?: string;
    solar_updated?: string;
    kp_tendencia?: string;
    xrayFlux?: number;
    protonFlux?: number;
    rScale?: string;
    sScale?: string;
    gScale?: string;
    iuv?: number;
    solarNoise?: string;
    gps_status?: string;
    xrayClass?: string;
    noiseS?: string;
    muf?: number;
    luf?: number;
    b20?: string;
    b15?: string;
    b10?: string;
    delayL1?: number;
  };
  rtsw?: {
    speed: number | null;
    density: number | null;
    temperature: number | null;
    bt: number | null;
    bz: number | null;
    time: string;
    real: boolean;
  };
}

export interface ServerTelemetryData {
  config: TelemetryConfig;
  gpsd: GPSDStatus;
  ntp: NTPSECStatus;
  weather: WeatherTelemetry;
  earthquakes: EarthquakeEvent[];
  noaaAlerts: NoaaSpaceAlert[];
  vessels: AISVessel[]; // Extended
  nucStats: NucDiagnostics; // Extended
  logs: AprsPacketLog[];
  /** Fuentes de clima espacial que no han respondido; con alguna, `propagation` no se envía. */
  propagacionFaltan?: string[];
  /** La meteorología mostrada sale del simulador (no hay fuente real configurada o no responde). */
  /** true = ninguna fuente meteorológica real responde */
  meteoSinDatos?: boolean;
  /** De dónde sale la meteorología mostrada */
  meteoFuente?: string;
  trafficTrends: TrafficDataPoint[];
  iqair?: IQAirStatus;
  rarRan?: RarRanStatus;
  tsunamiAlerts?: TsunamiAlert[];
  csnStations?: CsnReaStation[];
  dgtIncidents?: DgtIncident[];
  erddapBuoys?: ERDDAPBuoy[];
  portusStations?: OceanStation[];
  aemetAlerts?: AemetWeatherAlert[];
  propagation?: PropagationData;
  navareas?: NavareaWarning[];
}

// —— FIRE MONITOR SYSTEM TYPES (NASA & COPERNICUS) ——
export interface WildfireHotspot {
  id: string;
  lat: number;
  lon: number;
  baseLat?: number;
  baseLon?: number;
  courseDeg?: number;
  speedKts?: number;
  isMobileBeacon?: boolean;
  brightnessK: number;
  frpMw: number;
  confidence: number | string;
  satellite: 'MODIS' | 'VIIRS';
  instrument: string;
  date: string;
  time: string;
  region: string;
  source: 'NASA FIRMS' | 'Copernicus EFFIS' | 'IncendiosEspaña';
  dangerLevel: 'Bajo' | 'Moderado' | 'Alto' | 'Extremo';
  propagationDir?: string;
  rawAprsFire?: string;
  distanceKm?: number;
}

export interface RegionalFireRisk {
  region: string;
  fwi: number;
  riskLevel: 'Bajo' | 'Moderado' | 'Alto' | 'Muy Alto' | 'Extremo';
  tempC: number;
  humidityPct: number;
  windSpeedKts: number;
  focosActivos: number;
}

export interface ScheduledNotification {
  id: string;
  type: 'drill' | 'status_update';
  name: string;
  message: string;
  callsign: string;
  scheduleType: 'once' | 'recurring';
  targetTime?: string;
  intervalMinutes?: number;
  lastTriggered?: string;
  nextTriggerTime: string;
  status: 'active' | 'paused' | 'completed';
  remarks?: string;
}

export interface NavareaWarning {
  id: string; // e.g., "NAV3-0145/26"
  navareaType: 'NAVTEX' | 'Inmarsat-C';
  /** Qué es: «NAVTEX GA12», «EGC Urgencia»… */
  category: string;
  title: string;
  lat?: number;
  lon?: number;
  areaDescription: string;
  originator: string; // e.g. "IHM Cadiz", "NAVAREA III Coordinator"
  broadcastTime: string;
  cancelTime?: string;
  rawText: string;
  urgency: 'ALERTA CRÍTICA' | 'PRECAUCIÓN' | 'INFORMATIVO';
  subArea?: 'III' | 'III-B' | 'III-C' | string;
}



