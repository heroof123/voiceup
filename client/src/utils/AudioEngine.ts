// A utility class to generate procedural synth sounds directly via Web Audio API
// This avoids needing external mp3/wav files while providing premium feedback.

class AudioEngine {
  private ctx: AudioContext | null = null;
  private ringInterval: number | null = null;
  private isRinging: boolean = false;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Helper to create a beep
  private playTone(freq: number, type: OscillatorType, duration: number, vol: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  public playConnected() {
    this.init();
    this.stopPlaying(); // Stop any ringing
    // A nice two-tone chime for joining/connecting
    setTimeout(() => this.playTone(440, 'sine', 0.5, 0.3), 0);
    setTimeout(() => this.playTone(659.25, 'sine', 0.8, 0.3), 150);
  }

  public playDisconnected() {
    this.init();
    this.stopPlaying();
    // A descending two-tone chime for leaving
    setTimeout(() => this.playTone(400, 'sine', 0.4, 0.2), 0);
    setTimeout(() => this.playTone(300, 'sine', 0.6, 0.2), 150);
  }

  public startVoiceRing() {
    this.init();
    if (this.isRinging) return;
    this.isRinging = true;

    // A mellow, vibrating ring
    const ring = () => {
      this.playTone(500, 'sine', 0.4, 0.15);
      setTimeout(() => this.playTone(500, 'sine', 0.6, 0.1), 200);
    };

    ring(); // Play immediately
    this.ringInterval = window.setInterval(ring, 2000); // Repeat every 2 seconds
  }

  public startVideoRing() {
    this.init();
    if (this.isRinging) return;
    this.isRinging = true;

    // A slightly more energetic, higher-pitch ring for video
    const ring = () => {
      this.playTone(600, 'triangle', 0.2, 0.1);
      setTimeout(() => this.playTone(700, 'triangle', 0.4, 0.1), 150);
      setTimeout(() => this.playTone(600, 'triangle', 0.4, 0.1), 300);
    };

    ring();
    this.ringInterval = window.setInterval(ring, 2000);
  }

  public stopPlaying() {
    this.isRinging = false;
    if (this.ringInterval) {
      clearInterval(this.ringInterval);
      this.ringInterval = null;
    }
  }
}

export const audio = new AudioEngine();
