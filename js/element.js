// Draws a rotated square stress element with labeled face stresses.
const Element = (() => {
	function arrow(ctx, x1, y1, x2, y2, color) {
		ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2;
		ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
		const ang = Math.atan2(y2 - y1, x2 - x1);
		const h = 8;
		ctx.beginPath();
		ctx.moveTo(x2, y2);
		ctx.lineTo(x2 - h * Math.cos(ang - 0.4), y2 - h * Math.sin(ang - 0.4));
		ctx.lineTo(x2 - h * Math.cos(ang + 0.4), y2 - h * Math.sin(ang + 0.4));
		ctx.closePath(); ctx.fill();
	}

	function draw(canvas, sx, sy, txy, thetaDeg) {
		const ctx = canvas.getContext('2d');
		const W = canvas.width, H = canvas.height;
		ctx.clearRect(0, 0, W, H);

		const T = Stress.transform(sx, sy, txy, thetaDeg);
		const cx = W / 2, cy = H / 2;
		const half = 70;

		// rotate element by -θ (canvas y is down; screen CCW = negative angle)
		ctx.save();
		ctx.translate(cx, cy);
		ctx.rotate(-thetaDeg * Math.PI / 180);

		// square
		ctx.strokeStyle = '#58a6ff'; ctx.lineWidth = 2;
		ctx.strokeRect(-half, -half, 2 * half, 2 * half);

		// Stress arrows on each face (sx' on x-faces, sy' on y-faces, tx' shear)
		const maxS = Math.max(Math.abs(T.sxP), Math.abs(T.syP), Math.abs(T.txP), 1);
		const L = half * 0.6;
		const sScale = L / maxS;

		// σx' on right face (+x' face)
		const ax = T.sxP * sScale;
		if (Math.abs(ax) > 1) {
			const dir = Math.sign(T.sxP);
			arrow(ctx, half, -20, half + dir * Math.abs(ax), -20, '#ff7b72');
			arrow(ctx, -half, -20, -half - dir * Math.abs(ax), -20, '#ff7b72');
		}
		// σy' on top face (+y' face — note canvas y down, so top is -y)
		const ay = T.syP * sScale;
		if (Math.abs(ay) > 1) {
			const dir = Math.sign(T.syP);
			arrow(ctx, 20, -half, 20, -half - dir * Math.abs(ay), '#7ee787');
			arrow(ctx, 20, half, 20, half + dir * Math.abs(ay), '#7ee787');
		}
		// τ shear (positive on +x' face acts toward +y' → downward in canvas)
		const at = T.txP * sScale;
		if (Math.abs(at) > 1) {
			const dir = Math.sign(T.txP);
			arrow(ctx, half, 20, half, 20 + dir * Math.abs(at), '#f0883e');
			arrow(ctx, -half, -20, -half, -20 - dir * Math.abs(at), '#f0883e');
		}

		ctx.restore();

		// Labels
		ctx.fillStyle = '#e6edf3'; ctx.font = '12px monospace';
		ctx.fillText(`σx' = ${T.sxP.toFixed(1)} MPa`, 12, 20);
		ctx.fillText(`σy' = ${T.syP.toFixed(1)} MPa`, 12, 38);
		ctx.fillText(`τx'y' = ${T.txP.toFixed(1)} MPa`, 12, 56);
		ctx.fillText(`θ = ${thetaDeg}° (CCW from +x)`, 12, H - 14);
		ctx.fillStyle = '#8b949e'; ctx.font = '11px monospace';
		ctx.fillText('Colors: red=σ, green=σy, orange=τ', W - 220, H - 14);
	}
	return { draw };
})();
