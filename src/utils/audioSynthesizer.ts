import { MusicOption, VoiceOption, SFXType } from '../types';

export interface MultiTrackMixOptions {
  music?: MusicOption;
  durationSeconds: number;
  voiceText?: string;
  voice?: VoiceOption;
  hasVoice?: boolean;
  detectedSFX?: SFXType[];
  voiceVolume?: number;
  musicVolume?: number;
  sfxVolume?: number;
}

/**
 * Advanced Multi-Track Audio Synthesizer Engine
 * Generates high-fidelity background music, speech vocal formants, and environmental sound effects
 */
class AudioSynthesizer {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Automatically detect sound effect cues from prompt or dialogue text
   */
  detectSoundEffects(text: string): SFXType[] {
    if (!text) return [];
    const lower = text.toLowerCase();
    const sfxList: SFXType[] = [];

    if (/(rain|storm|thunder|wet|puddle|مطر|أمطار|عاصفة|رعد|غيث)/i.test(lower)) {
      sfxList.push('rain');
      if (/(thunder|storm|lightning|رعد|برق|صاعقة)/i.test(lower)) sfxList.push('thunder');
    }
    if (/(walk|run|footstep|step|march|يتحرك|يمشي|يركض|خطوات|يسير)/i.test(lower)) {
      sfxList.push('footsteps');
    }
    if (/(wind|breeze|howl|gust|ريح|رياح|نسيم|هواء)/i.test(lower)) {
      sfxList.push('wind');
    }
    if (/(door|open|close|gate|enter|باب|بوابة|ممر|يدخل)/i.test(lower)) {
      sfxList.push('door');
    }
    if (/(explosion|explode|blast|bomb|fire|انفجار|لهب|قنبلة|حريق)/i.test(lower)) {
      sfxList.push('explosion');
    }
    if (/(car|drive|engine|speed|supercar|سيارة|محرك|سرعة|انطلاق)/i.test(lower)) {
      sfxList.push('car');
    }
    if (/(ocean|sea|wave|beach|water|بحر|محيط|أمواج|شاطئ|ماء)/i.test(lower)) {
      sfxList.push('ocean');
    }
    if (/(bird|nature|forest|jungle|tree|طير|عصفور|طبيعة|غابة|أشجار)/i.test(lower)) {
      sfxList.push('birds');
    }

    return Array.from(new Set(sfxList));
  }

  /**
   * Generates a multi-track master AudioBuffer mixing Music, Speech Voice, and SFX
   */
  async generateMasterAudioBuffer(options: MultiTrackMixOptions): Promise<AudioBuffer | null> {
    const {
      music = 'cinematic',
      durationSeconds = 5,
      voiceText,
      voice = 'arabic-male',
      hasVoice = true,
      detectedSFX = [],
      voiceVolume = 1.0,
      musicVolume = 0.7,
      sfxVolume = 0.8,
    } = options;

    const ctx = this.getContext();
    const sampleRate = ctx.sampleRate;
    const numFrames = Math.max(100, Math.floor(sampleRate * durationSeconds));
    const masterBuffer = ctx.createBuffer(2, numFrames, sampleRate);
    const left = masterBuffer.getChannelData(0);
    const right = masterBuffer.getChannelData(1);

    // Auto-detect SFX if none provided and text exists
    const autoSFX = detectedSFX.length > 0 ? detectedSFX : voiceText ? this.detectSoundEffects(voiceText) : [];

    // Track 1: Synthesized Music Layer
    const musicBuffer = music !== 'none' ? await this.generateMusicBuffer(music, durationSeconds) : null;
    if (musicBuffer) {
      const mLeft = musicBuffer.getChannelData(0);
      const mRight = musicBuffer.getChannelData(1);
      for (let i = 0; i < numFrames && i < musicBuffer.length; i++) {
        left[i] += mLeft[i] * musicVolume;
        right[i] += mRight[i] * musicVolume;
      }
    }

    // Track 2: Voice & Narration Speech Simulation Layer (Formant acoustic synthesis)
    if (hasVoice && voiceText && voiceVolume > 0.01) {
      const speechBuffer = this.generateSpeechAudioBuffer(voiceText, voice, durationSeconds, sampleRate);
      const sLeft = speechBuffer.getChannelData(0);
      const sRight = speechBuffer.getChannelData(1);
      for (let i = 0; i < numFrames && i < speechBuffer.length; i++) {
        left[i] += sLeft[i] * voiceVolume;
        right[i] += sRight[i] * voiceVolume;
      }
    }

    // Track 3: Environmental SFX Layers
    if (autoSFX.length > 0 && sfxVolume > 0.01) {
      for (const sfx of autoSFX) {
        const sfxBuf = this.generateSFXBuffer(sfx, durationSeconds, sampleRate);
        const sfLeft = sfxBuf.getChannelData(0);
        const sfRight = sfxBuf.getChannelData(1);
        for (let i = 0; i < numFrames && i < sfxBuf.length; i++) {
          left[i] += sfLeft[i] * sfxVolume * 0.6;
          right[i] += sfRight[i] * sfxVolume * 0.6;
        }
      }
    }

    // Master Soft Limiter & Normalization
    for (let i = 0; i < numFrames; i++) {
      left[i] = Math.tanh(left[i]);
      right[i] = Math.tanh(right[i]);
    }

    return masterBuffer;
  }

  /**
   * Generates Music Mood Buffer
   */
  async generateMusicBuffer(mood: MusicOption, durationSeconds: number): Promise<AudioBuffer | null> {
    if (mood === 'none') return null;

    const ctx = this.getContext();
    const sampleRate = ctx.sampleRate;
    const numFrames = Math.floor(sampleRate * durationSeconds);
    const buffer = ctx.createBuffer(2, numFrames, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);

    // Harmonization Settings
    let rootFreq = 146.83; // D3 default cinematic
    let scale = [0, 2, 3, 7, 8, 12]; // Cinematic minor
    let bpm = 90;
    let style = 'cinematic';

    switch (mood) {
      case 'cinematic':
      case 'epic':
      case 'epic-orchestral':
        rootFreq = 146.83; // D3
        scale = [0, 2, 3, 7, 8, 12, 14, 15];
        bpm = 95;
        style = 'epic';
        break;
      case 'sad':
      case 'emotional':
        rootFreq = 174.61; // F3
        scale = [0, 3, 7, 8, 10, 12]; // Melancholic minor
        bpm = 70;
        style = 'sad';
        break;
      case 'horror':
        rootFreq = 110.0; // A2
        scale = [0, 1, 6, 7, 11, 13]; // Dark tritone & minor 2nd
        bpm = 60;
        style = 'horror';
        break;
      case 'funny':
        rootFreq = 261.63; // C4
        scale = [0, 4, 7, 9, 11, 12, 14]; // Major swing
        bpm = 125;
        style = 'funny';
        break;
      case 'gaming':
      case 'cyberpunk-synth':
        rootFreq = 130.81; // C3
        scale = [0, 3, 7, 10, 12, 15]; // Minor pentatonic synth
        bpm = 128;
        style = 'gaming';
        break;
      case 'calm':
      case 'ambient-peaceful':
      case 'lofi-chill':
        rootFreq = 196.0; // G3
        scale = [0, 2, 4, 7, 9, 12, 14]; // Lofi major 7th / pentatonic
        bpm = 75;
        style = 'calm';
        break;
      case 'action-dramatic':
        rootFreq = 116.54; // Bb2
        scale = [0, 1, 5, 7, 8, 12];
        bpm = 135;
        style = 'action';
        break;
      default:
        rootFreq = 146.83;
        scale = [0, 2, 3, 7, 8, 12];
        bpm = 90;
        style = 'cinematic';
    }

    const beatDuration = 60 / bpm;

    for (let i = 0; i < numFrames; i++) {
      const t = i / sampleRate;
      const beat = Math.floor(t / beatDuration);
      const beatPhase = (t % beatDuration) / beatDuration;

      // Chord / Root Drone
      const bass1 = Math.sin(2 * Math.PI * (rootFreq * 0.5) * t) * 0.16;
      const bass2 = Math.sin(2 * Math.PI * (rootFreq * 0.504) * t) * 0.14; // Stereo chorus

      // Melodic Lead Note
      const noteIdx = scale[(beat * 2 + Math.floor(beatPhase * 4)) % scale.length];
      const noteFreq = rootFreq * Math.pow(2, noteIdx / 12);
      const env = Math.exp(-beatPhase * (style === 'funny' ? 7.0 : style === 'sad' ? 2.0 : 4.0));
      const leadNote = Math.sin(2 * Math.PI * noteFreq * t) * 0.14 * env;

      // Secondary Pad Harmony
      const padFreq = rootFreq * (style === 'sad' ? 1.5 : 1.25);
      const pad = (Math.sin(2 * Math.PI * padFreq * t) + Math.sin(2 * Math.PI * padFreq * 1.01 * t)) * 0.06;

      // Rhythm Percussion / Kick / Timpani
      let perc = 0;
      if (style === 'epic' || style === 'action') {
        if (beatPhase < 0.25) {
          const kickEnv = Math.exp(-beatPhase * 22.0);
          const kickFreq = 95 * Math.exp(-beatPhase * 18.0) + 40;
          perc = Math.sin(2 * Math.PI * kickFreq * t) * 0.28 * kickEnv;
        }
      } else if (style === 'gaming') {
        if (beatPhase < 0.15) {
          const kickEnv = Math.exp(-beatPhase * 30.0);
          perc = (Math.random() * 0.1 + Math.sin(2 * Math.PI * 110 * t)) * 0.22 * kickEnv;
        }
      } else if (style === 'funny') {
        if (beatPhase < 0.12) {
          perc = Math.sin(2 * Math.PI * (440 + beatPhase * 300) * t) * 0.15 * Math.exp(-beatPhase * 15.0);
        }
      }

      // Atmospheric Texture / Shimmer
      const shimmer = (Math.sin(2 * Math.PI * (rootFreq * 2) * t) + Math.sin(2 * Math.PI * (rootFreq * 3.01) * t)) * 0.035;

      const sample = (bass1 + bass2 + leadNote + pad + perc + shimmer) * 0.75;

      left[i] = sample * (1 + Math.sin(t * 0.4) * 0.15);
      right[i] = sample * (1 - Math.sin(t * 0.4) * 0.15);
    }

    return buffer;
  }

  /**
   * Generates Speech Formant Acoustic Waveform for Narration
   */
  private generateSpeechAudioBuffer(text: string, voice: VoiceOption, durationSeconds: number, sampleRate: number): AudioBuffer {
    const ctx = this.getContext();
    const numFrames = Math.floor(sampleRate * durationSeconds);
    const buffer = ctx.createBuffer(2, numFrames, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);

    const isFemale = voice.includes('female') || voice === 'Kore';
    const basePitch = isFemale ? 220 : 130; // F0 pitch in Hz

    // Cadence speed matching text syllables
    const syllableCount = Math.max(8, text.length / 3);
    const cadenceRate = (syllableCount / durationSeconds) * 2;

    for (let i = 0; i < numFrames; i++) {
      const t = i / sampleRate;

      // Natural speech breathing cadence (active speech vs pauses between words)
      const speechEnvelope = Math.max(0, Math.sin(t * cadenceRate) * Math.cos(t * (cadenceRate * 0.5)) + 0.3);
      if (speechEnvelope <= 0.05) continue;

      // Micro-pitch intonation curve
      const pitchMod = basePitch * (1 + Math.sin(t * 3.5) * 0.08);

      // Human vocal tract formants (F1, F2, F3)
      const f1 = Math.sin(2 * Math.PI * (pitchMod * 2.5) * t) * 0.18;
      const f2 = Math.sin(2 * Math.PI * (pitchMod * 5.2) * t) * 0.12;
      const f3 = Math.sin(2 * Math.PI * (pitchMod * 9.8) * t) * 0.06;

      // Glottal pulse excitation
      const glottalPulse = Math.pow(Math.sin(2 * Math.PI * pitchMod * t) * 0.5 + 0.5, 3);
      const voiceSample = (f1 + f2 + f3) * glottalPulse * speechEnvelope * 0.7;

      left[i] = voiceSample * 0.98;
      right[i] = voiceSample * 1.02;
    }

    return buffer;
  }

  /**
   * Synthesizes Environmental Sound Effects
   */
  private generateSFXBuffer(sfx: SFXType, durationSeconds: number, sampleRate: number): AudioBuffer {
    const ctx = this.getContext();
    const numFrames = Math.floor(sampleRate * durationSeconds);
    const buffer = ctx.createBuffer(2, numFrames, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);

    for (let i = 0; i < numFrames; i++) {
      const t = i / sampleRate;
      let sample = 0;

      switch (sfx) {
        case 'rain': {
          // Continuous filtered noise with dynamic drops
          const whiteNoise = (Math.random() * 2 - 1) * 0.08;
          const drop = Math.random() < 0.003 ? Math.sin(2 * Math.PI * (2400 + Math.random() * 800) * t) * 0.15 : 0;
          sample = whiteNoise + drop;
          break;
        }
        case 'thunder': {
          // Low rumbling sub-bass bursts
          const rumble = Math.sin(2 * Math.PI * 45 * t) * Math.exp(-((t % 4.0)) * 1.2) * 0.35;
          const crack = (Math.random() * 2 - 1) * Math.exp(-((t % 4.0)) * 8.0) * 0.25;
          sample = rumble + crack;
          break;
        }
        case 'footsteps': {
          // Rhythmic footstep thuds at 1.8 steps per second
          const stepPhase = (t * 1.8) % 1.0;
          if (stepPhase < 0.12) {
            const stepEnv = Math.exp(-stepPhase * 35.0);
            sample = Math.sin(2 * Math.PI * (80 + stepPhase * 120) * t) * 0.3 * stepEnv;
          }
          break;
        }
        case 'wind': {
          // Modulated howling atmospheric bandpass
          const windFreq = 220 + Math.sin(t * 0.8) * 90;
          const windNoise = (Math.random() * 2 - 1) * 0.1 * (0.5 + Math.sin(t * 0.5) * 0.5);
          sample = Math.sin(2 * Math.PI * windFreq * t) * 0.06 + windNoise;
          break;
        }
        case 'door': {
          if (t < 1.2) {
            const creak = Math.sin(2 * Math.PI * (180 + t * 350) * t) * Math.exp(-t * 2.0) * 0.2;
            sample = creak;
          }
          break;
        }
        case 'explosion': {
          const expEnv = Math.exp(-t * 1.5);
          const deepBlast = Math.sin(2 * Math.PI * 55 * t) * 0.45 * expEnv;
          const shatter = (Math.random() * 2 - 1) * 0.35 * Math.exp(-t * 5.0);
          sample = deepBlast + shatter;
          break;
        }
        case 'car': {
          // Sawtooth motor engine hum
          const motorPitch = 65 + Math.sin(t * 0.4) * 20;
          const engine = ((t * motorPitch) % 1.0 - 0.5) * 0.18;
          sample = engine;
          break;
        }
        case 'ocean': {
          // Swelling ocean waves
          const wavePhase = (Math.sin(t * 0.6) + 1) * 0.5;
          sample = (Math.random() * 2 - 1) * 0.12 * wavePhase;
          break;
        }
        case 'birds': {
          // Intermittent bird chirps
          const chirpTime = t % 1.5;
          if (chirpTime < 0.18) {
            sample = Math.sin(2 * Math.PI * (2800 + chirpTime * 3000) * t) * 0.12;
          }
          break;
        }
        default:
          sample = 0;
      }

      left[i] = sample;
      right[i] = sample;
    }

    return buffer;
  }

  /**
   * Speaks dialogue using Native Web Speech API with language localization
   */
  async speakNarration(text: string, voice: VoiceOption = 'arabic-male'): Promise<boolean> {
    if (!('speechSynthesis' in window) || !text) return false;

    return new Promise((resolve) => {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);

        // Configure language & pitch
        if (voice.startsWith('arabic') || voice.startsWith('darija')) {
          utterance.lang = voice.startsWith('darija') ? 'ar-MA' : 'ar-SA';
          utterance.rate = 0.95;
          utterance.pitch = voice.includes('female') ? 1.18 : 0.92;
        } else if (voice.startsWith('french')) {
          utterance.lang = 'fr-FR';
          utterance.rate = 0.95;
          utterance.pitch = voice.includes('female') ? 1.15 : 0.92;
        } else {
          utterance.lang = 'en-US';
          utterance.rate = 0.95;
          utterance.pitch = voice.includes('female') || voice === 'Kore' ? 1.15 : 0.88;
        }

        // Match system voice
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          const matched = voices.find((v) => {
            if (voice.startsWith('arabic') || voice.startsWith('darija')) return v.lang.includes('ar');
            if (voice.startsWith('french')) return v.lang.includes('fr');
            return v.lang.includes('en');
          });
          if (matched) utterance.voice = matched;
        }

        utterance.onend = () => resolve(true);
        utterance.onerror = () => resolve(false);

        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn('Speech synthesis error:', err);
        resolve(false);
      }
    });
  }

  stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  /**
   * Plays a live preview of background music
   */
  async previewMusic(mood: MusicOption): Promise<void> {
    if (mood === 'none') return;
    const ctx = this.getContext();
    const buffer = await this.generateMusicBuffer(mood, 4.5);
    if (!buffer) return;

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.4);
    gain.gain.setValueAtTime(0.5, ctx.currentTime + 3.2);
    gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 4.3);

    source.connect(gain);
    gain.connect(ctx.destination);

    source.start();
    source.stop(ctx.currentTime + 4.5);
  }
}

export const audioSynthesizer = new AudioSynthesizer();
