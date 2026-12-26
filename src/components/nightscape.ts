// Store RGBA pixels in canvas byte order, independent of the host endianness.
export function color(rgb: number) {
	return new Uint32Array(Uint8Array.of(rgb >> 16, rgb >> 8, rgb, 255).buffer)[0];
}

export function random(seed: number) {
	return () => {
		seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
		return seed / 4294967296;
	};
}

// Generated only on resize. Zero pixels let the animated sky show through.
export function starfield(width: number, height: number) {
	const pixels = new Uint32Array(width * height);
	const rand = random(7391);
	const star = [0x364a88, 0x566ea8, 0x93c3ef, 0xe3fcff].map(color);

	function dot(x: number, y: number, ink: number) {
		if (x >= 0 && x < width && y >= 0 && y < height) pixels[y * width + x] = ink;
	}

	for (let i = 0; i < width * height * 0.005; i++) {
		const x = Math.floor(rand() * width);
		const y = Math.floor(rand() * height);
		const bright = rand();
		dot(x, y, star[Math.floor(bright ** 2 * 4)]);
		if (bright > 0.975) {
			for (const d of [-1, 1]) {
				dot(x + d, y, star[1]);
				dot(x, y + d, star[2]);
				dot(x, y + 2 * d, star[0]);
			}
		}
	}

	return pixels;
}
