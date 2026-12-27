import { color, random, starfield } from './nightscape';

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + 0.5) / 16);
const palette = [
	[0x060922, 0x0c1236, 0x112252, 0x163f70, 0x17787f, 0x16af8e, 0x28db98, 0x67ffb1, 0xb6ffdb, 0xedfff8],
	[0x060922, 0x0c1236, 0x112252, 0x104075, 0x096392, 0x0b99ad, 0x19cbbb, 0x4fffe0, 0xabfff1, 0xedfff8],
	[0x060922, 0x0c1236, 0x112252, 0x193479, 0x18579b, 0x1b77c4, 0x31afe2, 0x6be4ff, 0xadf3ff, 0xf1ffff],
	[0x060922, 0x0c1236, 0x162255, 0x222e78, 0x3543a6, 0x4f60d3, 0x6d89f9, 0x96baff, 0xcadfff, 0xf5f8ff],
	[0x060922, 0x0c1236, 0x1b1c51, 0x302374, 0x4e319b, 0x7545c8, 0xa16af5, 0xc992ff, 0xe7c7ff, 0xfff5ff],
].map(row => row.map(color));

const seed = random(29873);
const values = Float32Array.from({ length: 256 }, () => seed() * 2 - 1);
function noise(x: number) {
	const i = Math.floor(x);
	const t = x - i;
	return values[i & 255] + (values[(i + 1) & 255] - values[i & 255]) * t * t * (3 - 2 * t);
}

// Speed counts complete waves over the entire 4096-second loop.
const curtains = [
	{ base: 0.98, amplitude: 0.13, width: 0.43, speed: 41, frequency: 1.95, phase: -0.2, hue: 0.24, power: 5.6 },
	{ base: 0.38, amplitude: 0.16, width: 0.52, speed: 32, frequency: 1.32, phase: 0.38, hue: 0.54, power: 3.5 },
	{ base: 0.73, amplitude: 0.19, width: 0.42, speed: 51, frequency: 1.21, phase: 0.49, hue: 0.99, power: 6.6 },
	{ base: 0.3, amplitude: 0.17, width: 0.55, speed: 56, frequency: 1.14, phase: -0.06, hue: 0.02, power: 8.3 },
];

export function createAurora(context: CanvasRenderingContext2D) {
	const { width, height } = context.canvas;
	const image = context.createImageData(width, height);
	const pixels = new Uint32Array(image.data.buffer);
	const stars = starfield(width, height);
	// Each Bayer cell stops at a different row. Untouched pixels stay transparent
	// so the page color shows through even while the animation is paused.
	const fadeRows = Math.round(height * 0.11);
	const cutoff = bayer.map(threshold => height - Math.ceil(fadeRows * threshold));
	const light = new Float32Array(pixels.length);
	const violet = new Float32Array(pixels.length);
	const sky = Float32Array.from({ length: height }, (_, y) => 0.1 + 0.66 * Math.sin(Math.PI * y / height));
	// Project parallel rays toward a vanishing point above the viewer.
	const projection = Float32Array.from({ length: height }, (_, y) => 1 / (1 + 0.85 * y / height));

	// Bend the hems apart as they pass the logo, leaving the stars and sky untouched.
	const spread = new Float32Array(width);
	function ray(x: number, edge: number, length: number, intensity: number, hue: number, upper: boolean) {
		const shift = upper ? -0.72 * Math.max(0, edge - 0.06) : 0.78 * Math.max(0, 0.92 - edge);
		const base = (edge + spread[x] * shift) * height;
		const end = Math.min(height, Math.ceil(base + length * 0.11));
		const step = 1 / length;
		for (let y = Math.max(0, Math.floor(base - length)); y < end; y++) {
			const d = (base - y) * step;
			const fade = Math.max(0, 1 - (d < 0 ? -d * 9 : d));
			const glow = intensity * fade * fade * (0.71 + 0.29 / (1 + d * d * 600));
			const i = y * width + x;
			light[i] += glow;
			violet[i] += glow * Math.min(1, hue + Math.max(0, d) * 0.62);
		}
	}

	return (seconds: number) => {
		// Every phase makes an integer number of turns in the 4096-second cycle.
		const cycle = (seconds % 4096) / 4096;
		const angle = cycle * 2 * Math.PI;
		light.fill(0);
		violet.fill(0);
		const wind = 256 * cycle;
		const opening = 0.56 + 0.34 * Math.cos(97 * angle) + 0.1 * Math.cos(61 * angle);
		const centerX = 0.5 + 0.035 * Math.sin(53 * angle);
		for (let x = 0; x < width; x++) {
			const distance = (x / width - centerX) / 0.37;
			spread[x] = opening * Math.max(0, 1 - distance * distance) ** 2;
		}
		// Sweep each folded hem rightwards. Trace past both edges so no ends appear on screen.
		const steps = 512;
		for (let index = 0; index < curtains.length; index++) {
			const { base, amplitude, width: span, speed, frequency, phase, hue, power } = curtains[index];
			const breath = 0.014 * Math.sin((127 + speed) * angle);
			const offset = phase - speed * cycle;
			const density = 256 * frequency / speed;
			let lastX = -0.3, lastY = base;
			for (let j = -steps / 8; j <= steps * 1.125; j++) {
				const u = j / steps;
				const wave = (u * frequency + offset) * 2 * Math.PI;
				const s = u * density + index * 39 - wind;
				const px = u + 0.039 * Math.sin(2 * wave + index) / frequency + 0.022 * noise(s);
				const py = base + amplitude * (Math.sin(wave) + 0.43 * noise(s + 23)) + breath;
				// A hem may double back, illuminating the same column more than once.
				const facing = Math.min(1, Math.abs(px - lastX) * steps * 1.6);
				const start = Math.max(0, Math.ceil(Math.min(px, lastX) * width));
				const end = Math.min(width, Math.ceil(Math.max(px, lastX) * width));
				for (let x = start; x < end; x++) {
					const f = (x / width - lastX) / (px - lastX);
					const p = s + density * (f - 1) / steps;
					const folds = noise(p * 4 + wind);
					const threads = noise(p * 47 + wind) + 0.6 * noise(p * 96 - wind);
					const edge = lastY + (py - lastY) * f + folds * 0.009;
					const strength = (0.82 + 0.28 * noise(p * 2 + wind) + 0.1 * threads) * facing;
					ray(x, edge, span * height * (1 + 0.21 * folds + 0.25 * threads),
						power * strength, hue, base < 0.5);
				}
				lastX = px;
				lastY = py;
			}
		}

		// Two staggered sweeps. Vary their timing and entry heights, always moving left to right.
		const trips = cycle * 64 + 0.18 + 0.06 * Math.sin(angle * 23);
		for (let n = 0; n < 2; n++) {
			const trip = trips + n * 0.5;
			const lap = Math.floor(trip);
			const entry = noise((lap % 64) + 113 * n);
			const radius = 0.33 + 0.06 * n;
			const base = 0.36 + n * 0.43 + 0.09 * entry;
			const progress = trip - lap + 0.035 * Math.sin(2 * Math.PI * (trip - lap)) * entry;
			const breath = 0.018 * Math.sin(angle * (103 + n * 11));
			const center = 0.5 + (progress - 0.5) * (1 + 2 * radius);
			const start = Math.max(0, Math.ceil((center - radius) * width));
			const end = Math.min(width, Math.ceil((center + radius) * width));
			for (let x = start; x < end; x++) {
				const d = (x / width - center) / radius;
				const phase = d * 2.5 + n * 47 - wind;
				const edge = base + (0.09 - n * 0.03) * noise(phase) + breath;
				ray(x, edge, height * (0.43 - n * 0.09 + noise(phase * 19) * 0.08),
					5.8 * (1 - d * d) ** 2, 0.14 + n * 0.76, n === 0);
			}
		}

		// Quantize the combined light only once. Keep the Bayer pattern fixed to screen pixels.
		for (let y = 0; y < height; y++) {
			const row = y * width;
			const scale = projection[y];
			// Diffuse a little light between neighboring rays before projecting them.
			let green = light[row], purple = violet[row];
			for (let i = row + 1; i < row + width - 1; i++) {
				const current = light[i], tint = violet[i];
				light[i] = 0.54 * current + 0.23 * (green + light[i + 1]);
				violet[i] = 0.54 * tint + 0.23 * (purple + violet[i + 1]);
				green = current;
				purple = tint;
			}
			for (let x = 0; x < width; x++) {
				const cell = (y & 3) * 4 + (x & 3);
				if (y >= cutoff[cell]) continue;
				const i = row + x;
				const source = row + Math.round((x - width / 2) * scale + width / 2);
				const energy = light[source];
				if (stars[i] && energy < 3) {
					pixels[i] = stars[i];
					continue;
				}
				const threshold = bayer[cell];
				const hue = (violet[source] + sky[y] * 0.56) / (energy + sky[y]);
				const ramp = Math.max(0, Math.min(4, Math.floor(hue * 6 - threshold)));
				// Roll off highlights so overlapping folds keep their color.
				const glow = 8.3 * energy * energy / (energy * energy + 22);
				const tone = Math.min(9, Math.floor(sky[y] + glow + threshold));
				pixels[i] = palette[ramp][tone];
			}
		}
		context.putImageData(image, 0, 0);
	};
}
