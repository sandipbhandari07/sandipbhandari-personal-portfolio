/**
 * Cute, Friendly, 100% Copyright-Free Formant-Synthesized Pet Sound Effects
 * - playCuteCatMeow(): Soft, sweet kitty "Mee-ow~" using dual vocal formant sweep
 * - playCuteDogBark(): Happy, playful Golden Retriever double "Arf! Arf!" (friendly, never angry)
 * Strictly triggered ONLY in Light Mode while the pets are awake (silent while sleeping in Dark Mode!).
 */

let sharedPetCtx: AudioContext | null = null;
let lastCatPlayMs = 0;
let lastDogPlayMs = 0;

function getPetAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedPetCtx || sharedPetCtx.state === 'closed') {
    sharedPetCtx = new AudioCtx();
  }
  if (sharedPetCtx.state === 'suspended') {
    sharedPetCtx.resume().catch(() => {});
  }
  return sharedPetCtx;
}

/**
 * Sweet, friendly cat "Mee-ow~" using glottal harmonics + dual vocal formant sweep
 * (F1 & F2 glide from "m" -> "ee" -> "ow").
 */
export function playCuteCatMeow(): void {
  const nowMs = Date.now();
  if (nowMs - lastCatPlayMs < 380) return;
  lastCatPlayMs = nowMs;

  const ctx = getPetAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.01;
  const dur = 0.5;
  const pitchVar = 0.96 + Math.random() * 0.08;

  // Glottal voice sources (warm triangle body + gentle sawtooth harmonics)
  const oscMain = ctx.createOscillator();
  const oscHarm = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();

  oscMain.type = 'triangle';
  oscHarm.type = 'sawtooth';

  // Sweet melodic kitty pitch arc: m (520) -> ee (790) -> aa (690) -> ow (470)
  const fStart = 520 * pitchVar;
  const fPeak = 795 * pitchVar;
  const fMid = 685 * pitchVar;
  const fEnd = 465 * pitchVar;

  [oscMain, oscHarm].forEach((osc) => {
    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(fPeak, now + 0.13);
    osc.frequency.exponentialRampToValueAtTime(fMid, now + 0.27);
    osc.frequency.exponentialRampToValueAtTime(fEnd, now + dur);
  });

  // Gentle natural vocal vibrato
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(6.2, now);
  lfoGain.gain.setValueAtTime(9, now);
  lfo.connect(lfoGain);
  lfoGain.connect(oscMain.frequency);
  lfoGain.connect(oscHarm.frequency);

  const mainGain = ctx.createGain();
  mainGain.gain.value = 0.65;
  const harmGain = ctx.createGain();
  harmGain.gain.value = 0.35;

  const sourceBus = ctx.createGain();
  oscMain.connect(mainGain);
  oscHarm.connect(harmGain);
  mainGain.connect(sourceBus);
  harmGain.connect(sourceBus);

  // Dual vocal formant bandpass filters creating the authentic "ee -> ow" vowel shape
  const f1 = ctx.createBiquadFilter();
  f1.type = 'bandpass';
  f1.Q.value = 3.0;
  f1.frequency.setValueAtTime(520, now);
  f1.frequency.exponentialRampToValueAtTime(1060, now + 0.15);
  f1.frequency.exponentialRampToValueAtTime(610, now + dur);

  const f2 = ctx.createBiquadFilter();
  f2.type = 'bandpass';
  f2.Q.value = 3.6;
  f2.frequency.setValueAtTime(1700, now);
  f2.frequency.exponentialRampToValueAtTime(2480, now + 0.14);
  f2.frequency.exponentialRampToValueAtTime(1120, now + dur);

  const f1Gain = ctx.createGain();
  f1Gain.gain.value = 0.9;
  const f2Gain = ctx.createGain();
  f2Gain.gain.value = 0.55;

  // Soft velvet warmth lowpass so it never sounds sharp or harsh
  const warmth = ctx.createBiquadFilter();
  warmth.type = 'lowpass';
  warmth.frequency.value = 3100;

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(0.32, now + 0.055);
  env.gain.setValueAtTime(0.3, now + 0.24);
  env.gain.exponentialRampToValueAtTime(0.0008, now + dur);

  sourceBus.connect(f1);
  sourceBus.connect(f2);
  f1.connect(f1Gain);
  f2.connect(f2Gain);
  f1Gain.connect(warmth);
  f2Gain.connect(warmth);
  warmth.connect(env);
  env.connect(ctx.destination);

  oscMain.start(now);
  oscHarm.start(now);
  lfo.start(now);

  oscMain.stop(now + dur + 0.04);
  oscHarm.stop(now + dur + 0.04);
  lfo.stop(now + dur + 0.04);
}

/**
 * Helper to synthesize one cheerful, cute puppy "Arf!" syllable
 */
function triggerSingleCuteArf(
  ctx: AudioContext,
  startTime: number,
  pitchMult: number,
  vol: number,
) {
  const dur = 0.145;

  const oscBody = ctx.createOscillator();
  const oscTone = ctx.createOscillator();
  oscBody.type = 'triangle';
  oscTone.type = 'sawtooth';

  // Cheerful bouncy puppy bark pitch curve (warm mid-high, never deep or aggressive!)
  const f0 = 310 * pitchMult;
  const fPeak = 555 * pitchMult;
  const fEnd = 285 * pitchMult;

  [oscBody, oscTone].forEach((osc) => {
    osc.frequency.setValueAtTime(f0, startTime);
    osc.frequency.exponentialRampToValueAtTime(fPeak, startTime + 0.038);
    osc.frequency.exponentialRampToValueAtTime(fEnd, startTime + dur);
  });

  const bodyMix = ctx.createGain();
  bodyMix.gain.value = 0.68;
  const toneMix = ctx.createGain();
  toneMix.gain.value = 0.32;

  const bus = ctx.createGain();
  oscBody.connect(bodyMix);
  oscTone.connect(toneMix);
  bodyMix.connect(bus);
  toneMix.connect(bus);

  // Warm canine vocal chest formant ("a -> r -> f")
  const formant = ctx.createBiquadFilter();
  formant.type = 'bandpass';
  formant.Q.value = 2.1;
  formant.frequency.setValueAtTime(740 * pitchMult, startTime);
  formant.frequency.exponentialRampToValueAtTime(1240 * pitchMult, startTime + 0.042);
  formant.frequency.exponentialRampToValueAtTime(590 * pitchMult, startTime + dur);

  // Soft tiny breathy "f" puff at bark attack for natural cuteness
  const puffLen = Math.floor(ctx.sampleRate * 0.032);
  const puffBuf = ctx.createBuffer(1, puffLen, ctx.sampleRate);
  const data = puffBuf.getChannelData(0);
  for (let i = 0; i < puffLen; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / puffLen);
  }
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = puffBuf;
  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.value = 1150;
  noiseFilter.Q.value = 1.6;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(vol * 0.22, startTime);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.032);

  noiseSrc.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(ctx.destination);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(vol, startTime + 0.018);
  env.gain.exponentialRampToValueAtTime(vol * 0.6, startTime + 0.065);
  env.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

  const warmth = ctx.createBiquadFilter();
  warmth.type = 'lowpass';
  warmth.frequency.value = 2500;

  bus.connect(formant);
  formant.connect(warmth);
  warmth.connect(env);
  env.connect(ctx.destination);

  oscBody.start(startTime);
  oscTone.start(startTime);
  noiseSrc.start(startTime);

  oscBody.stop(startTime + dur + 0.03);
  oscTone.stop(startTime + dur + 0.03);
  noiseSrc.stop(startTime + 0.04);
}

/**
 * Happy, playful Golden Retriever double puppy bark ("Arf! Arf!")
 */
export function playCuteDogBark(): void {
  const nowMs = Date.now();
  if (nowMs - lastDogPlayMs < 420) return;
  lastDogPlayMs = nowMs;

  const ctx = getPetAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.01;
  const baseVar = 0.96 + Math.random() * 0.08;

  // Cheerful double "Arf! Arf!" greeting
  triggerSingleCuteArf(ctx, now, baseVar, 0.34);
  triggerSingleCuteArf(ctx, now + 0.175, baseVar * 1.1, 0.28);
}
