// Strain rosette analysis. Strains entered in microstrain (µε); converted internally.
const Rosette = (() => {
	const u = 1e-6; // microstrain -> strain

	// Given three gauge strains and their angles (deg), solve for εx, εy, γxy.
	// ε(θ) = εx cos²θ + εy sin²θ + γxy sinθ cosθ
	function solve(type, ea, eb, ec) {
		let ang;
		if (type === 'rect') ang = [0, 45, 90];
		else ang = [0, 60, 120]; // delta

		const r = ang.map(a => a * Math.PI / 180);
		const c = r.map(Math.cos), s = r.map(Math.sin);

		// Linear system A * [εx, εy, γxy]^T = [ea, eb, ec]^T (in µε)
		const A = [
			[c[0] * c[0], s[0] * s[0], s[0] * c[0]],
			[c[1] * c[1], s[1] * s[1], s[1] * c[1]],
			[c[2] * c[2], s[2] * s[2], s[2] * c[2]]
		];
		const b = [ea, eb, ec];
		const x = solve3(A, b); // µε
		return { ex: x[0] * u, ey: x[1] * u, gxy: x[2] * u, ang };
	}

	// 3x3 Gaussian elimination
	function solve3(M, v) {
		const m = M.map((row, i) => [...row, v[i]]);
		for (let i = 0; i < 3; i++) {
			let p = i;
			for (let k = i + 1; k < 3; k++) if (Math.abs(m[k][i]) > Math.abs(m[p][i])) p = k;
			[m[i], m[p]] = [m[p], m[i]];
			for (let k = i + 1; k < 3; k++) {
				const f = m[k][i] / m[i][i];
				for (let j = i; j < 4; j++) m[k][j] -= f * m[i][j];
			}
		}
		const x = [0, 0, 0];
		for (let i = 2; i >= 0; i--) {
			let sum = m[i][3];
			for (let j = i + 1; j < 3; j++) sum -= m[i][j] * x[j];
			x[i] = sum / m[i][i];
		}
		return x;
	}

	// Principal strains from εx, εy, γxy (engineering)
	function principal(ex, ey, gxy) {
		const avg = (ex + ey) / 2;
		const R = Math.hypot((ex - ey) / 2, gxy / 2);
		const e1 = avg + R, e2 = avg - R;
		const thetaP = 0.5 * Math.atan2(gxy, ex - ey) * 180 / Math.PI;
		return { e1, e2, thetaP, avg, R };
	}

	// Plane-stress isotropic elasticity:
	// σx = E/(1-ν²) (εx + ν εy)
	// σy = E/(1-ν²) (εy + ν εx)
	// τxy = G γxy, G = E/(2(1+ν))
	function stresses(ex, ey, gxy, E_GPa, nu) {
		const E = E_GPa * 1e9; // Pa
		const k = E / (1 - nu * nu);
		const sx = k * (ex + nu * ey);
		const sy = k * (ey + nu * ex);
		const G = E / (2 * (1 + nu));
		const txy = G * gxy;
		return { sx: sx / 1e6, sy: sy / 1e6, txy: txy / 1e6 }; // MPa
	}

	return { solve, principal, stresses };
})();
