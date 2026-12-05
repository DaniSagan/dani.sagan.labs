/// <reference lib="webworker" />

import { NATURE_SAMPLE_RATE, renderNature } from './nature-audio';
import { NATURE } from './nature-sources';

const length = 2 ** 19;

// Inverse FFT of a Hermitian spectrum. Matching bins make the result periodic.
function inverse(real: Float64Array, imaginary: Float64Array): void {
  for (let index = 1, reversed = 0; index < length; index++) {
    let bit = length >> 1;
    while (reversed & bit) {
      reversed ^= bit;
      bit >>= 1;
    }
    reversed ^= bit;
    if (index >= reversed) continue;
    [real[index], real[reversed]] = [real[reversed], real[index]];
    [imaginary[index], imaginary[reversed]] = [imaginary[reversed], imaginary[index]];
  }
  for (let size = 2; size <= length; size *= 2) {
    const half = size / 2;
    for (let bin = 0; bin < half; bin++) {
      const angle = 2 * Math.PI * bin / size;
      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      for (let left = bin; left < length; left += size) {
        const right = left + half;
        const r = real[right] * cosine - imaginary[right] * sine;
        const i = real[right] * sine + imaginary[right] * cosine;
        real[right] = real[left] - r;
        imaginary[right] = imaginary[left] - i;
        real[left] += r;
        imaginary[left] += i;
      }
    }
  }
}

function amplitude(frequency: number, sound: string, slope: number): number {
  if (sound === 'orange') {
    const semitones = 12 * Math.log2(frequency / 440);
    const distance = Math.abs(semitones - Math.round(semitones));
    const transition = Math.max(0, Math.min(1, (distance - .12) / .13));
    return .5 - .5 * Math.cos(Math.PI * transition);
  }
  if (sound === 'green') {
    const octaves = Math.log2(frequency / 500);
    return Math.exp(-octaves * octaves / 1.6);
  }
  if (sound === 'grey') {
    const square = frequency * frequency;
    const weighting = 12194 ** 2 * square ** 2 /
      ((square + 20.6 ** 2) * Math.sqrt((square + 107.7 ** 2) * (square + 737.9 ** 2)) * (square + 12194 ** 2));
    return 1 / Math.max(.12, weighting);
  }
  return (frequency / 1000) ** (slope / 2);
}

function channel(weights: Float64Array): Float32Array {
  const real = new Float64Array(length);
  const imaginary = new Float64Array(length);
  for (let bin = 1; bin < weights.length; bin++) {
    const phase = Math.random() * 2 * Math.PI;
    real[bin] = real[length - bin] = weights[bin] * Math.cos(phase);
    imaginary[bin] = weights[bin] * Math.sin(phase);
    imaginary[length - bin] = -imaginary[bin];
  }
  inverse(real, imaginary);
  let peak = 1;
  let energy = 0;
  for (const sample of real) {
    peak = Math.max(peak, Math.abs(sample));
    energy += sample * sample;
  }
  const scale = Math.min(.95 / peak, .19 / Math.sqrt(energy / length));
  return Float32Array.from(real, value => value * scale);
}

addEventListener('message', ({ data }) => {
  const { id, rate, sound, slope } = data;
  try {
    const texture = NATURE.find(source => source.id === sound);
    if (texture) {
      const [left, right] = renderNature(texture.id);
      postMessage({ id, rate: NATURE_SAMPLE_RATE, left, right }, [left.buffer, right.buffer]);
      return;
    }
    const weights = new Float64Array(length / 2);
    for (let bin = 1; bin < weights.length; bin++) {
      const frequency = bin * rate / length;
      weights[bin] = amplitude(Math.max(20, frequency), sound, slope);
    }
    const left = channel(weights);
    const right = channel(weights);
    postMessage({ id, rate, left, right }, [left.buffer, right.buffer]);
  } catch {
    postMessage({ id, failed: true });
  }
});
