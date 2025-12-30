import useStore from '../store/useStore';

// Placeholder paths - in a real app these would be actual imports or URLs
const SOUNDS = {
  casino: {
    win: 'win.mp3', // Map to existing sounds if possible, or use synthesized beeps like before
    spin: 'spin.mp3',
    click: 'click.mp3'
  },
  cod: {
    click: 'cod_click.wav',
    draw: 'cod_draw.wav', 
    elimination: 'cod_elimination.wav', 
    showdown: 'cod_showdown.wav',
    win: 'cod_win.wav'
  }
};

class SoundManager {
  constructor() {
    this.audioContext = null;
  }

  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  // Synthesized beep for now, replacing the one in App.jsx
  playTone(freq = 523.25, type = 'sine', duration = 0.5) {
    if (!this.audioContext) this.init();
    try {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
  
        oscillator.type = type;
        oscillator.frequency.value = freq;
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
  
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    } catch (e) {
        console.error("Audio play failed", e);
    }
  }

  play(effectName) {
    const state = useStore.getState();
    if (!state.soundEnabled) return;

    const mode = state.appMode; // 'casino' or 'cod'

    console.log(`[SoundManager] Playing ${mode} sound: ${effectName}`);

    // For now, simpler implementation using synthesized tones
    // In production, load actual audio files
    if (mode === 'casino') {
        if (effectName === 'win') this.playTone(523.25, 'sine', 0.5);
        if (effectName === 'spin') this.playTone(200, 'triangle', 0.1);
        if (effectName === 'click') this.playTone(800, 'sine', 0.1);
    } else {
        // COD sounds - lower pitch, more aggressive
        if (effectName === 'intro') this.playTone(100, 'sawtooth', 1.0);
        if (effectName === 'elimination') this.playTone(80, 'sawtooth', 0.8);
        if (effectName === 'win') this.playTone(600, 'square', 1.0); 
    }
  }
}

export const soundManager = new SoundManager();
