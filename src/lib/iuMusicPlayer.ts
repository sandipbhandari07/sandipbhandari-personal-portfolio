/**
 * Lush, 100% Royalty-Free IU-Inspired Acoustic K-Ballad Synthesizer ("Lilac Bloom")
 *
 * Crafted specifically for the 3D Room's IU Spotify Desk Stand:
 * - Warm dreamy Major-7th / 9th Rhodes electric-piano chord progression
 *   (Fmaj7 -> Em7 -> Dm9 -> Cmaj7 -> Bbmaj7 -> Am7 -> Gm9 -> C13sus4)
 * - Tender lyrical celesta / music-box lead melody inspired by IU's dreamy acoustic aesthetic
 * - Gentle warm plucked bass & lush stereo echo/reverb warmth
 * - Strictly 3D-mode only: automatically stops when Simple View is selected or Album CD closes.
 */

class IUMusicPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private timerId: number | null = null;
  private step = 0;
  private playing = false;

  // Midi note -> frequency helper
  private midiToFreq(midi: number): number {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Dreamy 8-bar K-ballad progression (F Major / D Minor dreamy IU ballad palette)
  private readonly chords: number[][] = [
    [53, 60, 64, 69], // Fmaj7
    [52, 59, 62, 67], // Em7
    [50, 57, 60, 64], // Dm9
    [48, 55, 59, 64], // Cmaj7
    [46, 53, 57, 62], // Bbmaj7
    [45, 52, 55, 60], // Am7
    [43, 50, 53, 57], // Gm9
    [48, 55, 58, 62], // C9sus4
  ];

  // Lyrical 32-step (eighth-note) gentle celesta/piano melody (null = rest/breathe)
  private readonly melody: Array<number | null> = [
    // Bar 1 (Fmaj7)
    76, null, 77, 79, 81, null, 76, null,
    // Bar 2 (Em7)
    74, null, 76, 79, 76, null, 72, null,
    // Bar 3 (Dm9)
    74, null, 72, 69, 72, null, 76, null,
    // Bar 4 (Cmaj7)
    79, null, 76, null, 74, null, null, null,
    // Bar 5 (Bbmaj7)
    74, null, 77, 81, 79, null, 77, null,
    // Bar 6 (Am7)
    76, null, 72, 76, 79, null, 76, null,
    // Bar 7 (Gm9)
    74, null, 72, 74, 77, null, 74, null,
    // Bar 8 (C9sus4)
    72, null, 74, null, 76, null, null, null,
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      // Gentle warm low-pass filter so tones sound velvet-soft like a cozy bedroom Rhodes
      const warmthFilter = this.ctx.createBiquadFilter();
      warmthFilter.type = 'lowpass';
      warmthFilter.frequency.value = 2600;
      warmthFilter.Q.value = 0.6;

      // Lush subtle stereo-style echo delay
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.36;
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.28;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1700;

      this.masterGain.connect(warmthFilter);
      warmthFilter.connect(this.ctx.destination);

      warmthFilter.connect(this.delayNode);
      this.delayNode.connect(delayFilter);
      delayFilter.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      delayFilter.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playRhodesNote(midi: number, startTime: number, duration: number, velocity: number) {
    if (!this.ctx || !this.masterGain) return;
    const freq = this.midiToFreq(midi);

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    // Subtle bell overtone for warm Rhodes piano timbre
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.14, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.005, startTime + Math.min(0.45, duration));

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(velocity, startTime + 0.028);
    env.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc1.connect(env);
    osc2.connect(overtoneGain);
    overtoneGain.connect(env);
    env.connect(this.masterGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  private playBellNote(midi: number, startTime: number, duration: number, velocity: number) {
    if (!this.ctx || !this.masterGain) return;
    const freq = this.midiToFreq(midi);

    const osc = this.ctx.createOscillator();
    const shimmer = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const shimmerGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(freq * 3, startTime);
    shimmerGain.gain.setValueAtTime(0.06, startTime);
    shimmerGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.25);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(velocity, startTime + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0006, startTime + duration);

    osc.connect(env);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    shimmer.start(startTime);
    osc.stop(startTime + duration + 0.05);
    shimmer.stop(startTime + duration + 0.05);
  }

  private tick() {
    if (!this.playing || !this.ctx) return;
    const now = this.ctx.currentTime + 0.03;
    const stepInLoop = this.step % 64;
    const barIdx = Math.floor(stepInLoop / 8);
    const beatInBar = stepInLoop % 8;
    const chord = this.chords[barIdx];

    // Gentle arpeggiated warm acoustic Rhodes chord at start & middle of each bar
    if (beatInBar === 0) {
      chord.forEach((note, ni) => {
        this.playRhodesNote(note, now + ni * 0.045, 2.5, ni === 0 ? 0.14 : 0.085);
      });
    } else if (beatInBar === 4) {
      // Soft secondary broken chord sparkle
      this.playRhodesNote(chord[1], now, 1.35, 0.055);
      this.playRhodesNote(chord[3], now + 0.06, 1.35, 0.055);
    }

    // Tender IU-style acoustic celesta lead melody
    const mel = this.melody[stepInLoop];
    if (mel !== null && mel !== undefined) {
      this.playBellNote(mel, now, 1.15, 0.11);
    }

    this.step = (this.step + 1) % 64;
  }

  public start() {
    if (this.playing) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.playing = true;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(0.42, now + 0.35);

    this.tick();
    // 84 BPM eighth-note pulse (~357 ms per step)
    this.timerId = window.setInterval(() => this.tick(), 357);
  }

  public stop() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.playing = false;
    if (this.ctx && this.masterGain && this.ctx.state !== 'closed') {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    }
  }
}

export const iuMusicPlayer = new IUMusicPlayer();
