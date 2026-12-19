export function createAudio() {
  let context = null;
  let master = null;
  let windSource = null;
  let windGain = null;
  let muted = false;
  let started = false;
  const ensure = () => {
    if (context) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    context = new Audio();
    master = context.createGain();
    master.gain.value = muted ? 0 : 0.3;
    master.connect(context.destination);
    const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < channel.length; i++) channel[i] = (Math.random() * 2 - 1) * 0.28;
    windSource = context.createBufferSource();
    windSource.buffer = buffer;
    windSource.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    windGain = context.createGain();
    windGain.gain.value = 0;
    windSource.connect(filter);
    filter.connect(windGain);
    windGain.connect(master);
    windSource.start();
  };
  const tone = (frequency, duration, type = "sine", volume = 0.18) => {
    ensure();
    if (!context || !master || muted) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    gain.gain.setValueAtTime(volume, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  };
  return {
    unlock() {
      ensure();
      if (context?.state === "suspended") context.resume();
      started = true;
    },
    setSpeed(speed) {
      if (!started) return;
      ensure();
      if (windGain && context) windGain.gain.setTargetAtTime(muted ? 0 : Math.min(0.2, speed / 1800), context.currentTime, 0.2);
    },
    toggleMute() {
      muted = !muted;
      if (master && context) master.gain.setTargetAtTime(muted ? 0 : 0.3, context.currentTime, 0.04);
      return muted;
    },
    ring() { tone(880, 0.16); window.setTimeout(() => tone(1320, 0.22, "sine", 0.12), 75); },
    letter() { tone(610, 0.11, "triangle", 0.1); },
    deliver() { tone(520, 0.18, "triangle"); window.setTimeout(() => tone(790, 0.26, "triangle", 0.15), 100); },
    flutter() { tone(180 + Math.random() * 70, 0.075, "triangle", 0.045); },
    crash() { tone(100, 0.42, "sawtooth", 0.22); },
    gust() { tone(260, 0.28, "sawtooth", 0.09); }
  };
}
