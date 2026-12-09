import { $, state } from './util.js';
import { draw } from './pictos.js';

/** Loader: a floor-to-overhead lift driven by load progress, then a two-layer wipe reveals the page. */
export function initSplash() {
	const root = document.documentElement, sp = $('#lfSplash'), red = $('#lfSplashRed');
	if (!sp) return;
	if (!root.classList.contains('pre')) { sp.remove(); red && red.remove(); return; }
	const fig = $('#lfSplashFig'), pct = $('#lfSplashPct'), bar = $('#lfSplashBar'), ph = $('#lfSplashPh');
	/* two segments so the bar travels like a real lift: floor → hips (pull), hips → overhead (press) */
	const SET = { hip: [-0.17, 0.33], to: 56, nk: 20, foot: [0.02, 0.035], hand: [0.07, 0.17] };
	const HIP = { hip: [-0.02, 0.55], to: -3, nk: 0, foot: [0.02, 0.035], hand: [0.05, 0.49] };
	const TOP = { hip: [-0.02, 0.55], to: -4, nk: 30, foot: [0.02, 0.035], hand: [-0.04, 1.19] };
	const base = { dur: 1, ink: '#ECEAE4', noGround: false, plate: true };
	const ex1 = Object.assign({}, base, { a: SET, b: HIP }), ex2 = Object.assign({}, base, { a: HIP, b: TOP });
	const kToPh = (k) => Math.acos(1 - 2 * Math.min(1, Math.max(0, k))) / (2 * Math.PI);
	const labels = [[0, 'Setup'], [0.3, 'Pull'], [0.6, 'Drive'], [0.92, 'Lockout']];
	const t0 = performance.now(), MIN = 1900;
	let loaded = document.readyState === 'complete'; addEventListener('load', () => { loaded = true; });
	try { sessionStorage.setItem('lfSplash', '1'); } catch (e) { /* storage blocked */ }
	const done = () => {
		sp.classList.add('out'); red.classList.add('out');
		setTimeout(() => { root.classList.remove('pre'); state.lenis && state.lenis.start(); }, 380);
		setTimeout(() => { sp.remove(); red.remove(); }, 1300);
	};
	const tick = (now) => {
		const el = now - t0, tgt = loaded || el > 3600 ? 1 : 0.9, p = Math.min(tgt, el / MIN);
		const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
		if (e < 0.55) draw(fig, ex1, kToPh(e / 0.55)); else draw(fig, ex2, kToPh((e - 0.55) / 0.45));
		pct.textContent = Math.round(p * 100); bar.style.width = (p * 100) + '%';
		ph.textContent = labels.filter((l) => e >= l[0]).pop()[1];
		if (p >= 1) setTimeout(done, 320); else requestAnimationFrame(tick);
	};
	requestAnimationFrame(tick);
}
