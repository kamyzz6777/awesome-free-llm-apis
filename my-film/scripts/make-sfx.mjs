// Generates every sound effect for the channel from pure math (oscillators and noise).
// No recordings, no samples, no downloads: the output is 100% original and safe for YouTube.
// Run: node scripts/make-sfx.mjs   → writes WAV files to public/sfx/

import fs from "node:fs";
import path from "node:path";

const RATE = 44100;
const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "public", "sfx");
fs.mkdirSync(OUT, { recursive: true });

// Deterministic noise so the same sounds come out every time.
let seed = 12345;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const noise = () => rand() * 2 - 1;

const make = (seconds, fn) => {
  const n = Math.floor(seconds * RATE);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = fn(i / RATE, i, seconds);
  return out;
};

// Simple one-pole low-pass filter (smooths noise into whooshes and rumbles).
const lowpass = (buf, cutoffFn) => {
  const out = new Float32Array(buf.length);
  let y = 0;
  for (let i = 0; i < buf.length; i++) {
    const fc = cutoffFn(i / RATE);
    const a = 1 - Math.exp((-2 * Math.PI * fc) / RATE);
    y += a * (buf[i] - y);
    out[i] = y;
  }
  return out;
};

const env = (t, attack, decay) =>
  t < attack ? t / attack : Math.exp(-(t - attack) / decay);

const normalize = (buf, peak = 0.9) => {
  let m = 0;
  for (const v of buf) m = Math.max(m, Math.abs(v));
  return m === 0 ? buf : buf.map((v) => (v / m) * peak);
};

// Short fade at both ends so nothing clicks by accident.
const edges = (buf, ms = 4) => {
  const k = Math.floor((ms / 1000) * RATE);
  for (let i = 0; i < k && i < buf.length; i++) {
    buf[i] *= i / k;
    buf[buf.length - 1 - i] *= i / k;
  }
  return buf;
};

const writeWav = (name, data) => {
  const buf = edges(normalize(data));
  const bytes = Buffer.alloc(44 + buf.length * 2);
  bytes.write("RIFF", 0);
  bytes.writeUInt32LE(36 + buf.length * 2, 4);
  bytes.write("WAVE", 8);
  bytes.write("fmt ", 12);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20); // PCM
  bytes.writeUInt16LE(1, 22); // mono
  bytes.writeUInt32LE(RATE, 24);
  bytes.writeUInt32LE(RATE * 2, 28);
  bytes.writeUInt16LE(2, 32);
  bytes.writeUInt16LE(16, 34);
  bytes.write("data", 36);
  bytes.writeUInt32LE(buf.length * 2, 40);
  buf.forEach((v, i) => bytes.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  fs.writeFileSync(path.join(OUT, `${name}.wav`), bytes);
  console.log(`sfx/${name}.wav  ${(buf.length / RATE).toFixed(2)}s`);
};

const TAU = Math.PI * 2;

// Light switch: a sharp tick, then a softer clack.
writeWav("switch", make(0.12, (t) => {
  const tick = noise() * env(t, 0.0005, 0.004);
  const clack = Math.sin(TAU * 1800 * t) * env(Math.max(0, t - 0.018), 0.0005, 0.012) * (t > 0.018 ? 0.6 : 0);
  return tick + clack;
}));

// Lamp hum: low mains buzz with a slow wobble. Meant to sit quietly under a scene.
writeWav("hum", make(6, (t) => {
  const wob = 1 + 0.15 * Math.sin(TAU * 0.7 * t);
  return (Math.sin(TAU * 60 * t) * 0.6 + Math.sin(TAU * 120 * t) * 0.3 + Math.sin(TAU * 180 * t) * 0.1) * wob;
}));

// Pop: a quick upward pitch sweep, for rep counts and counters.
writeWav("pop", make(0.14, (t) => {
  const f = 380 + 900 * (t / 0.14);
  return Math.sin(TAU * f * t) * env(t, 0.003, 0.04);
}));

// Whoosh: filtered noise that swells and fades, for jumps and fast moves.
{
  const len = 0.35;
  const raw = make(len, (t) => noise() * Math.sin(Math.PI * (t / len)) ** 2);
  writeWav("whoosh", lowpass(raw, (t) => 300 + 2200 * Math.sin(Math.PI * (t / len))));
}

// Thud: low falling thump with a little dust of noise, for landings.
writeWav("thud", make(0.25, (t) => {
  const f = 90 * Math.exp(-t * 9) + 40;
  return Math.sin(TAU * f * t) * env(t, 0.002, 0.07) + noise() * 0.15 * env(t, 0.001, 0.02);
}));

// Impact: a big boom plus a crack, for big hits and flashes.
{
  const len = 0.9;
  const boom = make(len, (t) => {
    const f = 70 * Math.exp(-t * 4) + 32;
    return Math.sin(TAU * f * t) * env(t, 0.003, 0.25);
  });
  const crack = lowpass(make(len, (t) => noise() * env(t, 0.001, 0.05)), () => 3500);
  writeWav("impact", boom.map((v, i) => v + crack[i] * 0.8));
}

// Shadow drone: dark detuned tones with a slow beat. The shadow's signature sound.
writeWav("drone", make(3, (t, i, len) => {
  const fade = Math.min(1, t / 0.6) * Math.min(1, (len - t) / 0.8);
  const saw = (f) => 2 * ((f * t) % 1) - 1;
  const v = saw(55) * 0.4 + saw(55.7) * 0.4 + Math.sin(TAU * 110.3 * t) * 0.3 + Math.sin(TAU * 27.5 * t) * 0.5;
  return v * fade * (0.8 + 0.2 * Math.sin(TAU * 0.5 * t));
}));
{
  // Smooth the drone's buzz so it rumbles instead of rasps.
  const p = path.join(OUT, "drone.wav");
  const d = fs.readFileSync(p);
  const samples = new Float32Array((d.length - 44) / 2).map((_, i) => d.readInt16LE(44 + i * 2) / 32767);
  writeWav("drone", lowpass(samples, () => 420));
}

// Type tick: a tiny click for each letter of the title card.
writeWav("tick", make(0.05, (t) => {
  return (Math.sin(TAU * 2600 * t) * 0.5 + noise() * 0.5) * env(t, 0.0005, 0.008);
}));

// Shimmer: a soft rising chime, for the title underline.
writeWav("shimmer", make(1.0, (t) => {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  let v = 0;
  notes.forEach((f, k) => {
    const start = k * 0.12;
    if (t >= start) v += Math.sin(TAU * f * (t - start)) * env(t - start, 0.01, 0.35);
  });
  return v;
}));
