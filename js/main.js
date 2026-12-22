// ------- Tab switching -------
document.querySelectorAll('.tab').forEach(btn => {
	btn.addEventListener('click', () => {
		document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
		document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
		btn.classList.add('active');
		document.getElementById(btn.dataset.tab).classList.add('active');
	});
});

// ------- Stress tab -------
const stressInputs = ['sx', 'sy', 'txy', 'theta'];
function updateStress() {
	const sx = +document.getElementById('sx').value;
	const sy = +document.getElementById('sy').value;
	const txy = +document.getElementById('txy').value;
	const theta = +document.getElementById('theta').value;
	document.getElementById('thetaVal').textContent = theta + '°';

	const P = Stress.principal(sx, sy, txy);
	const MS = Stress.maxShear(sx, sy, txy);
	const T = Stress.transform(sx, sy, txy, theta);

	document.getElementById('stressResults').innerHTML = `
    <h3>Principal</h3>
    <table>
      <tr><td>σ₁</td><td>${P.s1.toFixed(2)} MPa</td></tr>
      <tr><td>σ₂</td><td>${P.s2.toFixed(2)} MPa</td></tr>
      <tr><td>θ<sub>p1</sub></td><td>${P.theta1.toFixed(2)}°</td></tr>
    </table>
    <h3>Max in-plane shear</h3>
    <table>
      <tr><td>τ<sub>max</sub></td><td>${MS.tauMax.toFixed(2)} MPa</td></tr>
      <tr><td>σ<sub>avg</sub></td><td>${MS.sigmaAvg.toFixed(2)} MPa</td></tr>
      <tr><td>θ<sub>s</sub></td><td>${MS.thetaS.toFixed(2)}°</td></tr>
    </table>
    <h3>On plane θ = ${theta}°</h3>
    <table>
      <tr><td>σ<sub>x'</sub></td><td>${T.sxP.toFixed(2)} MPa</td></tr>
      <tr><td>σ<sub>y'</sub></td><td>${T.syP.toFixed(2)} MPa</td></tr>
      <tr><td>τ<sub>x'y'</sub></td><td>${T.txP.toFixed(2)} MPa</td></tr>
    </table>`;

	Mohr.draw(document.getElementById('mohrCanvas'), sx, sy, txy, theta);
	Element.draw(document.getElementById('elementCanvas'), sx, sy, txy, theta);
}
stressInputs.forEach(id => document.getElementById(id).addEventListener('input', updateStress));
updateStress();

// ------- Rosette tab -------
function updateRosette() {
	const type = document.getElementById('rosetteType').value;
	const ea = +document.getElementById('ea').value;
	const eb = +document.getElementById('eb').value;
	const ec = +document.getElementById('ec').value;
	const E = +document.getElementById('E').value;
	const nu = +document.getElementById('nu').value;

	const S = Rosette.solve(type, ea, eb, ec);
	const P = Rosette.principal(S.ex, S.ey, S.gxy);
	const St = Rosette.stresses(S.ex, S.ey, S.gxy, E, nu);
	const SP = Stress.principal(St.sx, St.sy, St.txy);

	const ue = v => (v * 1e6).toFixed(2) + ' µε';
	const mp = v => v.toFixed(2) + ' MPa';

	document.getElementById('rosetteResults').innerHTML = `
    <h3>Strain components</h3>
    <table>
      <tr><td>ε<sub>x</sub></td><td>${ue(S.ex)}</td></tr>
      <tr><td>ε<sub>y</sub></td><td>${ue(S.ey)}</td></tr>
      <tr><td>γ<sub>xy</sub></td><td>${ue(S.gxy)}</td></tr>
    </table>
    <h3>Principal strains</h3>
    <table>
      <tr><td>ε₁</td><td>${ue(P.e1)}</td></tr>
      <tr><td>ε₂</td><td>${ue(P.e2)}</td></tr>
      <tr><td>θ<sub>p</sub></td><td>${P.thetaP.toFixed(2)}°</td></tr>
    </table>
    <h3>Stresses (plane stress)</h3>
    <table>
      <tr><td>σ<sub>x</sub></td><td>${mp(St.sx)}</td></tr>
      <tr><td>σ<sub>y</sub></td><td>${mp(St.sy)}</td></tr>
      <tr><td>τ<sub>xy</sub></td><td>${mp(St.txy)}</td></tr>
      <tr><td>σ₁</td><td>${mp(SP.s1)}</td></tr>
      <tr><td>σ₂</td><td>${mp(SP.s2)}</td></tr>
    </table>`;

	Mohr.draw(document.getElementById('rosetteCanvas'), St.sx, St.sy, St.txy, 0);
}
['rosetteType', 'ea', 'eb', 'ec', 'E', 'nu'].forEach(id =>
	document.getElementById(id).addEventListener('input', updateRosette));
updateRosette();

// ------- Validation tab -------
// Hand-computed expected values (see VALIDATION.md for derivations)
const VALIDATION = [
	{
		name: 'Stress 1: biaxial + shear',
		inputs: { sx: 100, sy: 40, txy: 30 },
		check: () => {
			const P = Stress.principal(100, 40, 30);
			return {
				label: 'σ₁ / σ₂ / τmax', got: `${P.s1.toFixed(2)} / ${P.s2.toFixed(2)} / ${P.R.toFixed(2)}`,
				exp: '120.00 / 20.00 / 50.00'
			};
		}
	},
	{
		name: 'Stress 2: pure shear',
		inputs: { sx: 0, sy: 0, txy: 50 },
		check: () => {
			const P = Stress.principal(0, 0, 50);
			return {
				label: 'σ₁ / σ₂ / θ₁', got: `${P.s1.toFixed(2)} / ${P.s2.toFixed(2)} / ${P.theta1.toFixed(1)}°`,
				exp: '50.00 / -50.00 / 45.0°'
			};
		}
	},
	{
		name: 'Rect rosette (0/45/90)',
		inputs: { ea: 800, eb: 200, ec: -400 },
		check: () => {
			const S = Rosette.solve('rect', 800, 200, -400);
			const P = Rosette.principal(S.ex, S.ey, S.gxy);
			return {
				label: 'εx/εy/γxy (µε)', got: `${(S.ex * 1e6).toFixed(1)} / ${(S.ey * 1e6).toFixed(1)} / ${(S.gxy * 1e6).toFixed(1)}`,
				exp: '800.0 / -400.0 / -600.0'
			};
		}
	},
	{
		name: 'Delta rosette (0/60/120)',
		inputs: { ea: 600, eb: 100, ec: -200 },
		check: () => {
			const S = Rosette.solve('delta', 600, 100, -200);
			return {
				label: 'εx/εy/γxy (µε)', got: `${(S.ex * 1e6).toFixed(1)} / ${(S.ey * 1e6).toFixed(1)} / ${(S.gxy * 1e6).toFixed(1)}`,
				exp: '600.0 / -200.0 / 346.4'
			};
		}
	}
];

function runValidation() {
	const body = document.getElementById('valBody');
	body.innerHTML = '';
	VALIDATION.forEach(v => {
		const r = v.check();
		// parse expected numbers and compare
		const expNums = r.exp.match(/-?\d+(\.\d+)?/g).map(Number);
		const gotNums = r.got.match(/-?\d+(\.\d+)?/g).map(Number);
		const ok = expNums.every((e, i) => Math.abs(e - gotNums[i]) < 1.0);
		body.innerHTML += `<tr>
      <td>${v.name}</td>
      <td>${Object.entries(v.inputs).map(([k, x]) => `${k}=${x}`).join(', ')}</td>
      <td>${r.label}: ${r.exp}</td>
      <td>${r.label}: ${r.got}</td>
      <td class="${ok ? 'ok' : 'fail'}">${ok ? 'PASS' : 'FAIL'}</td>
    </tr>`;
	});
}
runValidation();
