import { $, $$, RM, onScroll } from './util.js';

const NS = 'http://www.w3.org/2000/svg';
const mk = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.append(e); return e; };

/* split text into masked letters for the staggered rise */
let n = 0;
const splitInto = (container, text) => {
	text.split(' ').forEach((w, wi, all) => {
		const wd = document.createElement('span'); wd.className = 'wd'; wd.setAttribute('aria-hidden', 'true');
		[...w].forEach((c) => { const ch = document.createElement('span'); ch.className = 'ch'; ch.textContent = c; ch.style.transitionDelay = (n++ * 28) + 'ms'; wd.append(ch); });
		container.append(wd);
		if (wi < all.length - 1) container.append(' ');
	});
};
const splitLetters = (el) => {
	const full = el.textContent.replace(/\s+/g, ' ').trim();
	const lines = el.innerHTML.split(/<br\s*\/?>/i).map((l) => l.replace(/<[^>]+>/g, '').trim());
	el.textContent = ''; el.setAttribute('aria-label', full);
	if (lines.length === 1) { splitInto(el, lines[0]); return; }
	lines.forEach((l) => { const row = document.createElement('span'); row.style.display = 'block'; splitInto(row, l); el.append(row); });
};

/** Pinned lift scene: scroll scrubs a pictogram clean & jerk, then the plate swells to black and hands over. */
export function initLift() {
	const sec = $('.lf-lift');
	if (!sec) return;
	const pin = $('.lf-lift-pin', sec), txt = $('.lf-lift-txt', sec);
	if (!pin) return;

	/* build the scene (kept out of the editable content) */
	const svg = mk('svg', { 'aria-hidden': 'true' });
	pin.prepend(svg);
	const ground = mk('line', { stroke: 'rgba(10,10,11,.16)', 'stroke-width': 1 }, svg);
	const fig = mk('g', { class: 'lf-lift-fig' }, svg);
	const foot = mk('polyline', {}, fig), leg = mk('polyline', {}, fig), torso = mk('polyline', {}, fig), arm = mk('polyline', {}, fig);
	const head = mk('circle', { fill: '#111113' }, svg);
	const pg = mk('g', {}, svg);
	const plate = mk('circle', { fill: '#0A0A0B' }, pg), ring = mk('circle', { fill: 'none', stroke: '#ECEAE4' }, pg), hub = mk('circle', { fill: '#ECEAE4' }, pg);
	const hud = document.createElement('div');
	hud.className = 'lf-lift-hud'; hud.setAttribute('aria-hidden', 'true');
	hud.innerHTML = '<span class="lf-lab">Phase</span><b>Setup</b><span class="lf-lift-bar"><i></i></span>';
	pin.append(hud);
	const phaseEl = $('b', hud), prog = $('i', hud);

	$$('.lf-split', sec).forEach(splitLetters);
	new IntersectionObserver((es) => es.forEach((e) => sec.classList.toggle('on', e.isIntersecting)), { threshold: 0.25 }).observe(pin);

	/* poses: absolute segment angles in degrees from vertical (+ = leaning toward the right / forward) */
	const L = { shin: 0.26, thigh: 0.26, torso: 0.31, ua: 0.17, fa: 0.17 };
	const P = {
		setup: { shin: 22, thigh: -72, torso: 56, ua: 180, fa: 180, neck: 30 },
		pull: { shin: 2, thigh: -2, torso: -6, ua: 184, fa: 182, neck: 0 },
		rack: { shin: 14, thigh: -28, torso: 4, ua: 148, fa: -12, neck: -8 },
		dip: { shin: 20, thigh: -40, torso: 2, ua: 146, fa: -10, neck: -8 },
		lockout: { shin: 0, thigh: 0, torso: 0, ua: -15, fa: -6, neck: 26 },
	};
	const keys = [[0, 'setup', 'Setup'], [0.1, 'setup', 'Setup'], [0.3, 'pull', 'Pull'], [0.42, 'rack', 'Clean'], [0.5, 'dip', 'Dip'], [0.6, 'lockout', 'Drive'], [0.7, 'lockout', 'Lockout']];
	const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
	const lerp = (a, b, t) => a + (b - a) * t;
	const pose = (p) => {
		for (let i = keys.length - 1; i >= 0; i--) if (p >= keys[i][0]) {
			const [t0, k0, label] = keys[i], nx = keys[i + 1];
			if (!nx) return [P[k0], label];
			const t = ease((p - t0) / (nx[0] - t0)), a = P[k0], b = P[nx[1]], o = {};
			for (const j in a) o[j] = lerp(a[j], b[j], t);
			return [o, t > 0.5 ? nx[2] : label];
		}
		return [P.setup, 'Setup'];
	};
	const vec = (deg, len) => { const r = deg * Math.PI / 180; return [Math.sin(r) * len, Math.cos(r) * len]; };
	let W = 0, H = 0, U = 0, OX = 0, GY = 0;
	const layout = () => {
		W = pin.clientWidth; H = pin.clientHeight;
		const mob = W < 700;
		U = Math.min(H * (mob ? 0.44 : 0.56), W * (mob ? 0.9 : 0.5)); OX = W * (mob ? 0.52 : 0.66); GY = H * (mob ? 0.88 : 0.93);
		svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
		ground.setAttribute('x1', 0); ground.setAttribute('x2', W); ground.setAttribute('y1', GY); ground.setAttribute('y2', GY);
	};
	const pt = ([x, y]) => `${(OX + x * U).toFixed(1)},${(GY - y * U).toFixed(1)}`;
	const draw = (p) => {
		const [a, label] = pose(Math.min(p, 0.7));
		const add = (o, v) => [o[0] + v[0], o[1] + v[1]];
		const ankle = [0, 0.035], knee = add(ankle, vec(a.shin, L.shin)), hip = add(knee, vec(a.thigh, L.thigh)), sh = add(hip, vec(a.torso, L.torso));
		const elbow = add(sh, vec(a.ua, L.ua)), hand = add(elbow, vec(a.fa, L.fa)), hd = add(sh, vec(a.torso * 0.6 + a.neck, 0.13));
		foot.setAttribute('points', [pt([-0.035, 0.02]), pt([0.12, 0.02])].join(' ')); foot.setAttribute('stroke-width', (0.06 * U).toFixed(1));
		leg.setAttribute('points', [pt(ankle), pt(knee), pt(hip)].join(' ')); leg.setAttribute('stroke-width', (0.115 * U).toFixed(1));
		torso.setAttribute('points', [pt(hip), pt(sh)].join(' ')); torso.setAttribute('stroke-width', (0.165 * U).toFixed(1));
		arm.setAttribute('points', [pt(sh), pt(elbow), pt(hand)].join(' ')); arm.setAttribute('stroke-width', (0.085 * U).toFixed(1));
		const [hx, hy] = pt(hd).split(',').map(Number);
		head.setAttribute('cx', hx); head.setAttribute('cy', hy); head.setAttribute('r', (0.078 * U).toFixed(1));
		const [cx, cy] = pt(hand).split(',').map(Number), r0 = 0.145 * U;
		const f = p <= 0.72 ? 0 : Math.min(1, (p - 0.72) / 0.22), fe = f * f * f;
		const rFull = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.04;
		const r = lerp(r0, rFull, fe);
		plate.setAttribute('cx', cx); plate.setAttribute('cy', cy); plate.setAttribute('r', r.toFixed(1));
		ring.setAttribute('cx', cx); ring.setAttribute('cy', cy); ring.setAttribute('r', (r * 0.74).toFixed(1)); ring.setAttribute('stroke-width', Math.max(1, r0 * 0.035).toFixed(1));
		hub.setAttribute('cx', cx); hub.setAttribute('cy', cy); hub.setAttribute('r', (r0 * 0.2).toFixed(1));
		const fade = String(Math.max(0, 1 - f * 3)); ring.style.opacity = fade; hub.style.opacity = fade;
		phaseEl.textContent = f > 0.02 ? 'Lift off' : label;
		const vis = String(Math.max(0, 1 - f * 2.4));
		if (txt) txt.style.opacity = vis; hud.style.opacity = vis;
		prog.style.width = Math.min(100, p / 0.7 * 100).toFixed(1) + '%';
	};
	let lp = -1;
	const tick = () => {
		const r = sec.getBoundingClientRect(), span = sec.offsetHeight - pin.offsetHeight;
		const p = RM ? 0.66 : Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
		if (Math.abs(p - lp) > 0.0005) { lp = p; draw(p); }
	};
	onScroll(tick);
	new ResizeObserver(() => { layout(); lp = -1; tick(); }).observe(pin);
	layout(); tick();
}
