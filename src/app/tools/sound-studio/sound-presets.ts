import { Track } from './sound-model';

type PresetTrack = Pick<Track, 'sound' | 'level'> &
  Partial<Pick<Track, 'frequency' | 'low' | 'high' | 'pan' | 'slope' | 'duty' | 'harmonics' | 'detail'>>;

export interface SoundPreset {
  label: string;
  description: string;
  minutes: number;
  fade: number;
  tracks: readonly PresetTrack[];
}

interface PresetGroup {
  id: string;
  label: string;
  accent: string;
  presets: readonly SoundPreset[];
}

export const SOUND_PRESETS: readonly PresetGroup[] = [
  {
    id: 'rest', label: 'Para descansar', accent: '#c4afff',
    presets: [
      { label: 'Antes de dormir', description: 'Marrón profundo con un toque de rosa.', minutes: 30, fade: 60,
        tracks: [{ sound: 'brown', level: 75 }, { sound: 'pink', level: 35 }] },
      { label: 'Siesta corta', description: 'Ruido rosa suave, con los agudos recortados.', minutes: 20, fade: 45,
        tracks: [{ sound: 'pink', level: 72, low: 60, high: 1800 }] },
      { label: 'Murmullo suave', description: 'Rosa y verde, con más cuerpo en la zona media.', minutes: 45, fade: 30,
        tracks: [{ sound: 'pink', level: 72 }, { sound: 'green', level: 46 }] },
      { label: 'Noche profunda', description: 'Un fondo grave y envolvente, con pocos agudos.', minutes: 60, fade: 180,
        tracks: [{ sound: 'brown', level: 82, low: 45, high: 450 }, { sound: 'green', level: 34, high: 700 }] },
      { label: 'Pausa tranquila', description: 'Ruido verde tenue con un tono grave discreto.', minutes: 10, fade: 30,
        tracks: [{ sound: 'green', level: 67, high: 2200 }, { sound: 'sine', level: 13, frequency: 110 }] },
      { label: 'Final del día', description: 'Dos capas de rosa, con un fondo oscuro y un brillo suave.', minutes: 15, fade: 90,
        tracks: [{ sound: 'pink', level: 73, high: 720 }, { sound: 'pink', level: 35, low: 1800, high: 5000 }] },
    ],
  },
  {
    id: 'forest', label: 'Bosque y montaña', accent: '#a9dfbf',
    presets: [
      { label: 'Brisa entre hojas', description: 'Ráfagas ligeras y hojas que crujen suavemente.', minutes: 25, fade: 60,
        tracks: [{ sound: 'breeze', level: 76 }, { sound: 'leaves', level: 53, high: 4700 }] },
      { label: 'Viento de montaña', description: 'Viento grave que sube y cae, con poco siseo.', minutes: 30, fade: 90,
        tracks: [{ sound: 'wind', level: 79, high: 2300 }, { sound: 'breeze', level: 38, pan: -18 }] },
      { label: 'Pinar de altura', description: 'Viento lejano, hojas y llamadas de pájaros espaciadas.', minutes: 30, fade: 90,
        tracks: [{ sound: 'wind', level: 64, high: 1800 }, { sound: 'leaves', level: 44, pan: -20 },
          { sound: 'birds', level: 35, pan: 22, detail: true }] },
      { label: 'Bosque al amanecer', description: 'Pájaros intermitentes, hojas y una brisa tranquila.', minutes: 25, fade: 70,
        tracks: [{ sound: 'birds', level: 56, detail: true }, { sound: 'leaves', level: 56, high: 4600 }, { sound: 'breeze', level: 47 }] },
      { label: 'Bosque de noche', description: 'Grillos espaciados con un rumor suave de hojas.', minutes: 45, fade: 150,
        tracks: [{ sound: 'crickets', level: 57, detail: true }, { sound: 'leaves', level: 56, high: 2400 }, { sound: 'breeze', level: 44 }] },
      { label: 'Viento en las copas del pinar', description: 'Ráfagas en las copas y agujas que se rozan.', minutes: 30, fade: 90,
        tracks: [{ sound: 'wind', level: 68, low: 95, high: 2500 }, { sound: 'leaves', level: 59, high: 3100, detail: true }] },
    ],
  },
  {
    id: 'rain', label: 'Lluvia y gotas', accent: '#a8c6f7',
    presets: [
      { label: 'Lluvia en la tienda', description: 'Un roce de lluvia y gotas blandas sobre la lona.', minutes: 35, fade: 90,
        tracks: [{ sound: 'rain', level: 66, high: 3700 }, { sound: 'canvas-rain', level: 79, high: 3100, detail: true }] },
      { label: 'Lluvia sobre el tejado', description: 'Una cortina de agua con golpes secos y resonantes.', minutes: 40, fade: 110,
        tracks: [{ sound: 'rain', level: 68, high: 4200 }, { sound: 'roof-rain', level: 77, detail: true }] },
      { label: 'Lluvia en el coche aparcado', description: 'Gotas amortiguadas en el techo y un siseo exterior.', minutes: 30, fade: 80,
        tracks: [{ sound: 'rain', level: 62, high: 1550 }, { sound: 'car-rain', level: 84, high: 1600, detail: true }] },
      { label: 'Llovizna en el jardín', description: 'Gotas ligeras sobre hojas, con aire entre las ráfagas.', minutes: 25, fade: 60,
        tracks: [{ sound: 'drizzle', level: 78 }, { sound: 'leaves', level: 41, high: 4100 }] },
      { label: 'Lluvia tras la ventana', description: 'Una cortina de lluvia apagada, con gotas más próximas.', minutes: 40, fade: 120,
        tracks: [{ sound: 'rain', level: 78, high: 2350 }, { sound: 'drops', level: 38, high: 2150, detail: true }] },
      { label: 'Lluvia en el bosque', description: 'Lluvia abierta con un fondo de hojas húmedas.', minutes: 35, fade: 90,
        tracks: [{ sound: 'rain', level: 77, high: 6900 }, { sound: 'leaves', level: 43, pan: 19 }] },
      { label: 'Gotas bajo el alero', description: 'Gotas espaciadas sobre una llovizna tenue.', minutes: 20, fade: 60,
        tracks: [{ sound: 'drops', level: 66, detail: true }, { sound: 'drizzle', level: 47, high: 3200 }] },
      { label: 'Claro después de la lluvia', description: 'Gotas sueltas, hojas y algún reclamo de pájaro.', minutes: 20, fade: 55,
        tracks: [{ sound: 'drops', level: 54, high: 3800, detail: true }, { sound: 'birds', level: 45, detail: true },
          { sound: 'leaves', level: 46 }] },
    ],
  },
  {
    id: 'water', label: 'Mar, lagos y ríos', accent: '#94d6ef',
    presets: [
      { label: 'Olas sobre guijarros', description: 'Oleaje con pequeñas piedras que ruedan al retirarse el agua.', minutes: 35, fade: 95,
        tracks: [{ sound: 'surf', level: 82 }, { sound: 'pebbles', level: 68, high: 3800, detail: true }] },
      { label: 'Lago junto al embarcadero', description: 'Ondulaciones tranquilas y pequeños golpes de agua.', minutes: 30, fade: 80,
        tracks: [{ sound: 'lake', level: 79 }, { sound: 'drops', level: 39, high: 1900, detail: true }] },
      { label: 'Cascada lejana', description: 'Una caída de agua constante, amortiguada por la distancia.', minutes: 35, fade: 100,
        tracks: [{ sound: 'waterfall', level: 84, high: 2400 }, { sound: 'breeze', level: 36 }] },
      { label: 'Olas en la orilla', description: 'El agua crece, rompe y retrocede lentamente.', minutes: 35, fade: 90,
        tracks: [{ sound: 'surf', level: 84 }] },
      { label: 'Costa al atardecer', description: 'Oleaje más apagado, acompañado de una brisa leve.', minutes: 40, fade: 120,
        tracks: [{ sound: 'surf', level: 80, high: 2800 }, { sound: 'breeze', level: 54, pan: 18 }] },
      { label: 'Arroyo entre piedras', description: 'Agua constante con burbujas pequeñas y rápidas.', minutes: 30, fade: 80,
        tracks: [{ sound: 'stream', level: 81 }, { sound: 'drops', level: 34, low: 180, high: 4300 }] },
      { label: 'Valle con río', description: 'Agua más distante con ráfagas graves en segundo plano.', minutes: 35, fade: 100,
        tracks: [{ sound: 'stream', level: 77, high: 2500 }, { sound: 'wind', level: 58, high: 1350 }] },
    ],
  },
  {
    id: 'shelter', label: 'Chimenea y refugios', accent: '#f5bc99',
    presets: [
      { label: 'Chimenea de brasas', description: 'Un fondo cálido y chasquidos suaves entre las brasas.', minutes: 40, fade: 120,
        tracks: [{ sound: 'brown', level: 45, low: 50, high: 620 }, { sound: 'embers', level: 83, high: 3800, detail: true }] },
      { label: 'Interior de cabaña', description: 'Las ráfagas se oyen amortiguadas desde dentro.', minutes: 30, fade: 90,
        tracks: [{ sound: 'wind', level: 86, low: 35, high: 790 }, { sound: 'breeze', level: 35, high: 1350 }] },
      { label: 'Lluvia y chimenea', description: 'Lluvia al otro lado de la ventana y brasas cerca.', minutes: 45, fade: 130,
        tracks: [{ sound: 'rain', level: 74, high: 2500, pan: -16 }, { sound: 'embers', level: 74, high: 3400, pan: 18, detail: true }] },
    ],
  },
  {
    id: 'wildlife', label: 'Marismas y prados', accent: '#c4df9a',
    presets: [
      { label: 'Marismas al anochecer', description: 'Ranas lejanas con un rumor de agua y vegetación.', minutes: 35, fade: 105,
        tracks: [{ sound: 'lake', level: 65, high: 2300 }, { sound: 'leaves', level: 36 },
          { sound: 'frogs', level: 72, high: 1450, detail: true }] },
      { label: 'Prado con insectos', description: 'Trinos de insectos entre hierbas que mueve una brisa.', minutes: 30, fade: 90,
        tracks: [{ sound: 'breeze', level: 68 }, { sound: 'leaves', level: 41, high: 3300 },
          { sound: 'crickets', level: 66, detail: true }] },
    ],
  },
  {
    id: 'everyday', label: 'Ventilación y tren', accent: '#a8c8e8',
    presets: [
      { label: 'Ventilador de techo', description: 'Aire continuo con una pulsación suave y regular.', minutes: 0, fade: 15,
        tracks: [{ sound: 'fan', level: 77 }, { sound: 'sine', level: 18, frequency: 56 }] },
      { label: 'Aire acondicionado', description: 'Un zumbido grave detrás de un flujo de aire estable.', minutes: 0, fade: 15,
        tracks: [{ sound: 'compressor', level: 78 }, { sound: 'sine', level: 20, frequency: 50 }] },
      { label: 'Tren nocturno', description: 'Traqueteo en pares sobre un rodar grave y amortiguado.', minutes: 35, fade: 100,
        tracks: [{ sound: 'brown', level: 73, low: 40, high: 690 }, { sound: 'rails', level: 78, high: 2100, detail: true }] },
    ],
  },
  {
    id: 'ambient-tones', label: 'Tonos para descansar', accent: '#d3b7f4',
    presets: [
      { label: 'Bordón cálido', description: 'Un tono grave, con una quinta muy tenue y aire de fondo.', minutes: 20, fade: 75,
        tracks: [{ sound: 'soft', frequency: 110, level: 33 }, { sound: 'sine', frequency: 165, level: 20 },
          { sound: 'breeze', level: 29 }] },
      { label: 'Acordes que respiran', description: 'Cuatro acordes superpuestos que cambian lentamente.', minutes: 25, fade: 85,
        tracks: [{ sound: 'slow-chords', level: 74 }] },
      { label: 'Cuencos espaciados', description: 'Golpes suaves con resonancias largas sobre un fondo de aire.', minutes: 25, fade: 80,
        tracks: [{ sound: 'bowls', level: 71, detail: true }, { sound: 'breeze', level: 50 }] },
    ],
  },
  {
    id: 'background', label: 'Fondos continuos', accent: '#9be6d6',
    presets: [
      { label: 'Fondo neutro', description: 'Ruido blanco, parecido a la estática de una radio.', minutes: 0, fade: 15,
        tracks: [{ sound: 'white', level: 68 }] },
      { label: 'Brisa ligera', description: 'Un siseo rosa con un toque de azul en los agudos.', minutes: 0, fade: 15,
        tracks: [{ sound: 'pink', level: 70, high: 5500 }, { sound: 'blue', level: 31, low: 2200, high: 8500 }] },
      { label: 'Ventilador lejano', description: 'Una banda de ruido medio-grave y un zumbido tenue.', minutes: 0, fade: 15,
        tracks: [{ sound: 'pink', level: 68, low: 90, high: 1050 }, { sound: 'sine', level: 15, frequency: 74 }] },
      { label: 'Lluvia fina', description: 'Dos capas de ruido filtrado evocan un siseo de lluvia.', minutes: 0, fade: 15,
        tracks: [{ sound: 'pink', level: 74, low: 240, high: 6000 }, { sound: 'white', level: 36, low: 1600, high: 9200 }] },
      { label: 'Graves en estéreo', description: 'Marrón a un lado y rosa filtrado al otro.', minutes: 0, fade: 15,
        tracks: [{ sound: 'brown', level: 70, high: 1500, pan: -28 }, { sound: 'pink', level: 58, high: 2300, pan: 28 }] },
      { label: 'Fondo templado', description: 'Un punto intermedio entre el ruido rosa y el marrón.', minutes: 0, fade: 15,
        tracks: [{ sound: 'slope', level: 76, slope: -1.5, low: 45, high: 5500 }] },
    ],
  },
  {
    id: 'colors', label: 'Colores de ruido', accent: '#ffc28c',
    presets: [
      { label: 'Blanco', description: 'Potencia uniforme por hercio.', minutes: 2, fade: 4, tracks: [{ sound: 'white', level: 70 }] },
      { label: 'Rosa', description: 'Potencia uniforme por octava.', minutes: 2, fade: 4, tracks: [{ sound: 'pink', level: 70 }] },
      { label: 'Marrón', description: 'Graves más marcados que en el rosa.', minutes: 2, fade: 4, tracks: [{ sound: 'brown', level: 70 }] },
      { label: 'Azul', description: 'Más energía a medida que sube la frecuencia.', minutes: 2, fade: 4, tracks: [{ sound: 'blue', level: 70 }] },
      { label: 'Violeta', description: 'Una subida hacia los agudos aún más pronunciada.', minutes: 2, fade: 4, tracks: [{ sound: 'violet', level: 70 }] },
      { label: 'Gris', description: 'Refuerzo en los extremos del espectro.', minutes: 2, fade: 4, tracks: [{ sound: 'grey', level: 70 }] },
      { label: 'Verde', description: 'Concentra su energía alrededor de 500 Hz.', minutes: 2, fade: 4, tracks: [{ sound: 'green', level: 70 }] },
      { label: 'Naranja', description: 'Deja huecos alrededor de las notas musicales.', minutes: 2, fade: 4, tracks: [{ sound: 'orange', level: 70 }] },
    ],
  },
  {
    id: 'waves', label: 'Tonos y ondas', accent: '#a9c7ff',
    presets: [
      { label: 'Sinusoide', description: 'Una sola frecuencia, 220 Hz.', minutes: 1, fade: 3,
        tracks: [{ sound: 'sine', level: 34, frequency: 220 }] },
      { label: 'Triangular', description: '220 Hz con armónicos impares de caída rápida.', minutes: 1, fade: 3,
        tracks: [{ sound: 'triangle', level: 34, frequency: 220 }] },
      { label: 'Diente de sierra', description: '220 Hz con una sucesión de armónicos pares e impares.', minutes: 1, fade: 3,
        tracks: [{ sound: 'sawtooth', level: 34, frequency: 220 }] },
      { label: 'Cuadrada', description: '220 Hz con armónicos impares más presentes.', minutes: 1, fade: 3,
        tracks: [{ sound: 'square', level: 34, frequency: 220 }] },
      { label: 'Pulso estrecho', description: '220 Hz con un pulso que ocupa el 15 % del ciclo.', minutes: 1, fade: 3,
        tracks: [{ sound: 'pulse', level: 34, frequency: 220, duty: 15 }] },
      { label: 'Onda aditiva', description: 'Construida con la fundamental y dos armónicos impares.', minutes: 1, fade: 3,
        tracks: [{ sound: 'additive', level: 34, frequency: 220, harmonics: [1, 0, .35, 0, .15, 0, 0, 0] }] },
    ],
  },
  {
    id: 'harmony', label: 'Intervalos y batidos', accent: '#a9c7ff',
    presets: [
      { label: 'Intervalo de quinta', description: 'Dos tonos, de 220 y 330 Hz, en proporción 3:2.', minutes: 5, fade: 5,
        tracks: [{ sound: 'sine', level: 32, frequency: 220 }, { sound: 'triangle', level: 26, frequency: 330 }] },
      { label: 'Batido lento', description: 'Dos sinusoides, 220 y 223 Hz, producen tres pulsos por segundo.', minutes: 1, fade: 3,
        tracks: [{ sound: 'sine', level: 26, frequency: 220 }, { sound: 'sine', level: 26, frequency: 223 }] },
      { label: 'Acorde suspendido', description: '220, 293 y 330 Hz con timbres suaves e impares.', minutes: 3, fade: 10,
        tracks: [{ sound: 'soft', level: 29, frequency: 220 }, { sound: 'hollow', level: 24, frequency: 293 },
          { sound: 'sine', level: 23, frequency: 330 }] },
    ],
  },
];
