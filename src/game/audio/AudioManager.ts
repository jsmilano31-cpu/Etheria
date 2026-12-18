import type { PlayerSettings } from "@/types/game";

type AmbientTheme = "nexus" | "verdant" | null;

/**
 * Procedural Web Audio atmospheric soundscape & SFX synthesizer for ETHERIA.
 * - Zero external network audio dependencies or hotlink breakage
 * - Respects browser autoplay rules (unlocks on first user gesture)
 * - Prevents duplicate overlapping tracks across region transitions
 * - Supports live Master, Music, Ambience, and SFX volume channels
 */
class EtheriaAudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private activeTheme: AmbientTheme = null;
  private activeNodes: AudioNode[] = [];
  private timers: number[] = [];

  private volumes = {
    master: 0.75,
    music: 0.55,
    ambience: 0.75,
    sfx: 0.8,
  };

  private unlocked = false;

  public unlock(): void {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      this.masterGain = ctx.createGain();
      this.musicGain = ctx.createGain();
      this.ambienceGain = ctx.createGain();
      this.sfxGain = ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.ambienceGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(ctx.destination);

      this.applyGains();
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    this.unlocked = true;

    if (this.activeTheme && this.activeNodes.length === 0) {
      const theme = this.activeTheme;
      this.activeTheme = null;
      this.setRegionTheme(theme);
    }
  }

  public syncSettings(
    settings: Pick<PlayerSettings, "masterVolume" | "musicVolume" | "ambienceVolume" | "sfxVolume">,
  ): void {
    this.volumes.master = settings.masterVolume;
    this.volumes.music = settings.musicVolume;
    this.volumes.ambience = settings.ambienceVolume;
    this.volumes.sfx = settings.sfxVolume;
    this.applyGains();
  }

  private applyGains(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.ambienceGain || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.volumes.master, now, 0.08);
    this.musicGain.gain.setTargetAtTime(this.volumes.music * 0.35, now, 0.08);
    this.ambienceGain.gain.setTargetAtTime(this.volumes.ambience * 0.45, now, 0.08);
    this.sfxGain.gain.setTargetAtTime(this.volumes.sfx * 0.6, now, 0.05);
  }

  public stopRegionAudio(): void {
    for (const id of this.timers) {
      window.clearInterval(id);
    }
    this.timers = [];

    for (const node of this.activeNodes) {
      try {
        if ("stop" in node && typeof (node as OscillatorNode).stop === "function") {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.activeNodes = [];
    this.activeTheme = null;
  }

  public setRegionTheme(theme: AmbientTheme): void {
    if (theme === this.activeTheme && this.activeNodes.length > 0) {
      return;
    }
    this.stopRegionAudio();
    this.activeTheme = theme;

    if (!theme || !this.unlocked || !this.ctx || !this.musicGain || !this.ambienceGain) {
      return;
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. Filtered noise bed (spacious breath for Nexus, woodland breeze for Verdant Hollow)
    const bufferLength = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferLength, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferLength; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i]!;
      output[i]! *= 3.2;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = theme === "verdant" ? 480 : 220;
    filter.Q.value = theme === "verdant" ? 0.9 : 1.8;

    const windLfo = ctx.createOscillator();
    windLfo.frequency.value = theme === "verdant" ? 0.14 : 0.07;
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.value = theme === "verdant" ? 180 : 60;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(filter.frequency);

    const bedGain = ctx.createGain();
    bedGain.gain.setValueAtTime(0.001, now);
    bedGain.gain.linearRampToValueAtTime(theme === "verdant" ? 0.28 : 0.18, now + 1.8);

    noise.connect(filter);
    filter.connect(bedGain);
    bedGain.connect(this.ambienceGain);

    noise.start(now);
    windLfo.start(now);
    this.activeNodes.push(noise, filter, windLfo, windLfoGain, bedGain);

    // 2. Subtle atmospheric harmonic drone
    const rootFreqs = theme === "nexus" ? [146.83, 220.0, 293.66] : [130.81, 196.0, 246.94];
    for (const freq of rootFreqs) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(theme === "nexus" ? 0.09 : 0.055, now + 2.5);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(now);
      this.activeNodes.push(osc, g);
    }

    // 3. Gentle generative melody chimes / woodland birds
    const scale =
      theme === "nexus"
        ? [293.66, 329.63, 440.0, 523.25, 587.33, 659.25] // D minor / Dorian ethereal
        : [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33]; // C major pentatonic warm

    const melodyTimer = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || this.ctx.state !== "running") return;
      if (Math.random() > 0.65) return;
      const note = scale[Math.floor(Math.random() * scale.length)]!;
      this.playTone(note, 2.8, "triangle", 0.08, this.musicGain);
      if (theme === "verdant" && Math.random() > 0.55) {
        this.playBirdChirp();
      }
    }, 3400);
    this.timers.push(melodyTimer);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
    destination: GainNode,
    delay = 0,
  ): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, peakGain), now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(destination);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  private playBirdChirp(): void {
    if (!this.ctx || !this.ambienceGain) return;
    const now = this.ctx.currentTime + 0.2;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    const base = 1850 + Math.random() * 650;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.32, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.18);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.ambienceGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public playFootstep(surface: "grass" | "stone" = "grass"): void {
    if (!this.unlocked || !this.ctx || !this.sfxGain || this.ctx.state !== "running") return;
    const freq = surface === "stone" ? 190 + Math.random() * 40 : 115 + Math.random() * 30;
    this.playTone(freq, 0.09, "triangle", 0.09, this.sfxGain);
  }

  public playInteract(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain) return;
    this.playTone(440, 0.45, "sine", 0.16, this.sfxGain, 0);
    this.playTone(659.25, 0.6, "triangle", 0.13, this.sfxGain, 0.07);
  }

  public playDiscovery(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain) return;
    const chord = [392.0, 493.88, 587.33, 783.99];
    chord.forEach((freq, idx) => {
      this.playTone(freq, 1.8, "triangle", 0.14, this.sfxGain!, idx * 0.11);
    });
  }

  public playArtifactAwakening(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain) return;
    const arpeggio = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
    arpeggio.forEach((freq, idx) => {
      this.playTone(freq, 2.8, "sine", 0.18, this.sfxGain!, idx * 0.12);
    });
  }

  public playPortalTransition(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.7);
    osc.frequency.exponentialRampToValueAtTime(220, now + 1.3);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 1.45);
  }

  public playCreatureChime(kind: "mossling" | "moth" | "guardian"): void {
    if (!this.unlocked || !this.ctx || !this.sfxGain || this.ctx.state !== "running") return;
    if (kind === "mossling") {
      this.playTone(540, 0.18, "sine", 0.11, this.sfxGain, 0);
      this.playTone(680, 0.22, "sine", 0.1, this.sfxGain, 0.1);
    } else if (kind === "moth") {
      this.playTone(1046.5, 0.65, "sine", 0.08, this.sfxGain, 0);
      this.playTone(1318.5, 0.75, "sine", 0.07, this.sfxGain, 0.12);
    } else {
      this.playTone(110, 2.2, "triangle", 0.24, this.sfxGain, 0);
      this.playTone(164.81, 2.0, "sine", 0.16, this.sfxGain, 0.2);
    }
  }
}

export const audioManager = new EtheriaAudioManager();
