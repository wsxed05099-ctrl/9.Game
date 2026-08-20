// 사운드 효과 (Web Audio API 합성음, 외부 음원 파일 없음)
class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem("quizSoundMuted") === "true";
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
  }

  playTone(freq, duration, delay = 0, type = "sine") {
    if (this.muted) return;
    this.ensureContext();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;

    const start = this.ctx.currentTime + delay;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.2, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain).connect(this.ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  playCorrect() {
    this.playTone(880, 0.15);
    this.playTone(1174.66, 0.18, 0.1);
  }

  playIncorrect() {
    this.playTone(220, 0.25, 0, "square");
  }

  playComplete() {
    [523.25, 659.25, 783.99].forEach((freq, i) => this.playTone(freq, 0.2, i * 0.12));
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem("quizSoundMuted", String(this.muted));
    return this.muted;
  }
}
const soundManager = new SoundManager();
