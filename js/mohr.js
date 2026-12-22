// Draws Mohr's circle for plane stress. σ on x, τ on y.
const Mohr = (() => {
	function draw(canvas, sx, sy, txy, thetaDeg) {
		const ctx = canvas.getContext('2d');
		const W = canvas.width, H = canvas.height;
		ctx.clearRect(0, 0, W, H);

		const P = Stress.principal(sx, sy, txy);
		const cx = P.avg, R = P.R;
		const maxAbs = Math.max(Math.abs(cx) + R, R * 1.2, 1) * 1.15;

		// Map stress -> pixel (σ→x, τ→ -y so positive τ is down like textbook? use +y up)
		const pad = 50;
		const scale = Math.min((W - 2 * pad) / (2 * maxAbs), (H - 2 * pad) / (2 * maxAbs));
		const ox = W / 2, oy = H / 2;
		const X = s => ox + s * scale;
		const Y = t => oy - t * scale;

		// Axes
		ctx.strokeStyle = '#30363d'; ctx.lineWidth = 1;
		ctx.beginPath(); ctx.moveTo(pad, oy); ctx.lineTo(W - pad, oy); ctx.stroke();
		ctx.beginPath(); ctx.moveTo(ox, pad); ctx.lineTo(ox, H - pad); ctx.stroke();
		ctx.fillStyle = '#8b949e'; ctx.font = '12px monospace';
		ctx.fillText('σ (MPa)', W - pad - 50, oy - 6);
		ctx.fillText('τ (MPa)', ox + 6, pad + 10);

		// Circle
		ctx.strokeStyle = '#58a6ff'; ctx.lineWidth = 2;
		ctx.beginPath(); ctx.arc(X(cx), Y(0), R * scale, 0, 2 * Math.PI); ctx.stroke();

		// Center mark
		ctx.fillStyle = '#58a6ff'; ctx.beginPath(); ctx.arc(X(cx), Y(0), 3, 0, 2 * Math.PI); ctx.fill();

		// Reference point A (x-face): (σx, -τxy) on Mohr's circle (τ plots positive downward in plotting convention)
		// Textbook convention: point A = (σx, τxy) but with τ axis downward; we'll plot (σx, -τxy) with y-up.
		const Ax = sx, Ay = -txy;
		const Bx = sy, By = txy;

		// Diameter A–B
		ctx.strokeStyle = '#7ee787'; ctx.lineWidth = 1.5;
		ctx.beginPath(); ctx.moveTo(X(Ax), Y(Ay)); ctx.lineTo(X(Bx), Y(By)); ctx.stroke();

		// Rotated plane point Pθ
		const T = Stress.transform(sx, sy, txy, thetaDeg);
		const Px = T.sxP, Py = -T.txP;
		// Rotate A by 2θ around center
		const twoT = 2 * thetaDeg * Math.PI / 180;
		const Rx = cx + (Ax - cx) * Math.cos(twoT) - (Ay - 0) * Math.sin(twoT);
		const Ry = 0 + (Ax - cx) * Math.sin(twoT) + (Ay - 0) * Math.cos(twoT);
		// We plot the rotated point directly (should equal Px,Py)
		ctx.strokeStyle = '#f0883e'; ctx.lineWidth = 1.5;
		ctx.beginPath(); ctx.moveTo(X(cx), Y(0)); ctx.lineTo(X(Px), Y(Py)); ctx.stroke();

		// Markers
		const dot = (x, y, c, lbl) => {
			ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X(x), Y(y), 5, 0, 2 * Math.PI); ctx.fill();
			ctx.fillStyle = '#e6edf3'; ctx.fillText(lbl, X(x) + 8, Y(y) - 6);
		};
		dot(Ax, Ay, '#7ee787', 'A (x-face)');
		dot(Bx, By, '#7ee787', 'B (y-face)');
		dot(Px, Py, '#f0883e', 'P(θ)');
		dot(P.s1, 0, '#ff7b72', 'σ₁');
		dot(P.s2, 0, '#ff7b72', 'σ₂');

		// Angle arc 2θ
		ctx.strokeStyle = '#f0883e'; ctx.lineWidth = 1;
		const rArc = Math.min(R * scale * 0.35, 60);
		const a0 = Math.atan2(Ay - 0, Ax - cx);
		const a1 = Math.atan2(Py - 0, Px - cx);
		ctx.beginPath(); ctx.arc(X(cx), Y(0), rArc, -a0, -a1, a1 < a0);
		ctx.stroke();
		ctx.fillStyle = '#f0883e'; ctx.font = '11px monospace';
		ctx.fillText(`2θ = ${(2 * thetaDeg).toFixed(0)}°`, X(cx) + rArc + 4, Y(0) - rArc);

		// Legend
		ctx.fillStyle = '#8b949e'; ctx.font = '11px monospace';
		ctx.fillText(`Center (σavg) = ${cx.toFixed(2)} MPa`, 12, H - 30);
		ctx.fillText(`Radius R = τmax = ${R.toFixed(2)} MPa`, 12, H - 14);
	}
	return { draw };
})();
