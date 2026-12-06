import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, HostListener, NgZone, OnDestroy, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SoundDisplay, DisplayMode, FREQUENCY_TICKS, LEVEL_TICKS, frequencyPosition } from './sound-display';
import { SoundEngine } from './sound-engine';
import { BROADBAND_BY_ID, NOISES, Sound, Track, WAVES, trackDefaults } from './sound-model';
import { NATURE } from './nature-sources';
import { SOUND_PRESETS, SoundPreset } from './sound-presets';

@Component({
  selector: 'app-sound-studio',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './sound-studio.component.html',
  styleUrls: ['./sound-studio.component.css', './sound-monitor.css', './sound-presets.css'],
})
export class SoundStudioComponent implements AfterViewInit, OnDestroy {
  @ViewChild('scope', { static: true }) private scope!: ElementRef<HTMLCanvasElement>;
  readonly noises = NOISES;
  readonly nature = NATURE;
  readonly waves = WAVES;
  readonly broadband = BROADBAND_BY_ID;
  readonly presetGroups = SOUND_PRESETS;
  presetGroup = this.presetGroups[0];
  selectedPreset: SoundPreset | undefined = this.presetGroup.presets[0];
  readonly ticks = FREQUENCY_TICKS;
  readonly levels = LEVEL_TICKS;
  readonly position = frequencyPosition;
  readonly maxTracks = 8;
  private serial = 0;
  tracks = this.presetTracks(this.presetGroup.presets[0]);
  master = 100;
  detail = 100;
  minutes = this.presetGroup.presets[0].minutes;
  fade = this.presetGroup.presets[0].fade;
  night = false;
  mode: DisplayMode = 'spectrum';
  state: 'idle' | 'loading' | 'playing' = 'idle';
  status = 'Listo para reproducir';
  error = '';
  countdown = this.formatTime(this.minutes * 60);
  progress = 0;
  screenWakeState: 'idle' | 'active' | 'unavailable' = 'idle';
  private engine?: SoundEngine;
  private screenWakeLock?: WakeLockSentinel;
  private requestingScreenWakeLock = false;
  private revision = 0;
  private frame = 0;
  private clock = 0;
  private observer?: ResizeObserver;
  private readonly display = new SoundDisplay();
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  constructor(private readonly zone: NgZone) {}

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      this.observer = new ResizeObserver(() => this.draw());
      this.observer.observe(this.scope.nativeElement);
      this.clock = window.setInterval(() => {
        if (this.state === 'playing') this.zone.run(() => this.refreshClock());
      }, 200);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    cancelAnimationFrame(this.frame);
    clearInterval(this.clock);
    this.engine?.close(true);
    this.engine = undefined;
    this.releaseScreenWakeLock();
  }

  @HostListener('document:visibilitychange')
  onVisibilityChange(): void {
    if (document.visibilityState !== 'visible') {
      this.releaseScreenWakeLock();
    } else if (this.state === 'playing') {
      this.refreshClock();
      void this.keepScreenAwake();
    }
  }

  togglePlayback(): void {
    if (this.engine) {
      this.stop('Reproducción detenida');
      return;
    }
    void this.startPlayback();
  }

  playPreset(preset: SoundPreset): void {
    if (this.selectedPreset === preset && this.state !== 'idle') {
      this.stop('Reproducción detenida');
      return;
    }
    this.selectedPreset = preset;
    this.tracks = this.presetTracks(preset);
    this.minutes = preset.minutes;
    this.fade = preset.fade;
    this.engine?.prepare();
    void this.startPlayback();
  }

  stop(message: string, finished = false): void {
    this.engine?.close();
    this.engine = undefined;
    this.state = 'idle';
    this.releaseScreenWakeLock();
    this.status = message;
    cancelAnimationFrame(this.frame);
    this.progress = finished ? 1 : 0;
    this.countdown = this.formatTime(finished ? 0 : this.minutes ? this.minutes * 60 : Infinity);
    this.draw();
  }

  updateTrack(id: number, patch: Partial<Track>): void {
    this.selectedPreset = undefined;
    this.tracks = this.tracks.map(track => track.id === id ? { ...track, ...patch } : track);
    void this.sync();
  }

  setFrequency(track: Track, field: 'frequency' | 'low' | 'high', input: HTMLInputElement): void {
    const min = field === 'high' ? track.low + 1 : 20;
    const max = field === 'low' ? track.high - 1 : 20000;
    const value = Number.isFinite(input.valueAsNumber)
      ? Math.round(Math.max(min, Math.min(max, input.valueAsNumber))) : track[field];
    input.value = String(value);
    this.updateTrack(track.id, { [field]: value });
  }

  setHarmonic(track: Track, index: number, value: number): void {
    const harmonics = [...track.harmonics];
    harmonics[index] = value;
    this.updateTrack(track.id, { harmonics });
  }

  tune(track: Track, position: number): void {
    this.updateTrack(track.id, { frequency: Math.round(20 * 1000 ** (position / 1000)) });
  }

  trackId(_index: number, track: Track): number { return track.id; }
  harmonicIndex(index: number): number { return index; }

  add(sound: Sound): void {
    if (this.tracks.length >= this.maxTracks) return;
    this.selectedPreset = undefined;
    this.tracks = [...this.tracks, this.newTrack(sound, this.broadband.has(sound) ? 55 : 25)];
    void this.sync();
  }

  remove(id: number): void {
    this.selectedPreset = undefined;
    this.tracks = this.tracks.filter(track => track.id !== id);
    if (!this.tracks.length && this.engine) this.stop('Mezcla vacía');
    else void this.sync();
  }

  setDuration(input: HTMLInputElement): void {
    this.selectedPreset = undefined;
    this.minutes = this.clampInput(input, this.minutes, 720);
    this.updateTimer();
  }

  setFade(input: HTMLInputElement): void {
    this.selectedPreset = undefined;
    this.fade = this.clampInput(input, this.fade, 300);
    this.updateTimer();
  }

  setMaster(value: number): void {
    this.master = value;
    this.engine?.setVolume(value);
  }

  get hasDetail(): boolean {
    return this.tracks.some(track => track.detail);
  }

  setDetail(value: number): void {
    this.detail = value;
    this.engine?.setDetail(value);
  }

  setMode(mode: DisplayMode): void {
    this.mode = mode;
    this.draw();
  }

  toggleNight(): void {
    this.night = !this.night;
    this.draw();
  }

  private newTrack(sound: Sound, level: number): Track {
    return trackDefaults(++this.serial, sound, level);
  }

  private presetTracks(preset: SoundPreset): Track[] {
    return preset.tracks.map(track => {
      const defaults = this.newTrack(track.sound, track.level);
      return { ...defaults, ...track, harmonics: track.harmonics?.slice() ?? defaults.harmonics };
    });
  }

  private async startPlayback(): Promise<void> {
    let engine = this.engine;
    this.error = '';
    this.state = 'loading';
    this.status = 'Preparando el audio…';
    cancelAnimationFrame(this.frame);
    this.refreshClock();
    try {
      engine = this.engine ??= new SoundEngine();
      engine.setVolume(this.master);
      engine.setDetail(this.detail);
      if (engine.context.state !== 'running') await engine.resume();
      if (this.engine === engine) await this.sync();
    } catch {
      if (this.engine === engine) this.playbackError();
    }
  }

  private async sync(): Promise<void> {
    const engine = this.engine;
    if (!engine) return;
    const revision = ++this.revision;
    try {
      await engine.sync(this.tracks);
      if (this.engine !== engine || revision !== this.revision) return;
      if (this.state === 'loading' && engine.context.state === 'running') {
        engine.begin(this.minutes * 60, this.fade);
        this.state = 'playing';
        this.status = 'En reproducción';
        void this.keepScreenAwake();
        this.animate();
        this.refreshClock();
      }
    } catch {
      if (this.engine === engine && revision === this.revision) this.playbackError();
    }
  }

  private playbackError(): void {
    this.stop('Audio no disponible');
    this.error = 'No se pudo iniciar o actualizar el audio. Vuelve a pulsar Reproducir para reintentarlo.';
  }

  private get shouldKeepScreenAwake(): boolean {
    return !!this.engine && this.state === 'playing' && document.visibilityState === 'visible';
  }

  private async keepScreenAwake(): Promise<void> {
    if (!this.shouldKeepScreenAwake || this.requestingScreenWakeLock || this.screenWakeLock) return;
    if (!navigator.wakeLock) {
      this.screenWakeState = 'unavailable';
      return;
    }

    this.requestingScreenWakeLock = true;
    try {
      const lock = await navigator.wakeLock.request('screen');
      if (!this.shouldKeepScreenAwake) {
        void lock.release().catch(() => undefined);
        return;
      }
      if (lock.released) {
        this.screenWakeState = 'unavailable';
        return;
      }
      this.screenWakeLock = lock;
      this.screenWakeState = 'active';
      lock.addEventListener('release', () => {
        if (this.screenWakeLock !== lock) return;
        this.screenWakeLock = undefined;
        this.screenWakeState = this.shouldKeepScreenAwake ? 'unavailable' : 'idle';
      }, { once: true });
    } catch {
      if (this.shouldKeepScreenAwake) this.screenWakeState = 'unavailable';
    } finally {
      this.requestingScreenWakeLock = false;
    }
  }

  private releaseScreenWakeLock(): void {
    const lock = this.screenWakeLock;
    this.screenWakeLock = undefined;
    this.screenWakeState = 'idle';
    if (lock && !lock.released) void lock.release().catch(() => undefined);
  }

  private updateTimer(): void {
    this.engine?.schedule(this.minutes * 60, this.fade);
    this.refreshClock();
  }

  private refreshClock(): void {
    const active = this.state === 'playing' ? this.engine : undefined;
    if (active?.remaining === 0) {
      this.stop('Temporizador finalizado', true);
      return;
    }
    this.progress = active?.progress ?? 0;
    this.countdown = this.formatTime(active?.remaining ?? (this.minutes ? this.minutes * 60 : Infinity));
  }

  private formatTime(seconds: number): string {
    if (!Number.isFinite(seconds)) return '∞';
    const remaining = Math.ceil(seconds);
    const minutes = Math.floor(remaining / 60);
    return `${minutes}:${String(remaining % 60).padStart(2, '0')}`;
  }

  private clampInput(input: HTMLInputElement, fallback: number, max: number): number {
    const value = Number.isFinite(input.valueAsNumber) ? Math.min(max, Math.max(0, input.valueAsNumber)) : fallback;
    input.value = String(value);
    return value;
  }

  private draw(): void {
    this.display.draw(this.scope.nativeElement, this.mode, this.night || this.reducedMotion.matches ? undefined : this.engine);
  }

  private animate(): void {
    this.zone.runOutsideAngular(() => {
      let previous = 0;
      const frame = (time: number) => {
        if (time - previous >= 32 && !this.night && !this.reducedMotion.matches) {
          this.draw();
          previous = time;
        }
        this.frame = requestAnimationFrame(frame);
      };
      this.frame = requestAnimationFrame(frame);
    });
  }
}
