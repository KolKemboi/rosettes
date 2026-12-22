// Plane-stress transformations. All stresses in MPa, angles in radians unless noted.
const Stress = (() => {
	const toRad = d => d * Math.PI / 180;
	const toDeg = r => r * 180 / Math.PI;

	// Principal stresses and direction (angle of σ1 from +x, CCW)
	function principal(sx, sy, txy) {
		const avg = (sx + sy) / 2;
		const R = Math.hypot((sx - sy) / 2, txy);
		const s1 = avg + R;
		const s2 = avg - R;
		// σ1 direction: tan(2θp) = 2τxy / (σx - σy)
		let theta1 = 0.5 * Math.atan2(2 * txy, sx - sy); // radians
		let theta2 = theta1 + Math.PI / 2;
		return { s1, s2, avg, R, theta1: toDeg(theta1), theta2: toDeg(theta2) };
	}

	// In-plane max shear
	function maxShear(sx, sy, txy) {
		const R = Math.hypot((sx - sy) / 2, txy);
		return {
			tauMax: R, sigmaAvg: (sx + sy) / 2,
			thetaS: toDeg(0.5 * Math.atan2(-(sx - sy), 2 * txy))
		};
	}

	// Stresses on plane rotated θ CCW
	function transform(sx, sy, txy, thetaDeg) {
		const t = toRad(thetaDeg);
		const c = Math.cos(t), s = Math.sin(t);
		const sxP = sx * c * c + sy * s * s + 2 * txy * s * c;
		const syP = sx * s * s + sy * c * c - 2 * txy * s * c;
		const txP = -(sx - sy) * s * c + txy * (c * c - s * s);
		return { sxP, syP, txP };
	}

	return { principal, maxShear, transform, toRad, toDeg };
})();
