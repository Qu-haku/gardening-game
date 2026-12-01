// Lazily activated WebAudio cues for the hand tools and market.
import { mulberry32 } from './random.js';

export function createGardenAudio(seed) {
  let audio;
  let waterBuffer;

  function unlock() {
    if (!window.AudioContext) return;
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume().catch(() => {});
  }

  function tone(frequency, delay, length, waveform = 'sine') {
    const start = audio.currentTime + delay;
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.type = waveform;
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(0.001, start);
    envelope.gain.exponentialRampToValueAtTime(0.10, start + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.001, start + length);
    oscillator.connect(envelope).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + length);
  }

  function water() {
    const start = audio.currentTime;
    if (!waterBuffer) {
      const random = mulberry32(seed ^ 5189);
      waterBuffer = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.24), audio.sampleRate);
      const samples = waterBuffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = random() * 2 - 1;
    }
    const noise = audio.createBufferSource();
    noise.buffer = waterBuffer;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2700, start);
    filter.frequency.exponentialRampToValueAtTime(470, start + 0.24);
    const volume = audio.createGain();
    volume.gain.setValueAtTime(0.19, start);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
    noise.connect(filter).connect(volume).connect(audio.destination);
    noise.start();
  }

  function play(cue) {
    if (audio?.state !== 'running') return;
    if (cue === 'water') water();
    else if (cue === 'harvest') {
      tone(523, 0, 0.14);
      tone(784, 0.085, 0.2);
    } else if (cue === 'sell') {
      tone(1047, 0, 0.15);
      tone(1319, 0.06, 0.13);
    } else if (cue === 'error') tone(118, 0, 0.13, 'triangle');
    else tone(cue === 'plant' ? 420 : 270, 0, 0.10, 'triangle');
  }

  return { unlock, play };
}
