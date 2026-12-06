import { BROADBAND_BY_ID, customWave, Track } from './sound-model';

interface Voice {
  track: Track;
  source: AudioScheduledSourceNode;
  level: GainNode;
  pan: StereoPannerNode;
  highpass?: BiquadFilterNode;
  lowpass?: BiquadFilterNode;
}

interface NoiseResult {
  id: string;
  failed?: boolean;
  rate: number;
  left: Float32Array;
  right: Float32Array;
}

export class SoundEngine {
  readonly context = new AudioContext();
  readonly spectrum = this.context.createAnalyser();
  readonly waveform = this.context.createAnalyser();
  private readonly master = this.context.createGain();
  private readonly gate = this.context.createGain();
  private readonly voices = new Map<number, Voice>();
  private readonly desired = new Map<number, Track>();
  private readonly cache = new Map<string, AudioBuffer>();
  private readonly pending = new Map<string, { resolve: (buffer: AudioBuffer) => void; reject: () => void }>();
  private readonly requests = new Map<string, Promise<AudioBuffer>>();
  private worker?: Worker;
  private started = false;
  private closed = false;
  private startTime = 0;
  private span = 0;
  private detail = 1;

  constructor() {
    this.master.gain.value = 0;
    this.gate.gain.value = 0;
    this.spectrum.fftSize = 8192;
    this.spectrum.smoothingTimeConstant = .72;
    this.waveform.fftSize = 1024;
    this.master.connect(this.gate).connect(this.spectrum).connect(this.waveform).connect(this.context.destination);
  }

  get remaining(): number {
    return this.span ? Math.max(0, this.span - (this.context.currentTime - this.startTime)) : Infinity;
  }

  get progress(): number {
    return this.span ? 1 - this.remaining / this.span : 0;
  }

  async resume(): Promise<void> {
    await this.context.resume();
  }

  prepare(): void {
    this.started = false;
    const now = this.context.currentTime;
    this.holdGate(now).linearRampToValueAtTime(0, now + .08);
  }

  begin(seconds: number, fade: number): void {
    this.started = true;
    this.startTime = this.context.currentTime;
    this.schedule(seconds, fade);
  }

  schedule(seconds: number, fade: number): void {
    if (!this.started || this.closed) return;
    this.span = seconds;
    const now = this.context.currentTime;
    const end = this.startTime + seconds;
    const gain = this.holdGate(now);
    if (seconds && end <= now) {
      gain.linearRampToValueAtTime(0, now + .06);
      return;
    }
    const fadeStart = end - Math.min(Math.max(.05, fade), seconds / 2);
    const risingEnd = now + .35;
    if (!seconds || fadeStart > risingEnd) {
      gain.linearRampToValueAtTime(1, risingEnd);
      if (seconds) gain.setValueAtTime(1, fadeStart);
    }
    if (seconds) gain.linearRampToValueAtTime(0, end);
  }

  setVolume(volume: number): void {
    this.smooth(this.master.gain, .8 * (volume / 100) ** 2);
  }

  setDetail(value: number): void {
    this.detail = value / 100;
    this.applyMix();
  }

  async sync(tracks: readonly Track[]): Promise<void> {
    if (this.closed) return;
    this.desired.clear();
    for (const track of tracks) this.desired.set(track.id, track);
    for (const [id, voice] of this.voices) {
      const desired = this.desired.get(id);
      if (desired && this.sourceKey(desired) === this.sourceKey(voice.track)) continue;
      this.retire(voice);
      this.voices.delete(id);
    }
    this.applyMix();
    await Promise.all(tracks.map(track => this.ensureVoice(track)));
  }

  close(immediate = false): void {
    if (this.closed) return;
    this.closed = true;
    this.worker?.terminate();
    this.failPending();
    this.cache.clear();
    const now = this.context.currentTime;
    this.holdGate(now).linearRampToValueAtTime(0, now + .08);
    if (immediate) void this.context.close();
    else setTimeout(() => void this.context.close(), 120);
  }

  private sourceKey(track: Track): string {
    return track.sound === 'slope' ? `slope:${track.slope}` : track.sound;
  }

  private async ensureVoice(initial: Track): Promise<void> {
    const key = this.sourceKey(initial);
    if (initial.sound === 'black' || this.voices.has(initial.id)) return;
    const noise = BROADBAND_BY_ID.get(initial.sound);
    const buffer = noise ? await this.noiseBuffer(key, initial.sound, initial.sound === 'slope' ? initial.slope : noise.slope) : undefined;
    const track = this.desired.get(initial.id);
    if (this.closed || !track || this.sourceKey(track) !== key || this.voices.has(track.id)) return;
    const level = this.context.createGain();
    const pan = this.context.createStereoPanner();
    const source = buffer ? this.context.createBufferSource() : this.context.createOscillator();
    const voice: Voice = { track, source, level, pan };
    level.gain.value = 0;
    level.connect(pan).connect(this.master);
    if (source instanceof AudioBufferSourceNode) {
      source.buffer = buffer!;
      source.loop = true;
      voice.highpass = this.context.createBiquadFilter();
      voice.lowpass = this.context.createBiquadFilter();
      voice.highpass.type = 'highpass';
      voice.lowpass.type = 'lowpass';
      voice.highpass.Q.value = voice.lowpass.Q.value = -3;
      voice.highpass.frequency.value = track.low;
      voice.lowpass.frequency.value = track.high;
      source.connect(voice.highpass).connect(voice.lowpass).connect(level);
      const offset = track.sound === 'surf' || track.sound === 'pebbles' ? 0 : Math.random() * buffer!.duration;
      source.start(0, offset);
    } else {
      source.frequency.value = track.frequency;
      this.setWave(source, track);
      source.connect(level);
      source.start();
    }
    this.voices.set(track.id, voice);
    this.applyMix();
  }

  private applyMix(): void {
    const tracks = [...this.desired.values()];
    const hasSolo = tracks.some(track => track.solo && !track.mute);
    const gain = (track: Track) => track.mute || (hasSolo && !track.solo) || track.sound === 'black'
      ? 0 : (track.level / 100) ** 2;
    const total = Math.max(1, tracks.reduce((sum, track) => sum + gain(track), 0));
    for (const [id, track] of this.desired) {
      const voice = this.voices.get(id);
      if (!voice) continue;
      this.smooth(voice.level.gain, gain(track) * (track.detail ? this.detail : 1) / total);
      this.smooth(voice.pan.pan, track.pan / 100);
      if (voice.highpass && voice.lowpass) {
        this.smooth(voice.highpass.frequency, track.low);
        this.smooth(voice.lowpass.frequency, track.high);
      }
      if (voice.source instanceof OscillatorNode) {
        this.smooth(voice.source.frequency, track.frequency);
        if (voice.track.duty !== track.duty || voice.track.harmonics !== track.harmonics) this.setWave(voice.source, track);
      }
      voice.track = track;
    }
  }

  private setWave(source: OscillatorNode, track: Track): void {
    switch (track.sound) {
      case 'sine': case 'triangle': case 'sawtooth': case 'square':
        source.type = track.sound;
        break;
      default:
        source.setPeriodicWave(customWave(this.context, track));
    }
  }

  private retire(voice: Voice): void {
    this.smooth(voice.level.gain, 0);
    voice.source.onended = () => {
      voice.source.disconnect();
      voice.highpass?.disconnect();
      voice.lowpass?.disconnect();
      voice.level.disconnect();
      voice.pan.disconnect();
    };
    voice.source.stop(this.context.currentTime + .13);
  }

  private smooth(param: AudioParam, value: number): void {
    param.setTargetAtTime(value, this.context.currentTime, .018);
  }

  private holdGate(time: number): AudioParam {
    const gain = this.gate.gain;
    if (typeof gain.cancelAndHoldAtTime === 'function') {
      gain.cancelAndHoldAtTime(time);
    } else {
      const current = gain.value;
      gain.cancelScheduledValues(time);
      gain.setValueAtTime(current, time);
    }
    return gain;
  }

  private noiseBuffer(key: string, sound: string, slope: number): Promise<AudioBuffer> {
    const cached = this.cache.get(key);
    if (cached) return Promise.resolve(cached);
    // Share an in-flight render when several tracks select the same spectrum.
    const request = this.requests.get(key);
    if (request) return request;
    if (!this.worker) {
      this.worker = new Worker(new URL('./noise.worker', import.meta.url), { type: 'module' });
      this.worker.onmessage = ({ data }: MessageEvent<NoiseResult>) => this.receiveNoise(data);
      this.worker.onerror = () => {
        this.worker?.terminate();
        this.worker = undefined;
        this.failPending();
      };
    }
    const rendering = new Promise<AudioBuffer>((resolve, reject) => {
      this.pending.set(key, { resolve, reject });
      this.worker!.postMessage({ id: key, rate: this.context.sampleRate, sound, slope });
    }).finally(() => this.requests.delete(key));
    this.requests.set(key, rendering);
    return rendering;
  }

  private receiveNoise(data: NoiseResult): void {
    const request = this.pending.get(data.id);
    if (!request) return;
    this.pending.delete(data.id);
    if (data.failed) {
      request.reject();
      return;
    }
    const buffer = this.context.createBuffer(2, data.left.length, data.rate);
    buffer.copyToChannel(data.left, 0);
    buffer.copyToChannel(data.right, 1);
    if (this.cache.size >= 8) this.cache.delete(this.cache.keys().next().value!);
    this.cache.set(data.id, buffer);
    request.resolve(buffer);
  }

  private failPending(): void {
    for (const request of this.pending.values()) request.reject();
    this.pending.clear();
  }
}
