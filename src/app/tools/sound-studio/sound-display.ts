import { SoundEngine } from './sound-engine';

export type DisplayMode = 'spectrum' | 'waveform';

export const FREQUENCY_TICKS = [
  { value: 20, label: '20' }, { value: 100, label: '100' }, { value: 500, label: '500' },
  { value: 2000, label: '2k' }, { value: 10000, label: '10k' }, { value: 20000, label: '20k' },
];
export const LEVEL_TICKS = ['0', '−30', '−60', '−90', '−120'];

export function frequencyPosition(hz: number): number {
  return Math.log(hz / 20) / Math.log(1000);
}

export class SoundDisplay {
  private readonly bins = new Float32Array(4096);
  private readonly samples = new Float32Array(1024);

  draw(canvas: HTMLCanvasElement, mode: DisplayMode, engine?: SoundEngine): void {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = '#7582a72b';
    const verticals = mode === 'spectrum' ? FREQUENCY_TICKS.map(tick => frequencyPosition(tick.value)) : [0, .25, .5, .75, 1];
    ctx.beginPath();
    for (const fraction of verticals) {
      ctx.moveTo(fraction * (width - 1) + .5, 0);
      ctx.lineTo(fraction * (width - 1) + .5, height);
    }
    for (const fraction of [.25, .5, .75]) {
      ctx.moveTo(0, fraction * height);
      ctx.lineTo(width, fraction * height);
    }
    ctx.stroke();
    if (!engine) return;
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, '#9ba6ff');
    gradient.addColorStop(.58, '#81e6e2');
    gradient.addColorStop(1, '#eab9de');
    ctx.strokeStyle = gradient;
    ctx.lineWidth = ratio * 1.7;
    ctx.beginPath();
    if (mode === 'spectrum') this.traceSpectrum(ctx, width, height, engine);
    else this.traceWaveform(ctx, width, height, engine);
    ctx.stroke();
    if (mode === 'spectrum') {
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      const fill = ctx.createLinearGradient(0, 0, 0, height);
      fill.addColorStop(0, '#81e6e259');
      fill.addColorStop(1, '#81e6e204');
      ctx.fillStyle = fill;
      ctx.fill();
    }
  }

  private traceSpectrum(ctx: CanvasRenderingContext2D, width: number, height: number, engine: SoundEngine): void {
    engine.spectrum.getFloatFrequencyData(this.bins);
    const hzPerBin = engine.context.sampleRate / engine.spectrum.fftSize;
    const columns = Math.min(500, width);
    for (let column = 0; column <= columns; column++) {
      const from = Math.round(20 * 1000 ** (column / columns) / hzPerBin);
      const to = Math.round(20 * 1000 ** ((column + 1) / columns) / hzPerBin);
      let level = -120;
      for (let bin = from; bin <= Math.min(to, this.bins.length - 1); bin++) {
        level = Math.max(level, this.bins[bin]);
      }
      const y = height * (1 - Math.min(1, (level + 120) / 120));
      ctx.lineTo(width * column / columns, y);
    }
  }

  private traceWaveform(ctx: CanvasRenderingContext2D, width: number, height: number, engine: SoundEngine): void {
    engine.waveform.getFloatTimeDomainData(this.samples);
    for (let index = 0; index < this.samples.length; index++) {
      const amplitude = Math.max(-1, Math.min(1, this.samples[index] * 4));
      ctx.lineTo(index * width / (this.samples.length - 1), height * (.5 - .5 * amplitude));
    }
  }
}
