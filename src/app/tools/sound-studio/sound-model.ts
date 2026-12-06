import { NATURE, NatureSound } from './nature-sources';

export const NOISES = [
  { id: 'white', label: 'Blanco', detail: 'Potencia constante por hercio', color: '#f1f0ff', slope: 0 },
  { id: 'pink', label: 'Rosa', detail: 'Potencia constante por octava', color: '#ff9dbe', slope: -1 },
  { id: 'brown', label: 'Marrón / rojo', detail: 'Graves profundos', color: '#f5ae81', slope: -2 },
  { id: 'blue', label: 'Azul', detail: 'Agudos brillantes', color: '#85caff', slope: 1 },
  { id: 'violet', label: 'Violeta', detail: 'Más peso en los agudos', color: '#c4a4ff', slope: 2 },
  { id: 'grey', label: 'Gris', detail: 'Compensación auditiva aproximada', color: '#b2bdcc', slope: 0 },
  { id: 'green', label: 'Verde', detail: 'Banda media centrada en 500 Hz', color: '#8de8b7', slope: 0 },
  { id: 'orange', label: 'Naranja', detail: 'Huecos en las frecuencias de las notas', color: '#ffc082', slope: 0 },
  { id: 'black', label: 'Negro', detail: 'Silencio de referencia', color: '#a5a9c8', slope: 0 },
  { id: 'slope', label: 'Pendiente libre', detail: 'Potencia proporcional a fᵝ', color: '#71e2dd', slope: 0 },
] as const;

export const WAVES = [
  { id: 'sine', label: 'Sinusoidal' },
  { id: 'triangle', label: 'Triangular' },
  { id: 'sawtooth', label: 'Diente de sierra' },
  { id: 'square', label: 'Cuadrada' },
  { id: 'pulse', label: 'Pulso ajustable' },
  { id: 'soft', label: 'Armónicos suaves' },
  { id: 'hollow', label: 'Armónicos impares' },
  { id: 'additive', label: 'Aditiva (8 armónicos)' },
] as const;

export type Sound = typeof NOISES[number]['id'] | typeof WAVES[number]['id'] | NatureSound;

export interface Track {
  detail?: boolean;
  id: number;
  sound: Sound;
  level: number;
  pan: number;
  mute: boolean;
  solo: boolean;
  frequency: number;
  low: number;
  high: number;
  slope: number;
  duty: number;
  harmonics: number[];
}

export const BROADBAND_BY_ID = new Map<Sound, typeof NOISES[number] | typeof NATURE[number]>(
  [...NOISES, ...NATURE].map(source => [source.id, source]),
);

export function trackDefaults(id: number, sound: Sound, level: number): Track {
  return { id, sound, level, pan: 0, mute: false, solo: false, frequency: 220,
    low: 25, high: 18000, slope: 0, duty: 25, harmonics: [1, .35, .15, 0, 0, 0, 0, 0] };
}

export function customWave(context: AudioContext, track: Track): PeriodicWave {
  const imaginary = new Float32Array(65);
  for (let harmonic = 1; harmonic < imaginary.length; harmonic++) {
    if (track.sound === 'pulse') {
      // The rectangular pulse is centered on zero phase and uses cosine coefficients.
      imaginary[harmonic] = Math.sin(Math.PI * harmonic * track.duty / 100) / harmonic;
    } else if (track.sound === 'additive') {
      imaginary[harmonic] = track.harmonics[harmonic - 1] ?? 0;
    } else if (track.sound === 'soft') {
      imaginary[harmonic] = 1 / harmonic ** 3;
    } else if (harmonic % 2 === 1) {
      imaginary[harmonic] = 1 / harmonic ** 1.5;
    }
  }
  if (track.sound === 'pulse') return context.createPeriodicWave(imaginary, new Float32Array(imaginary.length));
  return context.createPeriodicWave(new Float32Array(imaginary.length), imaginary);
}
