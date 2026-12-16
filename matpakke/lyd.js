// Lyder og stemmer. Alt lages i nettleseren, så det virker uten nett.
let ctx = null, motor = null, pa = true;
try { pa = localStorage.getItem('matpakke-lyd') !== '0'; } catch (e) {}
export const lydPa = () => pa;
export function byttLyd() {
  pa = !pa; try { localStorage.setItem('matpakke-lyd', pa ? '1' : '0'); } catch (e) {}
  if (!pa) { motorAv(); if (window.speechSynthesis) speechSynthesis.cancel(); }
  return pa;
}
function lyd() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
addEventListener('pointerdown', () => { if (pa) lyd(); });

function tone(f, t0, varighet, styrke = 0.15, type = 'sine', f2) {
  const c = lyd(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + varighet);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(styrke, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + varighet);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + varighet + 0.02);
}
function sus(varighet, styrke, frekvens) {
  const c = lyd(); if (!c) return;
  const b = c.createBuffer(1, c.sampleRate * varighet, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = b; f.type = 'lowpass'; f.frequency.value = frekvens; g.gain.value = styrke;
  s.connect(f).connect(g).connect(c.destination); s.start();
}
const LYDER = {
  trykk: () => tone(520, 0, 0.08, 0.1),
  legg: () => { tone(300, 0, 0.1, 0.14, 'triangle', 180); sus(0.06, 0.12, 900); },
  smor: () => sus(0.09, 0.05, 1500),
  ferdig: () => { tone(660, 0, 0.14); tone(880, 0.1, 0.22); },
  kjop: () => { tone(990, 0, 0.08); tone(1320, 0.08, 0.25); },
  klikk: () => { sus(0.05, 0.25, 2400); tone(180, 0, 0.05, 0.12, 'square'); },
  feil: () => tone(220, 0, 0.22, 0.12, 'triangle', 150),
  stjerne: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.3, 0.13)),
  sint: () => { tone(160, 0, 0.35, 0.12, 'sawtooth', 110); tone(150, 0.3, 0.45, 0.12, 'sawtooth', 80); },
  krasj: () => { sus(0.5, 0.6, 1400); tone(90, 0, 0.35, 0.3, 'square', 40); },
  blink: () => tone(1500, 0, 0.03, 0.06, 'square'),
  tut: () => { tone(392, 0, 0.4, 0.1, 'sawtooth'); tone(494, 0, 0.4, 0.1, 'sawtooth'); }
};
export function spill(navn) { if (pa && LYDER[navn]) try { LYDER[navn](); } catch (e) {} }

export function motorLyd(fart) { // fart 0 til 1
  if (!pa) return; const c = lyd(); if (!c) return;
  if (!motor) {
    const o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o2.type = 'triangle'; f.type = 'lowpass'; g.gain.value = 0;
    o.connect(f); o2.connect(f); f.connect(g).connect(c.destination); o.start(); o2.start(); motor = { o, o2, f, g };
  }
  const t = c.currentTime;
  motor.o.frequency.setTargetAtTime(42 + fart * 75, t, 0.1); motor.o2.frequency.setTargetAtTime(84 + fart * 150, t, 0.1);
  motor.f.frequency.setTargetAtTime(220 + fart * 600, t, 0.1); motor.g.gain.setTargetAtTime(0.035 + fart * 0.045, t, 0.1);
}
export function motorAv() { if (motor) { motor.o.stop(); motor.o2.stop(); motor = null; } }

// Leser høyt på norsk, for dem som ikke kan lese ennå.
export function si(tekst, tone = 1, fart = 1) {
  if (!pa || !window.speechSynthesis) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(tekst.replace(/[^\p{L}\p{N}\s.,!?]/gu, ''));
    u.lang = 'nb-NO'; u.pitch = tone; u.rate = fart;
    const alle = speechSynthesis.getVoices(), v = alle.find(x => /^(nb|no)/i.test(x.lang));
    if (!v && alle.length) return; // heller stille enn norsk med engelsk stemme
    if (v) u.voice = v; speechSynthesis.speak(u);
  } catch (e) {}
}
