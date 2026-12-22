// Model units are centred on the origin. Keep point generation out of the frame loop.
const turn = 2 * Math.PI;
const palettes = {
  atom: [0.65, 0.41, 1], swarm: [0.1, 1, 0.83], mars: [1, 0.42, 0.23],
  moon: [0.75, 0.84, 1], dna: [0.19, 0.9, 1], brain: [0.52, 0.51, 1],
};

export function makeCloud(mode, count, sample) {
  const positions = new Float32Array(3 * count);
  const colors = new Float32Array(3 * count);
  const sizes = new Float32Array(count);
  const tint = palettes[mode] || [0.13, 0.71, 1];
  let state = 32651;
  const random = () => ((state = Math.imul(1664525, state) + 1013904223 >>> 0) / 4294967296);
  for (let i = 0; i < count; i++) {
    const t = random(), a = t * turn, v = 2 * random() - 1;
    const r = Math.sqrt(1 - v * v), jitter = (random() - 0.5) * 0.048;
    let x = r * Math.cos(a), y = v, z = r * Math.sin(a);
    let ink = tint, power = 0.38 + random() * 0.62, size = 0.7 + random() ** 4 * 1.8;
    if (i % 18 === 0) {
      x *= 2.2; y *= 1.65; z *= 1.2; power *= 0.53;
    } else if (sample) {
      const {pixels, width, height} = sample;
      let px, py, offset, value;
      for (let k = 0; k < 12; k++) {
        px = random(); py = random();
        offset = 4 * (Math.floor(py * height) * width + Math.floor(px * width));
        value = pixels[offset + 1] / 255;
        if (value > 0.2 + 0.6 * random()) break;
      }
      x = (px - 0.5) * 2.52 * width / height;
      y = (0.5 - py) * 2.52;
      // Shallow relief keeps the portrait recognisable under small rotations.
      z = Math.sqrt(Math.max(0, 1 - x*x - (y - 0.24)**2)) * 0.36 + 0.2 * value + jitter;
      x *= 1 - z / 4; y *= 1 - z / 4;
      ink = [pixels[offset] / 255, value, pixels[offset + 2] / 255];
      power *= value * 1.18; size *= 0.84;
    } else if (mode === "dna") {
      const angle = t * turn * 2.3;
      const radius = (i % 4 === 0 ? random() * 2 - 1 : i % 2 ? -1 : 1) * 0.47;
      x = radius * Math.cos(angle) + jitter;
      y = (t - 0.5) * 2.36 + jitter;
      z = radius * Math.sin(angle) + (random() - 0.5) * 0.05;
      if (radius < 0) ink = [0.55, 0.41, 1];
      if (i % 4 === 0) { y = Math.round(y * 20) / 20; power *= 0.55; }
    } else if (mode === "atom" || mode === "swarm") {
      if (i % 3 === 0 || (mode === "swarm" && i % 5 !== 0)) {
        const s = (mode === "swarm" ? 0.66 + 0.047 * Math.sin(a * 11 + v * 20) : 0.28) + jitter;
        x *= s; y *= s; z *= s;
      } else {
        const angle = Math.PI * (i % 5) / 5;
        const major = Math.cos(a) * 1.14, minor = Math.sin(a) * 0.34;
        x = major * Math.cos(angle) - minor * Math.sin(angle) + jitter;
        y = major * Math.sin(angle) + minor * Math.cos(angle) + jitter;
        z = Math.sin(a) * 0.88 + jitter;
        if (mode === "swarm") { size *= 1.65; power *= 0.7; }
      }
    } else if (mode === "brain") {
      const radius = 0.79 + 0.09 * Math.cos(12 * a + 8 * y);
      x *= radius; z *= radius; y *= 0.76;
      x += Math.sign(x) * (0.08 + 0.14 * y);
      y += 0.12 * Math.sin(8 * z + 9 * x);
      if (i % 6 === 0) { x *= t; y *= t; z *= t; ink = [0.2, 1, 1]; }
    } else {
      // Latitude rings, orbital tracks and a stippled spherical surface.
      if (i % 6 === 0) {
        const tilt = (i % 7 - 3) * 0.25;
        x = Math.cos(a) * 1.26 * Math.cos(tilt);
        y = Math.cos(a) * 1.26 * Math.sin(tilt) + Math.sin(a) * 0.19;
        z = Math.sin(a) * 1.2;
        power *= 0.73;
      } else if (i % 5 === 0) {
        y = Math.round(y * 10) / 10;
        x = Math.sqrt(1 - y*y) * Math.cos(a); z = Math.sqrt(1 - y*y) * Math.sin(a);
        ink = [0.8, 0.92, 1];
      } else if (Math.sin(x*9 + Math.cos(y*6)) + Math.cos(11*z - y*8) < 0) power *= 0.32;
    }
    positions.set([x,y,z], i*3);
    colors.set(ink.map(channel => channel * power), i*3);
    sizes[i] = size;
  }
  return {positions, colors, sizes};
}
