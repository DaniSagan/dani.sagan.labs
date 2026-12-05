import type { NatureSound } from './nature-sources';

export const NATURE_SAMPLE_RATE = 24000;
const LOOP_SECONDS = 48;
const CROSSFADE_SECONDS = 1.2;
const TAU = 2 * Math.PI;

const BEDS: Partial<Record<NatureSound, {
  rumble: number; body: number; air: number; wash: number; motion: 'gust' | 'waves' | 'steady';
}>> = {
  breeze:  { rumble: .23, body: .19, air: .06, wash: 0, motion: 'gust' },
  wind:    { rumble: .61, body: .37, air: .04, wash: 0, motion: 'gust' },
  surf:    { rumble: .56, body: .30, air: .19, wash: .11, motion: 'waves' },
  drizzle: { rumble: 0, body: .09, air: .20, wash: .08, motion: 'steady' },
  rain:    { rumble: .07, body: .21, air: .29, wash: .13, motion: 'steady' },
  stream:  { rumble: 0, body: .19, air: .21, wash: .08, motion: 'steady' },
  leaves:  { rumble: 0, body: .04, air: .12, wash: .05, motion: 'gust' },
};

const EVENTS: Partial<Record<NatureSound, {
  rate: number; duration: number; pitch: number; strength: number; sweep: number; roughness: number;
}>> = {
  drizzle: { rate: 13, duration: .026, pitch: 1250, strength: .11, sweep: .25, roughness: .64 },
  rain:    { rate: 36, duration: .022, pitch: 1500, strength: .13, sweep: .20, roughness: .77 },
  drops:   { rate: 2.8, duration: .065, pitch: 970, strength: .23, sweep: .46, roughness: .35 },
  stream:  { rate: 24, duration: .032, pitch: 710, strength: .11, sweep: .73, roughness: .32 },
  leaves:  { rate: 9, duration: .067, pitch: 2150, strength: .12, sweep: .36, roughness: .87 },
};

function between(min: number, max: number): number {
  return min + (max - min) * Math.random();
}

function bedEnvelope(time: number, motion: 'gust' | 'waves' | 'steady'): [number, number] {
  if (motion === 'waves') {
    const cycle = .119 * time + .18 * Math.sin(TAU * time / 29);
    const swell = (.5 + .5 * Math.sin(TAU * cycle)) ** 1.5;
    const foam = (.5 + .5 * Math.sin(TAU * cycle - .9)) ** 2.5;
    return [.12 + .88 * swell, .08 + .92 * foam];
  }
  const slow = .54 + .23 * Math.sin(TAU * time / 11.1) +
    .14 * Math.sin(TAU * time / 5.3) + .09 * Math.sin(TAU * time / 2.9);
  if (motion === 'gust') return [.14 + .86 * slow ** 1.8, .16 + .84 * slow ** 2.6];
  return [.79 + .21 * slow, .75 + .25 * slow];
}

function addBed(target: Float32Array, profile: NonNullable<typeof BEDS[NatureSound]>, delay: number): void {
  const rate = NATURE_SAMPLE_RATE;
  const crossfade = Math.round(CROSSFADE_SECONDS * rate);
  const blend = new Float32Array(crossfade);
  // Parallel one-pole filters shape the wind body, middle band and brighter wash.
  const alpha = (frequency: number) => 1 - Math.exp(-TAU * frequency / rate);
  const bassAlpha = alpha(135);
  const bodyAlpha = alpha(700);
  const airAlpha = alpha(3200);
  let bass = 0;
  let body = 0;
  let air = 0;
  let lowEnvelope = 0;
  let highEnvelope = 0;
  let lowStep = 0;
  let highStep = 0;
  const interval = 128;
  for (let index = 0; index < target.length + crossfade; index++) {
    if (index % interval === 0) {
      [lowEnvelope, highEnvelope] = bedEnvelope(index / rate + delay, profile.motion);
      const [nextLow, nextHigh] = bedEnvelope((index + interval) / rate + delay, profile.motion);
      lowStep = (nextLow - lowEnvelope) / interval;
      highStep = (nextHigh - highEnvelope) / interval;
    }
    const white = between(-1, 1);
    bass += bassAlpha * (white - bass);
    body += bodyAlpha * (white - body);
    air += airAlpha * (white - air);
    const sample = lowEnvelope * (profile.rumble * bass + profile.body * (body - bass)) +
      highEnvelope * (profile.air * (air - body) + profile.wash * (white - air));
    if (index < target.length) target[index] = sample;
    else blend[index - target.length] = sample;
    lowEnvelope += lowStep;
    highEnvelope += highStep;
  }
  for (let index = 0; index < crossfade; index++) {
    const mix = .5 - .5 * Math.cos(Math.PI * index / crossfade);
    target[index] = blend[index] * (1 - mix) + target[index] * mix;
  }
}

function stereoEvent(left: Float32Array, right: Float32Array, time: number, duration: number, pan: number,
  sample: (position: number) => number): void {
  const count = Math.round(duration * NATURE_SAMPLE_RATE);
  let index = Math.floor(time * NATURE_SAMPLE_RATE) % left.length;
  const leftGain = Math.sqrt((1 - pan) / 2);
  const rightGain = Math.sqrt((1 + pan) / 2);
  for (let step = 0; step < count; step++) {
    const value = sample(step / count);
    left[index] += value * leftGain;
    right[index] += value * rightGain;
    if (++index === left.length) index = 0;
  }
}

function addImpacts(left: Float32Array, right: Float32Array, profile: NonNullable<typeof EVENTS[NatureSound]>): void {
  for (let time = between(0, .35); time < LOOP_SECONDS; time += between(.25, 2) / profile.rate) {
    const duration = profile.duration * between(.53, 1.55);
    const pitch = profile.pitch * between(.52, 1.64);
    const strength = profile.strength * between(.14, .91);
    const cycles = pitch * duration;
    let filtered = 0;
    stereoEvent(left, right, time, duration, between(-.85, .85), position => {
      filtered += .31 * (between(-1, 1) - filtered);
      const tone = Math.sin(TAU * cycles * position * (1 - profile.sweep * position / 2));
      const envelope = Math.min(1, position * 13) * Math.exp(-5.4 * position) * (1 - position);
      return strength * envelope * ((1 - profile.roughness) * tone + profile.roughness * filtered);
    });
  }
}

function addCalls(left: Float32Array, right: Float32Array, birds: boolean): void {
  const gap = birds ? [1.8, 5.5] : [.55, 1.7];
  for (let time = between(0, 1.4); time < LOOP_SECONDS; time += between(gap[0], gap[1])) {
    const count = Math.floor(between(2, birds ? 6 : 8));
    const pitch = birds ? between(960, 2200) : between(2850, 3750);
    const pan = between(-.74, .74);
    let onset = time;
    for (let note = 0; note < count; note++) {
      const duration = birds ? between(.075, .23) : between(.035, .064);
      const cycles = pitch * duration * (birds ? between(.81, 1.27) : 1);
      const sweep = birds ? between(-.29, .55) : between(-.04, .08);
      const strength = birds ? between(.034, .078) : between(.018, .035);
      stereoEvent(left, right, onset, duration, pan, position => {
        const phase = TAU * cycles * position * (1 + sweep * position);
        const envelope = Math.sin(Math.PI * position) ** 2;
        const trill = birds ? .78 + .22 * Math.sin(TAU * position * 5) : 1;
        return strength * envelope * trill * (Math.sin(phase) + .12 * Math.sin(2 * phase));
      });
      onset += duration + (birds ? between(.035, .16) : between(.02, .055));
    }
  }
}

export function renderNature(sound: NatureSound): [Float32Array, Float32Array] {
  const length = LOOP_SECONDS * NATURE_SAMPLE_RATE;
  const left = new Float32Array(length);
  const right = new Float32Array(length);
  const bed = BEDS[sound];
  if (bed) {
    addBed(left, bed, 0);
    addBed(right, bed, .27);
  }
  const impacts = EVENTS[sound];
  if (impacts) addImpacts(left, right, impacts);
  if (sound === 'birds' || sound === 'crickets') addCalls(left, right, sound === 'birds');
  return [left, right];
}
