
/**
 * Ambient Audio Service for Continuum
 * Generates procedural "Brown Noise" and low-frequency drones for grounding.
 */

class AmbientAudioService {
  private context: AudioContext | null = null;
  private noiseNode: AudioNode | null = null;
  private droneNode: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private isPlaying: boolean = false;

  private init() {
    if (!this.context) {
      this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  private createBrownNoise() {
    if (!this.context) return null;
    const bufferSize = 2 * this.context.sampleRate;
    const noiseBuffer = this.context.createBuffer(1, bufferSize, this.context.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + (0.02 * white)) / 1.002;
      lastOut = output[i];
      output[i] *= 3.5; // volume adjustment
    }
    const noise = this.context.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    return noise;
  }

  public async start() {
    this.init();
    if (!this.context || this.isPlaying) return;

    if (this.context.state === 'suspended') {
      await this.context.resume();
    }

    this.gainNode = this.context.createGain();
    this.gainNode.gain.setValueAtTime(0, this.context.currentTime);
    this.gainNode.gain.linearRampToValueAtTime(0.08, this.context.currentTime + 2);

    // Create Brown Noise (Earth element)
    const noise = this.createBrownNoise();
    if (noise) {
      const filter = this.context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 400;
      noise.connect(filter);
      filter.connect(this.gainNode);
      noise.start();
      this.noiseNode = noise;
    }

    // Create Low Drone (Acoustic anchor)
    const oscillator = this.context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(55, this.context.currentTime); // Low A
    const oscGain = this.context.createGain();
    oscGain.gain.value = 0.05;
    oscillator.connect(oscGain);
    oscGain.connect(this.gainNode);
    oscillator.start();
    this.droneNode = oscillator;

    this.gainNode.connect(this.context.destination);
    this.isPlaying = true;
  }

  public stop() {
    if (this.gainNode && this.context) {
      this.gainNode.gain.linearRampToValueAtTime(0, this.context.currentTime + 1);
      setTimeout(() => {
        if (this.noiseNode) (this.noiseNode as AudioBufferSourceNode).stop();
        if (this.droneNode) this.droneNode.stop();
        this.noiseNode = null;
        this.droneNode = null;
        this.isPlaying = false;
      }, 1000);
    }
  }

  public toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
  }

  public getStatus() {
    return this.isPlaying;
  }
}

export const ambientAudio = new AmbientAudioService();
