import { Track } from './sound-model';

type PresetTrack = Pick<Track, 'sound' | 'level'> &
  Partial<Pick<Track, 'frequency' | 'low' | 'high' | 'pan' | 'slope' | 'duty' | 'harmonics'>>;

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
    id: 'landscapes', label: 'Paisajes naturales', accent: '#a9dfbf',
    presets: [
      { label: 'Brisa entre hojas', description: 'Ráfagas ligeras y hojas que crujen suavemente.', minutes: 25, fade: 60,
        tracks: [{ sound: 'breeze', level: 76 }, { sound: 'leaves', level: 53, high: 4700 }] },
      { label: 'Viento de montaña', description: 'Viento grave que sube y cae, con poco siseo.', minutes: 30, fade: 90,
        tracks: [{ sound: 'wind', level: 79, high: 2300 }, { sound: 'breeze', level: 38, pan: -18 }] },
      { label: 'Pinar de altura', description: 'Viento lejano, hojas y llamadas de pájaros espaciadas.', minutes: 30, fade: 90,
        tracks: [{ sound: 'wind', level: 64, high: 1800 }, { sound: 'leaves', level: 44, pan: -20 },
          { sound: 'birds', level: 35, pan: 22 }] },
      { label: 'Llovizna en el jardín', description: 'Gotas ligeras sobre hojas, con aire entre las ráfagas.', minutes: 25, fade: 60,
        tracks: [{ sound: 'drizzle', level: 78 }, { sound: 'leaves', level: 41, high: 4100 }] },
      { label: 'Lluvia tras la ventana', description: 'Una cortina de lluvia apagada, con gotas más próximas.', minutes: 40, fade: 120,
        tracks: [{ sound: 'rain', level: 78, high: 2350 }, { sound: 'drops', level: 38, high: 2150 }] },
      { label: 'Lluvia en el bosque', description: 'Lluvia abierta con un fondo de hojas húmedas.', minutes: 35, fade: 90,
        tracks: [{ sound: 'rain', level: 77, high: 6900 }, { sound: 'leaves', level: 43, pan: 19 }] },
      { label: 'Gotas bajo el alero', description: 'Gotas espaciadas sobre una llovizna tenue.', minutes: 20, fade: 60,
        tracks: [{ sound: 'drops', level: 66 }, { sound: 'drizzle', level: 47, high: 3200 }] },
      { label: 'Olas en la orilla', description: 'El agua crece, rompe y retrocede lentamente.', minutes: 35, fade: 90,
        tracks: [{ sound: 'surf', level: 84 }] },
      { label: 'Costa al atardecer', description: 'Oleaje más apagado, acompañado de una brisa leve.', minutes: 40, fade: 120,
        tracks: [{ sound: 'surf', level: 80, high: 2800 }, { sound: 'breeze', level: 54, pan: 18 }] },
      { label: 'Arroyo entre piedras', description: 'Agua constante con burbujas pequeñas y rápidas.', minutes: 30, fade: 80,
        tracks: [{ sound: 'stream', level: 81 }, { sound: 'drops', level: 34, low: 180, high: 4300 }] },
      { label: 'Valle con río', description: 'Agua más distante con ráfagas graves en segundo plano.', minutes: 35, fade: 100,
        tracks: [{ sound: 'stream', level: 77, high: 2500 }, { sound: 'wind', level: 58, high: 1350 }] },
      { label: 'Bosque al amanecer', description: 'Pájaros intermitentes, hojas y una brisa tranquila.', minutes: 25, fade: 70,
        tracks: [{ sound: 'birds', level: 56 }, { sound: 'leaves', level: 56, high: 4600 }, { sound: 'breeze', level: 47 }] },
      { label: 'Bosque de noche', description: 'Grillos espaciados con un rumor suave de hojas.', minutes: 45, fade: 150,
        tracks: [{ sound: 'crickets', level: 57 }, { sound: 'leaves', level: 56, high: 2400 }, { sound: 'breeze', level: 44 }] },
      { label: 'Claro después de la lluvia', description: 'Gotas sueltas, hojas y algún reclamo de pájaro.', minutes: 20, fade: 55,
        tracks: [{ sound: 'drops', level: 54, high: 3800 }, { sound: 'birds', level: 45 }, { sound: 'leaves', level: 46 }] },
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
      { label: 'Intervalo de quinta', description: 'Dos tonos, de 220 y 330 Hz, en proporción 3:2.', minutes: 5, fade: 5,
        tracks: [{ sound: 'sine', level: 32, frequency: 220 }, { sound: 'triangle', level: 26, frequency: 330 }] },
      { label: 'Batido lento', description: 'Dos sinusoides, 220 y 223 Hz, producen tres pulsos por segundo.', minutes: 1, fade: 3,
        tracks: [{ sound: 'sine', level: 26, frequency: 220 }, { sound: 'sine', level: 26, frequency: 223 }] },
      { label: 'Acorde suspendido', description: '220, 293 y 330 Hz con timbres suaves e impares.', minutes: 3, fade: 10,
        tracks: [{ sound: 'soft', level: 29, frequency: 220 }, { sound: 'hollow', level: 24, frequency: 293 },
          { sound: 'sine', level: 23, frequency: 330 }] },
      { label: 'Onda aditiva', description: 'Construida con la fundamental y dos armónicos impares.', minutes: 1, fade: 3,
        tracks: [{ sound: 'additive', level: 34, frequency: 220, harmonics: [1, 0, .35, 0, .15, 0, 0, 0] }] },
    ],
  },
];
